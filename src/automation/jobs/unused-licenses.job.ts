import { prisma } from '../../config/database';
import { sendMail } from '../../shared/utils/mailer.util';
import { logAudit } from '../../shared/utils/audit-logger.util';

const UNUSED_DAYS = 45;

export async function detectUnusedLicenses(): Promise<void> {
  console.log('[Job] Running unused licenses detection...');

  const cutoff = new Date(Date.now() - UNUSED_DAYS * 24 * 60 * 60 * 1000);
  const unusedLicenses = await prisma.asset.findMany({
    where: {
      type: 'LICENSE',
      status: 'AVAILABLE',
      OR: [{ lastAssignedAt: null }, { lastAssignedAt: { lt: cutoff } }],
    },
  });

  if (unusedLicenses.length === 0) {
    console.log('[Job] No unused licenses found.');
    return;
  }

  const adminUsers = await prisma.user.findMany({
    where: { role: { in: ['ADMIN', 'IT_STAFF'] }, isActive: true },
    select: { id: true, email: true, name: true },
  });

  for (const license of unusedLicenses) {
    await prisma.notification.create({
      data: {
        userId: adminUsers[0]?.id ?? '',
        type: 'UNUSED_LICENSE',
        title: 'Unused License Detected',
        message: `License "${license.name}" (${license.assetTag}) has not been used for over ${UNUSED_DAYS} days. Consider releasing or canceling it.`,
        metadata: { assetId: license.id, assetTag: license.assetTag, daysUnused: UNUSED_DAYS },
      },
    });
  }

  const licenseList = unusedLicenses.map((l) => `<li>${l.name} (${l.assetTag}) — Last used: ${l.lastAssignedAt ? new Date(l.lastAssignedAt).toLocaleDateString() : 'Never'}</li>`).join('');

  const html = `
    <h2>Unused License Report</h2>
    <p>The following ${unusedLicenses.length} license(s) have not been used for over <strong>${UNUSED_DAYS} days</strong>:</p>
    <ul>${licenseList}</ul>
    <p>Consider deactivating or reallocating these licenses to reduce costs.</p>
  `;

  for (const admin of adminUsers) {
    await sendMail({ to: admin.email, subject: `[IT Alert] ${unusedLicenses.length} Unused License(s) Detected`, html });
  }

  await logAudit({
    action: 'JOB_UNUSED_LICENSES',
    resource: 'Asset',
    details: { count: unusedLicenses.length, assetTags: unusedLicenses.map((l) => l.assetTag) },
    prisma,
  });

  console.log(`[Job] Unused licenses: ${unusedLicenses.length} found and notified.`);
}
