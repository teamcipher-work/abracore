import { escapeHtml } from '../security/spam.js';
import type { LeadRecord } from '../types.js';

function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://abracoreglobal.com').replace(/\/+$/, '');
}

function getContactDirectory() {
  return {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || 'info@abracoreglobal.com',
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || '+(91) 9417200924',
    office:
      process.env.NEXT_PUBLIC_CONTACT_OFFICE?.trim() ||
      'Regd. Office: C-301, INDOSAM, Sector-75, Noida-201301',
    website: getSiteUrl(),
  };
}

export function buildClientAutoReplyEmail(lead: LeadRecord): {
  subject: string;
  html: string;
  text: string;
} {
  const contact = getContactDirectory();
  const safeName = escapeHtml(lead.full_name);
  const safeRef = escapeHtml(lead.reference_code);
  const safeVertical = escapeHtml(lead.business_vertical);
  const safeCompany = escapeHtml(lead.company_name || 'Not specified');
  const safeMessage = escapeHtml(lead.message).replace(/\n/g, '<br />');

  const subject = `Enquiry Received [${lead.reference_code}] — ABRACORE GLOBAL PRIVATE LIMITED`;

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#FAF8F5;font-family:'IBM Plex Sans',Arial,sans-serif;color:#181A1F;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF8F5;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #E5E2DC;border-radius:4px;overflow:hidden;">
            <tr>
              <td style="background-color:#0F233C;padding:24px 28px;border-bottom:3px solid #C89D3C;">
                <div style="font-size:18px;font-weight:700;letter-spacing:0.04em;color:#FAF8F5;">ABRACORE GLOBAL PRIVATE LIMITED</div>
                <div style="margin-top:4px;font-size:12px;color:#D1D9E6;">Safety Training, Safety Culture &amp; HSE Assurance</div>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#181A1F;">Dear ${safeName},</p>
                <p style="margin:0 0 18px 0;font-size:14px;line-height:1.65;color:#3A3F4B;">
                  Thank you for contacting <strong>ABRACORE GLOBAL PRIVATE LIMITED</strong>. We have received your enquiry and our team will respond to you shortly.
                </p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF8F5;border:1px solid #E5E2DC;border-left:4px solid #C89D3C;margin-bottom:20px;">
                  <tr>
                    <td style="padding:16px 18px;">
                      <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#3A3F4B;font-weight:600;">Reference Code</div>
                      <div style="margin-top:4px;font-size:18px;font-weight:700;color:#0F233C;font-family:monospace;">${safeRef}</div>
                      <div style="margin-top:12px;font-size:13px;color:#3A3F4B;">
                        <strong>Business Vertical:</strong> ${safeVertical}<br />
                        <strong>Organisation:</strong> ${safeCompany}
                      </div>
                    </td>
                  </tr>
                </table>

                <div style="margin-bottom:20px;">
                  <div style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:#0F233C;margin-bottom:6px;">Summary of Your Enquiry</div>
                  <div style="font-size:13px;line-height:1.6;color:#3A3F4B;background-color:#FAF8F5;border:1px solid #E5E2DC;padding:14px;">${safeMessage}</div>
                </div>

                <p style="margin:0 0 18px 0;font-size:14px;line-height:1.65;color:#3A3F4B;">
                  Our team will review your details and reply to you shortly. Please quote reference code <strong>${safeRef}</strong> if you need to reach us again.
                </p>

                <hr style="border:none;border-top:1px solid #E5E2DC;margin:22px 0;" />

                <div style="font-size:12px;line-height:1.65;color:#3A3F4B;">
                  Warm regards,<br />
                  <strong style="color:#0F233C;font-size:13px;">Sh. Ranjan Srivastava</strong><br />
                  <span style="color:#3A3F4B;">Founder &amp; Managing Director — <strong style="color:#0F233C;">ABRACORE GLOBAL PRIVATE LIMITED</strong></span><br />
                  Email: <a href="mailto:${escapeHtml(contact.email)}" style="color:#0F233C;text-decoration:none;">${escapeHtml(contact.email)}</a><br />
                  Phone: ${escapeHtml(contact.phone)}<br />
                  Office: ${escapeHtml(contact.office)}<br />
                  Website: <a href="${escapeHtml(contact.website)}" style="color:#0F233C;text-decoration:none;">${escapeHtml(contact.website)}</a>
                </div>
              </td>
            </tr>
            <tr>
              <td style="background-color:#0F233C;padding:14px 28px;font-size:11px;color:#D1D9E6;text-align:center;">
                Building Safer Industries. Enabling Smarter Operations. Delivering Sustainable Solutions.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    'ABRACORE GLOBAL PRIVATE LIMITED',
    'Safety Training, Safety Culture & HSE Assurance',
    '',
    `Dear ${lead.full_name},`,
    '',
    'Thank you for contacting ABRACORE GLOBAL PRIVATE LIMITED. Your enquiry has been received by our technical coordination team.',
    '',
    `Reference Code: ${lead.reference_code}`,
    `Business Vertical: ${lead.business_vertical}`,
    `Organisation: ${lead.company_name || 'Not specified'}`,
    '',
    'Summary of Your Enquiry:',
    lead.message,
    '',
    'Expected Response Timeline: Within 1 business day.',
    `Please quote ${lead.reference_code} in any follow-up correspondence.`,
    '',
    'Warm regards,',
    'Sh. Ranjan Srivastava',
    'Founder & Managing Director — ABRACORE GLOBAL PRIVATE LIMITED',
    `Email: ${contact.email}`,
    `Phone: ${contact.phone}`,
    `Office: ${contact.office}`,
    `Website: ${contact.website}`,
  ].join('\n');

  return { subject, html, text };
}

export function buildAdminAlertEmail(lead: LeadRecord): {
  subject: string;
  html: string;
  text: string;
} {
  const siteUrl = getSiteUrl();
  const adminLeadUrl = `${siteUrl}/admin?lead=${encodeURIComponent(lead.id)}`;

  const safeName = escapeHtml(lead.full_name);
  const safeEmail = escapeHtml(lead.email);
  const safePhone = escapeHtml(lead.phone || 'Not provided');
  const safeCompany = escapeHtml(lead.company_name || 'Not provided');
  const safeVertical = escapeHtml(lead.business_vertical);
  const safeIndustry = escapeHtml(lead.industry || 'Not specified');
  const safeSource = escapeHtml(lead.source_page || '/contact');
  const safeRef = escapeHtml(lead.reference_code);
  const safeMessage = escapeHtml(lead.message).replace(/\n/g, '<br />');

  const subject = `[New Lead ${lead.reference_code}] ${lead.business_vertical} — ${lead.company_name || lead.full_name}`;

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#FAF8F5;font-family:'IBM Plex Sans',Arial,sans-serif;color:#181A1F;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF8F5;padding:28px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="620" cellspacing="0" cellpadding="0" style="max-width:620px;width:100%;background-color:#FFFFFF;border:1px solid #E5E2DC;border-radius:4px;overflow:hidden;">
            <tr>
              <td style="background-color:#0F233C;padding:20px 26px;border-bottom:3px solid #C89D3C;">
                <span style="display:inline-block;background-color:#C89D3C;color:#0F233C;font-size:11px;font-weight:700;padding:3px 8px;border-radius:2px;text-transform:uppercase;letter-spacing:0.06em;">${safeVertical}</span>
                <div style="margin-top:8px;font-size:18px;font-weight:700;color:#FAF8F5;">New Corporate Lead Received — ${safeRef}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 26px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="font-size:13px;border-collapse:collapse;">
                  <tr>
                    <td style="width:150px;color:#3A3F4B;font-weight:600;border-bottom:1px solid #E5E2DC;">Contact Name</td>
                    <td style="color:#181A1F;border-bottom:1px solid #E5E2DC;">${safeName}</td>
                  </tr>
                  <tr>
                    <td style="color:#3A3F4B;font-weight:600;border-bottom:1px solid #E5E2DC;">Organisation</td>
                    <td style="color:#181A1F;border-bottom:1px solid #E5E2DC;">${safeCompany}</td>
                  </tr>
                  <tr>
                    <td style="color:#3A3F4B;font-weight:600;border-bottom:1px solid #E5E2DC;">Corporate Email</td>
                    <td style="border-bottom:1px solid #E5E2DC;"><a href="mailto:${safeEmail}" style="color:#0F233C;font-weight:600;">${safeEmail}</a></td>
                  </tr>
                  <tr>
                    <td style="color:#3A3F4B;font-weight:600;border-bottom:1px solid #E5E2DC;">Phone</td>
                    <td style="border-bottom:1px solid #E5E2DC;">${
                      lead.phone
                        ? `<a href="tel:${escapeHtml(lead.phone)}" style="color:#0F233C;font-weight:600;">${safePhone}</a>`
                        : safePhone
                    }</td>
                  </tr>
                  <tr>
                    <td style="color:#3A3F4B;font-weight:600;border-bottom:1px solid #E5E2DC;">Vertical / Sector</td>
                    <td style="color:#181A1F;border-bottom:1px solid #E5E2DC;">${safeVertical} (${safeIndustry})</td>
                  </tr>
                  <tr>
                    <td style="color:#3A3F4B;font-weight:600;border-bottom:1px solid #E5E2DC;">Source Page</td>
                    <td style="color:#3A3F4B;border-bottom:1px solid #E5E2DC;">${safeSource}</td>
                  </tr>
                </table>

                <div style="margin-top:18px;">
                  <div style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:#0F233C;margin-bottom:6px;">Enquiry Details</div>
                  <div style="font-size:13px;line-height:1.6;color:#181A1F;background-color:#FAF8F5;border:1px solid #E5E2DC;padding:14px;">${safeMessage}</div>
                </div>

                <div style="margin-top:22px;">
                  <a href="${escapeHtml(adminLeadUrl)}" style="display:inline-block;background-color:#C89D3C;color:#0F233C;font-size:13px;font-weight:700;padding:11px 20px;border-radius:3px;text-decoration:none;">Open Lead in Admin Dashboard &rarr;</a>
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    `NEW CORPORATE LEAD: ${lead.reference_code}`,
    `Business Vertical: ${lead.business_vertical}`,
    `Contact Name: ${lead.full_name}`,
    `Organisation: ${lead.company_name || 'Not provided'}`,
    `Email: ${lead.email}`,
    `Phone: ${lead.phone || 'Not provided'}`,
    `Industry: ${lead.industry || 'Not specified'}`,
    `Source Page: ${lead.source_page}`,
    '',
    'Message:',
    lead.message,
    '',
    `Open in Admin Dashboard: ${adminLeadUrl}`,
  ].join('\n');

  return { subject, html, text };
}

export function buildBroadcastEmail(params: {
  subject: string;
  body: string;
  recipientName?: string;
}): { subject: string; html: string; text: string } {
  const contact = getContactDirectory();
  const cleanName = params.recipientName?.trim();
  const rawBody = params.body.trim();
  const personalizedBody = cleanName
    ? rawBody.replace(/\{\{\s*name\s*\}\}/gi, cleanName)
    : rawBody.replace(/\{\{\s*name\s*\}\}/gi, 'Sir/Madam');

  const alreadyHasGreeting = /^(dear|hi|hello|greetings)\b/i.test(personalizedBody);
  const greetingLine = cleanName ? `Dear ${cleanName},` : 'Dear Sir/Madam,';
  const finalBody = alreadyHasGreeting
    ? personalizedBody
    : `${greetingLine}\n\n${personalizedBody}`;

  const safeBodyHtml = escapeHtml(finalBody).replace(/\r?\n/g, '<br />');
  const safeSubject = escapeHtml(params.subject);

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#FAF8F5;font-family:'IBM Plex Sans',Arial,sans-serif;color:#181A1F;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF8F5;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #E5E2DC;border-radius:4px;overflow:hidden;">
            <tr>
              <td style="background-color:#0F233C;padding:24px 28px;border-bottom:3px solid #C89D3C;">
                <div style="font-size:18px;font-weight:700;letter-spacing:0.04em;color:#FAF8F5;">ABRACORE GLOBAL PRIVATE LIMITED</div>
                <div style="margin-top:4px;font-size:12px;color:#D1D9E6;">Building Safer Industries. Enabling Smarter Operations. Delivering Sustainable Solutions.</div>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <div style="font-size:15px;font-weight:700;color:#0F233C;margin-bottom:16px;">${safeSubject}</div>
                <div style="font-size:14px;line-height:1.7;color:#3A3F4B;">${safeBodyHtml}</div>
                <hr style="border:none;border-top:1px solid #E5E2DC;margin:24px 0 18px 0;" />
                <div style="font-size:12px;line-height:1.65;color:#3A3F4B;">
                  Warm regards,<br />
                  <strong style="color:#0F233C;font-size:13px;">Sh. Ranjan Srivastava</strong><br />
                  <span>Founder &amp; Managing Director — <strong style="color:#0F233C;">ABRACORE GLOBAL PRIVATE LIMITED</strong></span><br />
                  ${escapeHtml(contact.office)}<br />
                  Email: ${escapeHtml(contact.email)} &nbsp;|&nbsp; Phone: ${escapeHtml(contact.phone)}<br />
                  Website: <a href="${escapeHtml(contact.website)}" style="color:#0F233C;">${escapeHtml(contact.website)}</a>
                </div>
                <div style="margin-top:14px;font-size:11px;color:#64748B;">
                  If you prefer not to receive future updates from ABRACORE GLOBAL, simply reply to ${escapeHtml(contact.email)} with &ldquo;Unsubscribe&rdquo; in the subject line.
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    params.subject,
    '',
    finalBody,
    '',
    '---',
    'Warm regards,',
    'Sh. Ranjan Srivastava',
    'Founder & Managing Director — ABRACORE GLOBAL PRIVATE LIMITED',
    contact.office,
    `Email: ${contact.email} | Phone: ${contact.phone}`,
    `Website: ${contact.website}`,
    '',
    `To opt out of future updates, reply to ${contact.email} with "Unsubscribe".`,
  ].join('\n');

  return { subject: params.subject, html, text };
}
