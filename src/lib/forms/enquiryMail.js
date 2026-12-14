import nodemailer from "nodemailer";

const CONTACT_INBOX = "contact@brandstoryglobal.com";
const DEFAULT_MAIL_TO = "leads@brandstory.in, bala@brandstory.in";
const DEFAULT_MAIL_CC = "sales@brandstory.in";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function sanitizeHeaderValue(value, max = 200) {
  return String(value || "")
    .replace(/[\r\n]+/g, " ")
    .trim()
    .slice(0, max);
}

export function sanitizeText(value, max = 4000) {
  return String(value || "")
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, max);
}

export function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function htmlWithBreaks(value) {
  return escapeHtml(value).replace(/\n/g, "<br>");
}

function emailShell({ preheader, title, introHtml, rows, footerHtml }) {
  const rowHtml = rows
    .map(
      ([label, value]) => `
              <tr>
                <td style="padding:12px 0;border-bottom:1px solid #ececec;color:#6b6b6b;font-size:13px;width:132px;vertical-align:top;">${escapeHtml(label)}</td>
                <td style="padding:12px 0;border-bottom:1px solid #ececec;color:#111111;font-size:14px;line-height:1.5;vertical-align:top;">${htmlWithBreaks(value)}</td>
              </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f3f3f3;font-family:Arial,Helvetica,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preheader)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f3f3;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="background:#111111;padding:22px 28px;">
                <div style="color:#ffffff;font-size:20px;font-weight:700;letter-spacing:0.4px;">BRANDSTORY</div>
                <div style="height:3px;width:48px;background:#e75921;margin-top:10px;"></div>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#111111;">${escapeHtml(title)}</h1>
                <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#444444;">${introHtml}</p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rowHtml}
                </table>
              </td>
            </tr>
            <tr>
              <td style="background:#111111;padding:16px 28px;color:#c8c8c8;font-size:12px;line-height:1.5;">${footerHtml}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function isValidEnquiryEmail(value) {
  const email = String(value || "").trim();
  if (!email || /[\r\n]/.test(email)) return false;
  return EMAIL_RE.test(email);
}

function asBool(value) {
  return Boolean(value);
}

export function parseEnquiryPayload(body = {}) {
  const name = sanitizeHeaderValue(body.name, 240);
  const mail = sanitizeHeaderValue(body.mail, 200);
  const mobile = sanitizeHeaderValue(body.mobile, 50);
  const brandName = sanitizeHeaderValue(body.brandName, 200);
  const budgetRange = sanitizeHeaderValue(body.budgetRange, 80);
  const services = sanitizeText(body.services, 2000);

  if (!name || !mail || !mobile || !brandName || !budgetRange || !services) {
    return { ok: false, error: "Missing required enquiry fields." };
  }

  if (!isValidEnquiryEmail(mail)) {
    return { ok: false, error: "Invalid email." };
  }

  return {
    ok: true,
    data: {
      name,
      mail,
      mobile,
      brandName,
      budgetRange,
      services,
      submissionId: sanitizeHeaderValue(body.submissionId, 80),
      formId: sanitizeHeaderValue(body.formId, 80) || "contact_us",
      pageUrl: sanitizeHeaderValue(body.pageUrl, 300),
      noticeVersion: sanitizeHeaderValue(body.noticeVersion, 40),
      emailMarketingConsent: asBool(body.emailMarketingConsent),
      phoneWhatsappConsent: asBool(body.phoneWhatsappConsent),
      consentTimestamp: sanitizeHeaderValue(body.consentTimestamp, 40),
      utmSource: sanitizeHeaderValue(body.utmSource, 120),
      utmMedium: sanitizeHeaderValue(body.utmMedium, 120),
      utmCampaign: sanitizeHeaderValue(body.utmCampaign, 120),
    },
  };
}

export function buildEnquiryEmail(enquiry) {
  const company = sanitizeHeaderValue(enquiry.name, 240);
  const person = sanitizeHeaderValue(enquiry.brandName, 200);
  const replyTo = sanitizeHeaderValue(enquiry.mail, 200);
  const mobile = sanitizeHeaderValue(enquiry.mobile, 50);
  const budgetRange = sanitizeHeaderValue(enquiry.budgetRange, 80);
  const services = sanitizeText(enquiry.services, 2000);

  const text = [
    "New website enquiry",
    "",
    `Name: ${person}`,
    `Company / brand: ${company}`,
    `Email: ${replyTo}`,
    `Phone: ${mobile}`,
    `Budget: ${budgetRange}`,
    `Services: ${services}`,
    "",
    "--- Consent / attribution ---",
    `submission_id: ${enquiry.submissionId || "n/a"}`,
    `form_id: ${enquiry.formId || "contact_us"}`,
    `page_url: ${enquiry.pageUrl || ""}`,
    `notice_version: ${enquiry.noticeVersion || ""}`,
    `email_marketing_consent: ${Boolean(enquiry.emailMarketingConsent)}`,
    `phone_whatsapp_consent: ${Boolean(enquiry.phoneWhatsappConsent)}`,
    `consent_timestamp: ${enquiry.consentTimestamp || ""}`,
    `utm_source: ${enquiry.utmSource || ""}`,
    `utm_medium: ${enquiry.utmMedium || ""}`,
    `utm_campaign: ${enquiry.utmCampaign || ""}`,
  ].join("\n");

  const html = emailShell({
    preheader: `New enquiry from ${person || company || "website"}`,
    title: "New website enquiry",
    introHtml:
      "A new lead just came in from the BrandStory website. Reply to this email to reach the sender.",
    rows: [
      ["Name", person],
      ["Company", company],
      ["Email", replyTo],
      ["Phone", mobile],
      ["Budget", budgetRange],
      ["Services", services],
      ["Page", enquiry.pageUrl || ""],
      ["Submission ID", enquiry.submissionId || "n/a"],
      ["Email consent", String(Boolean(enquiry.emailMarketingConsent))],
      ["Phone / WhatsApp", String(Boolean(enquiry.phoneWhatsappConsent))],
      ["UTM source", enquiry.utmSource || ""],
      ["UTM medium", enquiry.utmMedium || ""],
      ["UTM campaign", enquiry.utmCampaign || ""],
    ],
    footerHtml:
      "Internal lead notification from brandstoryglobal.com. Do not share this email outside the sales team.",
  });

  return {
    subject: `Website enquiry from ${company || "unknown"}`,
    replyTo,
    text,
    html,
  };
}

export function buildThankYouEmail(enquiry) {
  const person = sanitizeHeaderValue(enquiry.brandName, 200) || "there";
  const company = sanitizeHeaderValue(enquiry.name, 240);
  const services = sanitizeText(enquiry.services, 2000);

  const text = [
    `Hi ${person},`,
    "",
    "Thank you for contacting BrandStory.",
    "We received your enquiry and our team will get back to you shortly.",
    "",
    `Company / brand: ${company}`,
    `Services: ${services}`,
    "",
    "If you need us sooner, reply to this email or write to contact@brandstoryglobal.com.",
  ].join("\n");

  const html = emailShell({
    preheader: "Thanks for contacting BrandStory. We will get back to you shortly.",
    title: "Thank you",
    introHtml: `Hi ${escapeHtml(person)}, thank you for contacting BrandStory. We received your enquiry and our team will get back to you shortly.`,
    rows: [
      ["Company", company],
      ["Services", services],
    ],
    footerHtml:
      'Need us sooner? Reply to this email or write to <a href="mailto:contact@brandstoryglobal.com" style="color:#ffffff;text-decoration:underline;">contact@brandstoryglobal.com</a>.',
  });

  return {
    subject: "Thank you for contacting BrandStory",
    replyTo: CONTACT_INBOX,
    text,
    html,
  };
}

function readSmtpConfig() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secure =
    process.env.SMTP_SECURE == null
      ? port === 465
      : String(process.env.SMTP_SECURE).toLowerCase() === "true";
  const user = process.env.SMTP_USER || CONTACT_INBOX;
  const pass = process.env.SMTP_PASS || "";
  const from = process.env.MAIL_FROM || CONTACT_INBOX;
  const to = sanitizeHeaderValue(process.env.MAIL_TO || DEFAULT_MAIL_TO, 500);
  const cc = sanitizeHeaderValue(process.env.MAIL_CC || DEFAULT_MAIL_CC, 500);

  return { host, port, secure, user, pass, from, to, cc };
}

let transporter;

function getTransporter(config) {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: {
        user: config.user,
        pass: config.pass,
      },
      disableFileAccess: true,
      disableUrlAccess: true,
    });
  }
  return transporter;
}

async function deliverMail(config, payload, rejectMessage) {
  const info = await getTransporter(config).sendMail(payload);
  if (Array.isArray(info.rejected) && info.rejected.length > 0) {
    throw new Error(rejectMessage);
  }
  return info;
}

export async function sendEnquiryEmail(enquiry) {
  const config = readSmtpConfig();
  if (!config.pass) {
    throw new Error("SMTP password is not configured.");
  }

  const lead = buildEnquiryEmail(enquiry);
  const thanks = buildThankYouEmail(enquiry);

  const [leadResult, thankYouResult] = await Promise.allSettled([
    deliverMail(
      config,
      {
        from: config.from,
        to: config.to,
        ...(config.cc ? { cc: config.cc } : {}),
        replyTo: lead.replyTo,
        subject: lead.subject,
        text: lead.text,
        html: lead.html,
      },
      "SMTP rejected the enquiry email."
    ),
    deliverMail(
      config,
      {
        from: config.from,
        to: sanitizeHeaderValue(enquiry.mail, 200),
        replyTo: thanks.replyTo,
        subject: thanks.subject,
        text: thanks.text,
        html: thanks.html,
      },
      "SMTP rejected the thank-you email."
    ),
  ]);

  if (leadResult.status === "rejected") {
    throw leadResult.reason;
  }
  if (thankYouResult.status === "rejected") {
    throw thankYouResult.reason;
  }

  return {
    messageId: leadResult.value.messageId || null,
    thankYouMessageId: thankYouResult.value.messageId || null,
  };
}
