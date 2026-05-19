import nodemailer from 'nodemailer';
import { config } from '../../config/env';

interface MailOptions {
  to: string | string[];
  subject: string;
  html: string;
}

const transporter = nodemailer.createTransport({
  host: config.smtp.host,
  port: config.smtp.port,
  secure: config.smtp.port === 465,
  auth: {
    user: config.smtp.user,
    pass: config.smtp.pass,
  },
});

export async function sendMail(options: MailOptions): Promise<void> {
  try {
    await transporter.sendMail({
      from: config.smtp.from,
      to: Array.isArray(options.to) ? options.to.join(', ') : options.to,
      subject: options.subject,
      html: options.html,
    });
  } catch (error) {
    console.error('Failed to send email:', error);
    // Don't throw - email failures should not break core workflows
  }
}

export function buildWelcomeEmail(data: {
  name: string;
  email: string;
  employeeId: string;
  department: string;
  position: string;
  systems: string[];
}): string {
  return `
    <!DOCTYPE html>
    <html>
    <head><meta charset="UTF-8"><title>Welcome to the Team</title></head>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: #1a73e8; padding: 20px; border-radius: 8px 8px 0 0;">
        <h1 style="color: white; margin: 0;">Welcome Aboard!</h1>
      </div>
      <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e0e0e0;">
        <h2>Hello ${data.name},</h2>
        <p>We're excited to have you join our team! Your IT account has been set up and you're ready to get started.</p>

        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #1a73e8;">
          <h3 style="margin-top: 0;">Your Account Details</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; color: #666;">Employee ID:</td><td style="padding: 8px 0; font-weight: bold;">${data.employeeId}</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">Email:</td><td style="padding: 8px 0; font-weight: bold;">${data.email}</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">Department:</td><td style="padding: 8px 0; font-weight: bold;">${data.department}</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">Position:</td><td style="padding: 8px 0; font-weight: bold;">${data.position}</td></tr>
          </table>
        </div>

        ${data.systems.length > 0 ? `
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Systems Access Provisioned</h3>
          <ul style="margin: 0; padding-left: 20px;">
            ${data.systems.map(s => `<li style="padding: 4px 0;">${s}</li>`).join('')}
          </ul>
        </div>
        ` : ''}

        <p>If you have any IT-related questions, please submit a ticket through the IT Management Portal.</p>
        <p style="color: #666; font-size: 14px; margin-top: 30px;">This is an automated message from IT Management System.</p>
      </div>
    </body>
    </html>
  `;
}

export function buildOffboardingEmail(data: {
  name: string;
  email: string;
  terminationDate: string;
  assetTransferTo?: string;
}): string {
  return `
    <!DOCTYPE html>
    <html>
    <head><meta charset="UTF-8"><title>Offboarding Notification</title></head>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: #e53e3e; padding: 20px; border-radius: 8px 8px 0 0;">
        <h1 style="color: white; margin: 0;">Offboarding Initiated</h1>
      </div>
      <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e0e0e0;">
        <h2>Hello ${data.name},</h2>
        <p>Your offboarding process has been initiated. Please see the details below.</p>

        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #e53e3e;">
          <h3 style="margin-top: 0;">Offboarding Details</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; color: #666;">Email:</td><td style="padding: 8px 0; font-weight: bold;">${data.email}</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">Last Day:</td><td style="padding: 8px 0; font-weight: bold;">${data.terminationDate}</td></tr>
            ${data.assetTransferTo ? `<tr><td style="padding: 8px 0; color: #666;">Asset Transfer To:</td><td style="padding: 8px 0; font-weight: bold;">${data.assetTransferTo}</td></tr>` : ''}
          </table>
        </div>

        <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <h4 style="margin-top: 0; color: #856404;">Action Required</h4>
          <ul>
            <li>Return all company equipment by your last day</li>
            <li>Complete knowledge transfer documentation</li>
            <li>Your system access will be revoked on your termination date</li>
          </ul>
        </div>

        <p>Please contact HR or IT if you have any questions about the offboarding process.</p>
        <p style="color: #666; font-size: 14px; margin-top: 30px;">This is an automated message from IT Management System.</p>
      </div>
    </body>
    </html>
  `;
}

export function buildWarrantyAlertEmail(data: {
  assetName: string;
  assetTag: string;
  warrantyExpiryDate: string;
  daysUntilExpiry: number;
  assignedTo?: string;
}): string {
  const urgencyColor = data.daysUntilExpiry <= 7 ? '#e53e3e' : data.daysUntilExpiry <= 14 ? '#dd6b20' : '#d69e2e';
  return `
    <!DOCTYPE html>
    <html>
    <head><meta charset="UTF-8"><title>Warranty Expiry Alert</title></head>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: ${urgencyColor}; padding: 20px; border-radius: 8px 8px 0 0;">
        <h1 style="color: white; margin: 0;">⚠️ Warranty Expiry Alert</h1>
      </div>
      <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e0e0e0;">
        <p>An asset warranty is expiring soon. Please take action to renew or replace the asset.</p>

        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${urgencyColor};">
          <h3 style="margin-top: 0;">Asset Details</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; color: #666;">Asset Name:</td><td style="padding: 8px 0; font-weight: bold;">${data.assetName}</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">Asset Tag:</td><td style="padding: 8px 0; font-weight: bold;">${data.assetTag}</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">Expiry Date:</td><td style="padding: 8px 0; font-weight: bold; color: ${urgencyColor};">${data.warrantyExpiryDate}</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">Days Remaining:</td><td style="padding: 8px 0; font-weight: bold; color: ${urgencyColor};">${data.daysUntilExpiry} days</td></tr>
            ${data.assignedTo ? `<tr><td style="padding: 8px 0; color: #666;">Assigned To:</td><td style="padding: 8px 0; font-weight: bold;">${data.assignedTo}</td></tr>` : ''}
          </table>
        </div>

        <p>Please contact your vendor to arrange warranty renewal or plan for asset replacement.</p>
        <p style="color: #666; font-size: 14px; margin-top: 30px;">This is an automated message from IT Management System.</p>
      </div>
    </body>
    </html>
  `;
}

export function buildSLAEscalationEmail(data: {
  ticketNumber: string;
  title: string;
  priority: string;
  slaDeadline: string;
  assignedTo?: string;
  createdBy: string;
}): string {
  return `
    <!DOCTYPE html>
    <html>
    <head><meta charset="UTF-8"><title>SLA Escalation Alert</title></head>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: #e53e3e; padding: 20px; border-radius: 8px 8px 0 0;">
        <h1 style="color: white; margin: 0;">🚨 SLA Breach Escalation</h1>
      </div>
      <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e0e0e0;">
        <p>A ticket has breached its SLA deadline and requires immediate attention.</p>

        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #e53e3e;">
          <h3 style="margin-top: 0;">Ticket Details</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; color: #666;">Ticket #:</td><td style="padding: 8px 0; font-weight: bold;">${data.ticketNumber}</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">Title:</td><td style="padding: 8px 0; font-weight: bold;">${data.title}</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">Priority:</td><td style="padding: 8px 0; font-weight: bold; color: #e53e3e;">${data.priority}</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">SLA Deadline:</td><td style="padding: 8px 0; font-weight: bold; color: #e53e3e;">${data.slaDeadline}</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">Created By:</td><td style="padding: 8px 0; font-weight: bold;">${data.createdBy}</td></tr>
            ${data.assignedTo ? `<tr><td style="padding: 8px 0; color: #666;">Assigned To:</td><td style="padding: 8px 0; font-weight: bold;">${data.assignedTo}</td></tr>` : '<tr><td style="padding: 8px 0; color: #666;">Assigned To:</td><td style="padding: 8px 0; color: #e53e3e;">Unassigned</td></tr>'}
          </table>
        </div>

        <p><strong>Immediate action required.</strong> Please update the ticket status or reassign it to ensure resolution.</p>
        <p style="color: #666; font-size: 14px; margin-top: 30px;">This is an automated message from IT Management System.</p>
      </div>
    </body>
    </html>
  `;
}

export function buildSecurityRiskEmail(data: {
  userName: string;
  userEmail: string;
  riskLevel: string;
  riskScore: number;
  issues: string[];
}): string {
  const riskColor = data.riskLevel === 'CRITICAL' ? '#e53e3e' : data.riskLevel === 'HIGH' ? '#dd6b20' : '#d69e2e';
  return `
    <!DOCTYPE html>
    <html>
    <head><meta charset="UTF-8"><title>Security Risk Alert</title></head>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: ${riskColor}; padding: 20px; border-radius: 8px 8px 0 0;">
        <h1 style="color: white; margin: 0;">🔒 Security Risk Alert - ${data.riskLevel}</h1>
      </div>
      <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e0e0e0;">
        <p>A user security profile has been assessed and requires attention.</p>

        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${riskColor};">
          <h3 style="margin-top: 0;">Risk Assessment Summary</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; color: #666;">User:</td><td style="padding: 8px 0; font-weight: bold;">${data.userName}</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">Email:</td><td style="padding: 8px 0; font-weight: bold;">${data.userEmail}</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">Risk Score:</td><td style="padding: 8px 0; font-weight: bold; color: ${riskColor};">${data.riskScore}/100</td></tr>
            <tr><td style="padding: 8px 0; color: #666;">Risk Level:</td><td style="padding: 8px 0; font-weight: bold; color: ${riskColor};">${data.riskLevel}</td></tr>
          </table>
        </div>

        ${data.issues.length > 0 ? `
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: ${riskColor};">Issues Identified</h3>
          <ul style="margin: 0; padding-left: 20px;">
            ${data.issues.map(i => `<li style="padding: 4px 0;">${i}</li>`).join('')}
          </ul>
        </div>
        ` : ''}

        <p>Please review and address the security issues to reduce the user's risk score.</p>
        <p style="color: #666; font-size: 14px; margin-top: 30px;">This is an automated message from IT Management System.</p>
      </div>
    </body>
    </html>
  `;
}
