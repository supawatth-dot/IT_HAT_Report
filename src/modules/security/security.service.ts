import { SecurityRepository } from './security.repository';
import { AppError } from '../../shared/middleware/error.middleware';
import { logAudit } from '../../shared/utils/audit-logger.util';
import { prisma } from '../../config/database';
import { UpdateSecurityProfileInput } from './security.schema';
import { RiskLevel } from '../../shared/types';

interface RiskAssessmentData {
  mfaEnabled: boolean;
  lastPasswordChange: Date;
  phishingExposureCount: number;
  deviceCompliance: boolean;
}

interface RiskResult {
  score: number;
  level: RiskLevel;
  issues: string[];
  remediations: Array<{ action: string; priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'; dueDate?: Date }>;
}

function calculateRiskScore(data: RiskAssessmentData): RiskResult {
  let score = 100;
  const issues: string[] = [];
  const remediations: Array<{ action: string; priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'; dueDate?: Date }> = [];

  if (!data.mfaEnabled) {
    score -= 30;
    issues.push('MFA is not enabled');
    remediations.push({ action: 'Enable Multi-Factor Authentication (MFA) immediately', priority: 'CRITICAL', dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) });
  }

  const passwordAgeDays = Math.floor((Date.now() - new Date(data.lastPasswordChange).getTime()) / (1000 * 60 * 60 * 24));
  if (passwordAgeDays > 180) {
    score -= 30;
    issues.push(`Password is ${passwordAgeDays} days old (>180 days)`);
    remediations.push({ action: 'Change password immediately — it is severely outdated', priority: 'CRITICAL', dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000) });
  } else if (passwordAgeDays > 90) {
    score -= 20;
    issues.push(`Password is ${passwordAgeDays} days old (>90 days)`);
    remediations.push({ action: 'Change password — it exceeds the 90-day policy', priority: 'HIGH', dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) });
  }

  const phishingPenalty = Math.min(data.phishingExposureCount * 10, 30);
  if (phishingPenalty > 0) {
    score -= phishingPenalty;
    issues.push(`${data.phishingExposureCount} phishing exposure(s) recorded`);
    remediations.push({ action: 'Complete phishing awareness training', priority: data.phishingExposureCount >= 3 ? 'HIGH' : 'MEDIUM', dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) });
  }

  if (!data.deviceCompliance) {
    score -= 25;
    issues.push('Device is not compliant with security policy');
    remediations.push({ action: 'Update device to meet security compliance requirements (OS patches, antivirus, disk encryption)', priority: 'HIGH', dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) });
  }

  score = Math.max(0, score);

  let level: RiskLevel;
  if (score >= 80) level = 'LOW';
  else if (score >= 60) level = 'MEDIUM';
  else if (score >= 40) level = 'HIGH';
  else level = 'CRITICAL';

  return { score, level, issues, remediations };
}

export class SecurityService {
  constructor(private readonly repo = new SecurityRepository()) {}

  async getUserRiskProfile(userId: string) {
    const profile = await this.repo.findByUserId(userId);
    if (!profile) throw new AppError('Security profile not found for this user.', 404);
    return profile;
  }

  async assessUser(userId: string, data: UpdateSecurityProfileInput, assessedById: string) {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, mfaEnabled: true, lastPasswordChange: true } });
    if (!user) throw new AppError('User not found.', 404);

    const assessmentData: RiskAssessmentData = {
      mfaEnabled: data.mfaEnabled ?? user.mfaEnabled,
      lastPasswordChange: data.lastPasswordChange ? new Date(data.lastPasswordChange) : user.lastPasswordChange,
      phishingExposureCount: data.phishingExposureCount ?? 0,
      deviceCompliance: data.deviceCompliance ?? true,
    };

    const { score, level, issues, remediations } = calculateRiskScore(assessmentData);
    const passwordAge = Math.floor((Date.now() - assessmentData.lastPasswordChange.getTime()) / (1000 * 60 * 60 * 24));

    if (data.mfaEnabled !== undefined) {
      await prisma.user.update({ where: { id: userId }, data: { mfaEnabled: data.mfaEnabled } });
    }

    const profile = await this.repo.upsert(userId, {
      mfaEnabled: assessmentData.mfaEnabled,
      lastPasswordChange: assessmentData.lastPasswordChange,
      passwordAge,
      phishingExposureCount: assessmentData.phishingExposureCount,
      deviceCompliance: assessmentData.deviceCompliance,
      riskScore: score,
      riskLevel: level,
      lastAssessedAt: new Date(),
    });

    await this.repo.createRemediationActions(profile.id, remediations);

    await logAudit({
      userId: assessedById,
      action: 'SECURITY_ASSESSMENT',
      resource: 'SecurityProfile',
      resourceId: profile.id,
      details: { targetUserId: userId, riskScore: score, riskLevel: level, issues },
      prisma,
    });

    return { profile, issues, remediations };
  }

  async bulkAssessAllUsers(assessedById: string) {
    const users = await this.repo.findAllActiveUsers();
    let processed = 0;
    let errors = 0;

    for (const user of users) {
      try {
        const assessmentData: RiskAssessmentData = {
          mfaEnabled: user.mfaEnabled,
          lastPasswordChange: user.lastPasswordChange,
          phishingExposureCount: 0,
          deviceCompliance: true,
        };
        const { score, level, remediations } = calculateRiskScore(assessmentData);
        const passwordAge = Math.floor((Date.now() - user.lastPasswordChange.getTime()) / (1000 * 60 * 60 * 24));

        const profile = await this.repo.upsert(user.id, {
          mfaEnabled: user.mfaEnabled,
          lastPasswordChange: user.lastPasswordChange,
          passwordAge,
          phishingExposureCount: 0,
          deviceCompliance: true,
          riskScore: score,
          riskLevel: level,
          lastAssessedAt: new Date(),
        });
        await this.repo.createRemediationActions(profile.id, remediations);
        processed++;
      } catch {
        errors++;
      }
    }

    await logAudit({ userId: assessedById, action: 'BULK_SECURITY_ASSESSMENT', resource: 'SecurityProfile', details: { processed, errors, total: users.length }, prisma });
    return { processed, errors, total: users.length };
  }

  async getOrganizationRiskSummary() {
    return this.repo.getOrganizationSummary();
  }

  async getAllProfiles(query: Record<string, string>) {
    return this.repo.findAllProfiles(query);
  }

  async getRemediationActions(userId: string) {
    const profile = await this.repo.findByUserId(userId);
    if (!profile) throw new AppError('Security profile not found.', 404);
    return (profile as typeof profile & { remediationActions: unknown[] }).remediationActions;
  }

  async updateRemediationStatus(actionId: string, status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED', updatedById: string) {
    await this.repo.updateRemediationStatus(actionId, status);
    await logAudit({ userId: updatedById, action: 'REMEDIATION_UPDATED', resource: 'RemediationAction', resourceId: actionId, details: { status }, prisma });
    return { message: `Remediation action marked as ${status}.` };
  }
}
