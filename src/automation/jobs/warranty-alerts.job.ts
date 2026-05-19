import { prisma } from '../../config/database';
import { sendMail, buildWarrantyAlertEmail } from '../../shared/utils/mailer.util';
import { logAudit } from '../../shared/utils/audit-logger.util';

const ALERT_DAYS = 30;
const COOLDOWN_DAYS = 7;

export async function checkWarrantyExpiry(): Promise<void> {
  console.log('[Job] Running warranty expiry check...');

  const alertThreshold = new Date(Date.now() + ALERT_DAYS * 24 * 60 * 60 * 1000);
  const cooldownThreshold = new Date(Date.now() - COOLDOWN_DAYS * 24 * 60 * 60 * 1000);

  const expiringAssets = await prisma.asset.findMany({
    where: {
      warrantyExpiryDate: { lte: alertThreshold, gte: new Date() },
      status: { not: 'RETIRED' },
    },
    include: { assignedTo: { select: { id: true, name: true, email: true } } },
  });

  if (expiringAssets.length === 0) {
    console.log('[Job] No warranties expiring soon.');
    return;
  }

  const adminUsers = await prisma.user.findMany({
    where: { role: { in: ['ADMIN', 'IT_STAFF'] }, isActive: true },
    select: { id: true, email: true },
  });

  for (const asset of expiringAssets) {
    // Skip if already notified within cooldown period
    const recentNotification = await prisma.notification.findFirst({
      where: {
        type: 'WARRANTY_EXPIRY',
        createdAt: { gte: cooldownThreshold },
        metadata: { path: ['assetId'], equals: asset.id },
      },
    });
    if (recentNotification) continue;

    const daysUntilExpiry = Math.ceil((asset.warrantyExpiryDate!.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

    for (const admin of adminUsers) {
      await prisma.notification.create({
        data: {
          userId: admin.id,
          type: 'WARRANTY_EXPIRY',
          title: `Warranty Expiring: ${asset.name}`,
          message: `Asset "${asset.name}" (${asset.assetTag}) warranty expires in ${daysUntilExpiry} days on ${asset.warrantyExpiryDate!.toLocaleDateString()}.`,
          metadata: { assetId: asset.id, assetTag: asset.assetTag, daysUntilExpiry },
        },
      });

      await sendMail({
        to: admin.email,
        subject: `[IT Alert] Warranty Expiring in ${daysUntilExpiry} days: ${asset.name}`,
        html: buildWarrantyAlertEmail({
          assetName: asset.name,
          assetTag: asset.assetTag,
          warrantyExpiryDate: asset.warrantyExpiryDate!.toLocaleDateString(),
          daysUntilExpiry,
          assignedTo: (asset as typeof asset & { assignedTo?: { name: string } }).assignedTo?.name,
        }),
      });
    }
  }

  await logAudit({
    action: 'JOB_WARRANTY_ALERTS',
    resource: 'Asset',
    details: { checked: expiringAssets.length },
    prisma,
  });

  console.log(`[Job] Warranty check: ${expiringAssets.length} assets expiring within ${ALERT_DAYS} days.`);
}
