import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import { escapeHtml } from '../security/spam.js';
import { getSupabaseAdmin } from '../supabase/admin.js';
import type { EmailProvider, EmailType, LeadRecord } from '../types.js';
import { buildAdminAlertEmail, buildBroadcastEmail, buildClientAutoReplyEmail } from './templates.js';

interface SendEmailResult {
  provider: EmailProvider;
  status: 'sent' | 'failed';
  providerMessageId: string | null;
  errorMessage: string | null;
}

export function resolveEmailProvider(): EmailProvider {
  const configured = process.env.EMAIL_PROVIDER?.trim().toLowerCase();
  if (configured === 'resend') return 'resend';
  if (configured === 'smtp') return 'smtp';
  if (process.env.RESEND_API_KEY?.trim()) return 'resend';
  return 'smtp';
}

export function stripMailHeaderCrlf(value: string): string {
  return String(value).replace(/[\r\n\0]+/g, ' ').trim();
}

export type EmailSenderRole = 'noreply' | 'info';

function resolveSenderCredentials(role: EmailSenderRole = 'noreply') {
  const useInfo = role === 'info';
  const user = stripMailHeaderCrlf(
    (useInfo ? process.env.INFO_SMTP_USER?.trim() : '') ||
      process.env.SMTP_USER?.trim() ||
      '',
  );
  const pass = (useInfo ? process.env.INFO_SMTP_PASS?.trim() : '') || process.env.SMTP_PASS?.trim() || '';
  const rawFrom = stripMailHeaderCrlf(
    (useInfo ? process.env.INFO_EMAIL_FROM?.trim() : '') ||
      process.env.EMAIL_FROM?.trim() ||
      'Sh. Ranjan Srivastava — ABRACORE GLOBAL <noreply@abracoreglobal.com>',
  ).replace(/^["']|["']$/g, '');

  const emailMatch = rawFrom.match(/([a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+)/i);
  const extractedEmail = emailMatch ? emailMatch[1] : user || 'noreply@abracoreglobal.com';
  const finalEmail =
    user && extractedEmail.toLowerCase() !== user.toLowerCase() ? user : extractedEmail;
  const displayName =
    rawFrom
      .replace(extractedEmail, '')
      .replace(/[<>"']/g, '')
      .replace(/\s+/g, ' ')
      .trim() || 'Sh. Ranjan Srivastava — ABRACORE GLOBAL';

  return {
    user,
    pass,
    from: displayName ? `${displayName} <${finalEmail}>` : finalEmail,
  };
}

async function sendViaSmtp(params: {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  senderRole?: EmailSenderRole;
}): Promise<SendEmailResult> {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT?.trim() || '465');
  const creds = resolveSenderCredentials(params.senderRole || 'noreply');

  if (!host || !creds.user || !creds.pass || Number.isNaN(port)) {
    return {
      provider: 'smtp',
      status: 'failed',
      providerMessageId: null,
      errorMessage: 'SMTP configuration incomplete (requires SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS).',
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user: creds.user, pass: creds.pass },
    });

    const safeTo = Array.isArray(params.to)
      ? params.to.map(stripMailHeaderCrlf).filter(Boolean).join(', ')
      : stripMailHeaderCrlf(params.to);
    const info = await transporter.sendMail({
      from: creds.from,
      to: safeTo,
      replyTo: params.replyTo ? stripMailHeaderCrlf(params.replyTo) : undefined,
      subject: stripMailHeaderCrlf(params.subject),
      html: params.html,
      text: params.text,
    });

    return {
      provider: 'smtp',
      status: 'sent',
      providerMessageId: info.messageId || null,
      errorMessage: null,
    };
  } catch (err) {
    return {
      provider: 'smtp',
      status: 'failed',
      providerMessageId: null,
      errorMessage: err instanceof Error ? err.message : 'SMTP transport error',
    };
  }
}

async function sendViaResend(params: {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  senderRole?: EmailSenderRole;
}): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return {
      provider: 'resend',
      status: 'failed',
      providerMessageId: null,
      errorMessage: 'Resend configuration incomplete (missing RESEND_API_KEY).',
    };
  }

  try {
    const resend = new Resend(apiKey);
    const creds = resolveSenderCredentials(params.senderRole || 'noreply');
    const safeTo = Array.isArray(params.to)
      ? params.to.map(stripMailHeaderCrlf).filter(Boolean)
      : [stripMailHeaderCrlf(params.to)];
    const { data, error } = await resend.emails.send({
      from: creds.from,
      to: safeTo,
      replyTo: params.replyTo ? stripMailHeaderCrlf(params.replyTo) : undefined,
      subject: stripMailHeaderCrlf(params.subject),
      html: params.html,
      text: params.text,
    });

    if (error) {
      return {
        provider: 'resend',
        status: 'failed',
        providerMessageId: null,
        errorMessage: error.message || 'Resend API returned an error.',
      };
    }

    return {
      provider: 'resend',
      status: 'sent',
      providerMessageId: data?.id || null,
      errorMessage: null,
    };
  } catch (err) {
    return {
      provider: 'resend',
      status: 'failed',
      providerMessageId: null,
      errorMessage: err instanceof Error ? err.message : 'Resend request error',
    };
  }
}

async function dispatchEmail(params: {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  senderRole?: EmailSenderRole;
}): Promise<SendEmailResult> {
  const provider = resolveEmailProvider();
  if (provider === 'resend') {
    return sendViaResend(params);
  }
  return sendViaSmtp(params);
}

async function logEmailAttempt(params: {
  leadId: string;
  emailType: EmailType;
  recipientEmail: string;
  subject: string;
  result: SendEmailResult;
}) {
  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('email_logs').insert({
      lead_id: params.leadId,
      email_type: params.emailType,
      recipient_email: params.recipientEmail,
      subject: params.subject,
      provider: params.result.provider,
      status: params.result.status,
      provider_message_id: params.result.providerMessageId,
      error_message: params.result.errorMessage,
    });
    if (error) {
      console.error('[logEmailAttempt] Failed to insert email_log:', error.message);
    }
  } catch (err) {
    console.error('[logEmailAttempt] Unexpected error:', err);
  }
}

export function getAdminNotificationRecipients(): string[] {
  const infoSender = (process.env.INFO_SMTP_USER || 'info@abracoreglobal.com').trim().toLowerCase();
  const explicit = (process.env.ADMIN_NOTIFICATION_EMAIL || '')
    .split(',')
    .map((email) => email.trim())
    .filter((email) => email && email.toLowerCase() !== infoSender);
  if (explicit.length > 0) return explicit;

  const allowed = (process.env.ADMIN_ALLOWED_EMAILS || '')
    .split(',')
    .map((email) => email.trim())
    .filter(Boolean);
  return allowed;
}

/**
 * Dispatches requested lead emails and logs exact delivery outcomes to email_logs.
 * Never throws so a lead submission is never lost due to transient email failures.
 */
export async function sendAndLogLeadEmails(
  lead: LeadRecord,
  types: EmailType[] = ['client_auto_reply', 'admin_alert'],
): Promise<Array<{ emailType: EmailType; status: 'sent' | 'failed'; errorMessage: string | null }>> {
  const results: Array<{
    emailType: EmailType;
    status: 'sent' | 'failed';
    errorMessage: string | null;
  }> = [];

  const tasks: Promise<void>[] = [];

  if (types.includes('client_auto_reply')) {
    tasks.push(
      (async () => {
        const template = buildClientAutoReplyEmail(lead);
        const result = await dispatchEmail({
          to: lead.email,
          subject: template.subject,
          html: template.html,
          text: template.text,
          replyTo: getAdminNotificationRecipients()[0],
          senderRole: 'noreply',
        });
        await logEmailAttempt({
          leadId: lead.id,
          emailType: 'client_auto_reply',
          recipientEmail: lead.email,
          subject: template.subject,
          result,
        });
        results.push({
          emailType: 'client_auto_reply',
          status: result.status,
          errorMessage: result.errorMessage,
        });
      })(),
    );
  }

  if (types.includes('admin_alert')) {
    tasks.push(
      (async () => {
        const recipients = getAdminNotificationRecipients();
        const template = buildAdminAlertEmail(lead);

        if (recipients.length === 0) {
          const missingResult: SendEmailResult = {
            provider: resolveEmailProvider(),
            status: 'failed',
            providerMessageId: null,
            errorMessage: 'ADMIN_NOTIFICATION_EMAIL is not configured.',
          };
          await logEmailAttempt({
            leadId: lead.id,
            emailType: 'admin_alert',
            recipientEmail: 'unconfigured',
            subject: template.subject,
            result: missingResult,
          });
          results.push({
            emailType: 'admin_alert',
            status: 'failed',
            errorMessage: missingResult.errorMessage,
          });
          return;
        }

        const result = await dispatchEmail({
          to: recipients,
          subject: template.subject,
          html: template.html,
          text: template.text,
          replyTo: lead.email,
          senderRole: 'info',
        });
        await logEmailAttempt({
          leadId: lead.id,
          emailType: 'admin_alert',
          recipientEmail: recipients.join(', '),
          subject: template.subject,
          result,
        });
        results.push({
          emailType: 'admin_alert',
          status: result.status,
          errorMessage: result.errorMessage,
        });
      })(),
    );
  }

  await Promise.allSettled(tasks);
  return results;
}

export interface BroadcastRecipientResult {
  email: string;
  name?: string;
  status: 'sent' | 'failed';
  providerMessageId: string | null;
  errorMessage: string | null;
}

/**
 * Sends a selective broadcast email individually to each recipient with gradual pacing
 * so Hostinger SMTP never sees a sudden spike and recipients cannot see each other.
 */
export async function sendBroadcastEmails(params: {
  recipients: Array<{ email: string; name?: string }>;
  subject: string;
  body: string;
  delayMs?: number;
}): Promise<{
  results: BroadcastRecipientResult[];
  sentCount: number;
  failedCount: number;
}> {
  const delayMs = Math.max(0, Math.min(3000, params.delayMs ?? 600));
  const replyTo = getAdminNotificationRecipients()[0] || process.env.SMTP_USER?.trim() || undefined;
  const results: BroadcastRecipientResult[] = [];
  let sentCount = 0;
  let failedCount = 0;

  for (let i = 0; i < params.recipients.length; i += 1) {
    const rec = params.recipients[i];
    if (i > 0 && delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }

    const template = buildBroadcastEmail({
      subject: params.subject,
      body: params.body,
      recipientName: rec.name,
    });

    const res = await dispatchEmail({
      to: rec.email,
      subject: template.subject,
      html: template.html,
      text: template.text,
      replyTo,
      senderRole: 'info',
    });

    if (res.status === 'sent') sentCount += 1;
    else failedCount += 1;

    results.push({
      email: rec.email,
      name: rec.name,
      status: res.status,
      providerMessageId: res.providerMessageId,
      errorMessage: res.errorMessage,
    });
  }

  return { results, sentCount, failedCount };
}

/**
 * Notifies configured admin email addresses whenever a response or update
 * email is shared with one or more leads/recipients.
 */
export async function sendAdminResponseSharedNotification(params: {
  actorEmail: string;
  subject: string;
  bodyPreview?: string;
  referenceCode?: string;
  kind: 'broadcast_update' | 'client_auto_reply_resent';
  recipients: Array<{
    email: string;
    name?: string;
    status: 'sent' | 'failed';
    errorMessage?: string | null;
  }>;
}): Promise<void> {
  const adminRecipients = getAdminNotificationRecipients();
  if (adminRecipients.length === 0) return;

  const sentRecipients = params.recipients.filter((r) => r.status === 'sent');
  if (sentRecipients.length === 0) return;

  const actionLabel =
    params.kind === 'client_auto_reply_resent'
      ? 'Lead Confirmation / Response Re-sent'
      : 'Lead Update / Response Shared';

  const safeActor = escapeHtml(params.actorEmail);
  const safeSubject = escapeHtml(params.subject);
  const safeRef = params.referenceCode ? escapeHtml(params.referenceCode) : null;
  const trimmedBody = params.bodyPreview?.trim() || '';
  const previewText =
    trimmedBody.length > 400 ? `${trimmedBody.slice(0, 400)}...` : trimmedBody;
  const safePreview = previewText ? escapeHtml(previewText).replace(/\n/g, '<br />') : '';

  const recipientRowsHtml = sentRecipients
    .map((r) => {
      const label = r.name ? `${escapeHtml(r.name)} (${escapeHtml(r.email)})` : escapeHtml(r.email);
      return `<li style="margin:4px 0;">${label}</li>`;
    })
    .join('');

  const recipientLinesText = sentRecipients
    .map((r) => (r.name ? `- ${r.name} (${r.email})` : `- ${r.email}`))
    .join('\n');

  const emailSubject = safeRef
    ? `[Abracore Admin] Response shared for ${params.referenceCode} — ${params.subject}`
    : `[Abracore Admin] Response shared (${sentRecipients.length} recipient${sentRecipients.length === 1 ? '' : 's'}) — ${params.subject}`;

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#FAF8F5;font-family:'IBM Plex Sans',Arial,sans-serif;color:#181A1F;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF8F5;padding:28px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="580" cellspacing="0" cellpadding="0" style="max-width:580px;width:100%;background-color:#FFFFFF;border:1px solid #E5E2DC;border-radius:4px;overflow:hidden;">
            <tr>
              <td style="background-color:#0F233C;padding:18px 24px;border-bottom:3px solid #C89D3C;">
                <div style="font-size:15px;font-weight:700;letter-spacing:0.04em;color:#FAF8F5;">ABRACORE ADMIN NOTIFICATION</div>
                <div style="font-size:11px;color:#D1D9E6;margin-top:2px;">${escapeHtml(actionLabel)}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:24px;">
                <p style="margin:0 0 14px 0;font-size:14px;line-height:1.5;color:#181A1F;">
                  A response email has been shared with the following ${sentRecipients.length === 1 ? 'recipient' : `${sentRecipients.length} recipients`}.
                </p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="background-color:#FAF8F5;border:1px solid #E5E2DC;border-radius:4px;font-size:13px;margin-bottom:16px;">
                  <tr>
                    <td style="font-weight:600;color:#0F233C;width:140px;">Sent By:</td>
                    <td style="color:#181A1F;">${safeActor}</td>
                  </tr>
                  ${safeRef ? `<tr><td style="font-weight:600;color:#0F233C;">Enquiry Ref:</td><td style="color:#181A1F;font-family:monospace;">${safeRef}</td></tr>` : ''}
                  <tr>
                    <td style="font-weight:600;color:#0F233C;">Email Subject:</td>
                    <td style="color:#181A1F;">${safeSubject}</td>
                  </tr>
                  <tr>
                    <td style="font-weight:600;color:#0F233C;">Timestamp:</td>
                    <td style="color:#3A3F4B;">${escapeHtml(new Date().toISOString())}</td>
                  </tr>
                </table>
                <div style="font-size:12px;font-weight:700;color:#0F233C;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:6px;">
                  Recipients Shared With
                </div>
                <ul style="margin:0 0 16px 18px;padding:0;font-size:13px;color:#181A1F;">
                  ${recipientRowsHtml}
                </ul>
                ${
                  safePreview
                    ? `<div style="font-size:12px;font-weight:700;color:#0F233C;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:6px;">Message Summary</div>
                       <div style="background-color:#FAF8F5;border-left:3px solid #C89D3C;padding:12px 14px;font-size:13px;line-height:1.55;color:#3A3F4B;">${safePreview}</div>`
                    : ''
                }
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = `${actionLabel}\n\nSent By: ${params.actorEmail}\n${params.referenceCode ? `Enquiry Ref: ${params.referenceCode}\n` : ''}Subject: ${params.subject}\nTimestamp: ${new Date().toISOString()}\n\nRecipients:\n${recipientLinesText}${previewText ? `\n\nMessage Summary:\n${previewText}` : ''}`;

  try {
    await dispatchEmail({
      to: adminRecipients,
      subject: emailSubject,
      html,
      text,
      senderRole: 'info',
    });
  } catch (err) {
    console.error('[sendAdminResponseSharedNotification] Error:', err);
  }
}

/**
 * Sends a branded transactional verification email (Email/Password verification
 * or 15-minute Google Onboarding confirmation link) via noreply@abracoreglobal.com.
 */
export async function sendAuthVerificationEmail(params: {
  to: string;
  recipientName?: string | null;
  actionUrl: string;
  kind: 'verify_email' | 'google_onboarding' | 'password_reset';
}): Promise<SendEmailResult> {
  const safeName = escapeHtml(params.recipientName?.trim() || 'there');
  const safeUrl = escapeHtml(params.actionUrl);

  const copy =
    params.kind === 'google_onboarding'
      ? {
          subject: 'Confirm your email to finish your Abracore account setup',
          heading: 'Confirm Your Email Address',
          body: 'You recently started setting up an ABRACORE GLOBAL account with Google. Click the button below within <strong>15 minutes</strong> to verify your email and set your name and password.',
          cta: 'Verify Email & Finish Setup',
          expiryNote: 'This single-use link expires in 15 minutes.',
        }
      : params.kind === 'password_reset'
        ? {
            subject: 'Reset your Abracore account password',
            heading: 'Password Reset Request',
            body: 'We received a request to reset the password for your ABRACORE GLOBAL account. Click the button below to choose a new password.',
            cta: 'Reset Password',
            expiryNote: 'If you did not request a password reset, you can safely ignore this email.',
          }
        : {
            subject: 'Verify your email address — ABRACORE GLOBAL',
            heading: 'Verify Your Email Address',
            body: 'Thank you for creating an account with ABRACORE GLOBAL. Please confirm your email address by clicking the button below to activate your account.',
            cta: 'Verify Email Address',
            expiryNote: 'Once verified, you can sign in to access your portal.',
          };

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#FAF8F5;font-family:'IBM Plex Sans',Arial,sans-serif;color:#181A1F;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF8F5;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="560" cellspacing="0" cellpadding="0" style="max-width:560px;width:100%;background-color:#FFFFFF;border:1px solid #E5E2DC;border-radius:4px;overflow:hidden;">
            <tr>
              <td style="background-color:#0F233C;padding:22px 28px;border-bottom:3px solid #C89D3C;">
                <div style="font-size:17px;font-weight:700;letter-spacing:0.04em;color:#FAF8F5;">ABRACORE GLOBAL PRIVATE LIMITED</div>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <h1 style="margin:0 0 14px 0;font-size:18px;color:#0F233C;">${copy.heading}</h1>
                <p style="margin:0 0 14px 0;font-size:14px;line-height:1.6;color:#181A1F;">Hello ${safeName},</p>
                <p style="margin:0 0 22px 0;font-size:14px;line-height:1.65;color:#3A3F4B;">${copy.body}</p>
                <p style="margin:0 0 24px 0;">
                  <a href="${safeUrl}" style="display:inline-block;background-color:#C89D3C;color:#0F233C;font-size:13px;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:4px;">${copy.cta}</a>
                </p>
                <p style="margin:0 0 12px 0;font-size:12px;color:#3A3F4B;">${copy.expiryNote}</p>
                <p style="margin:0;font-size:11px;color:#6B7280;word-break:break-all;">Or copy this link into your browser:<br />${safeUrl}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = `${copy.heading}\n\nHello ${params.recipientName?.trim() || 'there'},\n\nOpen this link to continue:\n${params.actionUrl}\n\n${copy.expiryNote}`;

  return dispatchEmail({
    to: params.to,
    subject: copy.subject,
    html,
    text,
  });
}
