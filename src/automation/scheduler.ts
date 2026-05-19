import cron from 'node-cron';
import { detectUnusedLicenses } from './jobs/unused-licenses.job';
import { checkWarrantyExpiry } from './jobs/warranty-alerts.job';
import { escalateOverdueSLATickets } from './jobs/sla-escalation.job';

export function initializeScheduler(): void {
  console.log('[Scheduler] Initializing automation jobs...');

  // Warranty alerts — daily at 8 AM
  cron.schedule('0 8 * * *', async () => {
    try {
      await checkWarrantyExpiry();
    } catch (err) {
      console.error('[Scheduler] Warranty alert job failed:', err);
    }
  }, { timezone: 'Asia/Bangkok' });

  // Unused license detection — daily at 9 AM
  cron.schedule('0 9 * * *', async () => {
    try {
      await detectUnusedLicenses();
    } catch (err) {
      console.error('[Scheduler] Unused licenses job failed:', err);
    }
  }, { timezone: 'Asia/Bangkok' });

  // SLA escalation — every hour
  cron.schedule('0 * * * *', async () => {
    try {
      await escalateOverdueSLATickets();
    } catch (err) {
      console.error('[Scheduler] SLA escalation job failed:', err);
    }
  });

  console.log('[Scheduler] Jobs scheduled: warranty alerts (daily 8AM), unused licenses (daily 9AM), SLA escalation (hourly)');
}
