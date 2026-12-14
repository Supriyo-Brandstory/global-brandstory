import { beforeEach, describe, expect, it, vi } from "vitest";

const sendMail = vi.fn();

vi.mock("nodemailer", () => ({
  default: {
    createTransport: () => ({ sendMail }),
  },
}));

import {
  buildEnquiryEmail,
  buildThankYouEmail,
  isValidEnquiryEmail,
  sanitizeHeaderValue,
  sendEnquiryEmail,
} from "../enquiryMail.js";

describe("isValidEnquiryEmail", () => {
  it("accepts a normal address", () => {
    expect(isValidEnquiryEmail("lead@example.com")).toBe(true);
  });

  it("rejects header-injection attempts", () => {
    expect(isValidEnquiryEmail("lead@example.com\nBcc: attacker@evil.com")).toBe(
      false
    );
  });
});

describe("sanitizeHeaderValue", () => {
  it("strips CR/LF so values cannot split SMTP headers", () => {
    expect(sanitizeHeaderValue("Acme\r\nBcc: x@y.z")).toBe("Acme Bcc: x@y.z");
  });
});

describe("buildEnquiryEmail", () => {
  const payload = {
    name: "Alex Co",
    mail: "alex@example.com",
    mobile: "555",
    brandName: "Alex",
    budgetRange: "USD 1000 - 2500",
    services: "SEO",
    submissionId: "sub-1",
    formId: "contact_us",
    pageUrl: "/contact-us",
    noticeVersion: "1",
    emailMarketingConsent: true,
    phoneWhatsappConsent: false,
    consentTimestamp: "2026-12-14T00:00:00.000Z",
    utmSource: "google",
    utmMedium: "cpc",
    utmCampaign: "brand",
  };

  it("builds a lead message with HTML and plain-text bodies", () => {
    const mail = buildEnquiryEmail(payload);

    expect(mail.subject).toContain("Alex Co");
    expect(mail.replyTo).toBe("alex@example.com");
    expect(mail.text).toContain("Name: Alex");
    expect(mail.text).toContain("Email: alex@example.com");
    expect(mail.text).toContain("submission_id: sub-1");
    expect(mail.html).toContain("New website enquiry");
    expect(mail.html).toContain("Alex Co");
    expect(mail.html).toContain("alex@example.com");
    expect(mail.html).toContain("#e75921");
  });

  it("escapes HTML in lead fields", () => {
    const mail = buildEnquiryEmail({
      ...payload,
      name: `<script>alert(1)</script>`,
      services: `SEO <img src=x onerror=alert(1)>`,
    });

    expect(mail.html).not.toContain("<script>");
    expect(mail.html).not.toContain("<img");
    expect(mail.html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });
});

describe("buildThankYouEmail", () => {
  it("builds a thank-you message for the submitter", () => {
    const mail = buildThankYouEmail({
      name: "Alex Co",
      mail: "alex@example.com",
      brandName: "Alex",
      services: "SEO",
    });

    expect(mail.subject).toMatch(/thank you/i);
    expect(mail.replyTo).toBe("contact@brandstoryglobal.com");
    expect(mail.text).toContain("Alex");
    expect(mail.html).toContain("Thank you");
    expect(mail.html).toContain("Alex");
    expect(mail.html).toContain("#e75921");
  });

  it("escapes HTML in the thank-you greeting", () => {
    const mail = buildThankYouEmail({
      name: "Alex Co",
      mail: "alex@example.com",
      brandName: `<b>Alex</b>`,
      services: "SEO",
    });

    expect(mail.html).not.toContain("<b>Alex</b>");
    expect(mail.html).toContain("&lt;b&gt;Alex&lt;/b&gt;");
  });
});

const enquiry = {
  name: "Alex Co",
  mail: "alex@example.com",
  mobile: "555",
  brandName: "Alex",
  budgetRange: "USD 1000 - 2500",
  services: "SEO",
};

describe("sendEnquiryEmail recipients", () => {
  beforeEach(() => {
    sendMail.mockReset();
    sendMail.mockResolvedValue({ messageId: "m1", rejected: [] });
    process.env.SMTP_PASS = "test-pass";
    process.env.MAIL_FROM = "contact@brandstoryglobal.com";
  });

  it("sends to lead inboxes and CCs sales", async () => {
    process.env.MAIL_TO = "leads@brandstory.in, bala@brandstory.in";
    process.env.MAIL_CC = "sales@brandstory.in";

    await sendEnquiryEmail(enquiry);

    expect(sendMail).toHaveBeenCalledTimes(2);
    expect(sendMail).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        from: "contact@brandstoryglobal.com",
        to: "leads@brandstory.in, bala@brandstory.in",
        cc: "sales@brandstory.in",
        replyTo: "alex@example.com",
        html: expect.stringContaining("New website enquiry"),
      })
    );
    expect(sendMail).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        from: "contact@brandstoryglobal.com",
        to: "alex@example.com",
        replyTo: "contact@brandstoryglobal.com",
        html: expect.stringContaining("Thank you"),
      })
    );
    expect(sendMail.mock.calls[1][0].cc).toBeUndefined();
  });

  it("defaults to lead inboxes and sales CC when env is unset", async () => {
    delete process.env.MAIL_TO;
    delete process.env.MAIL_CC;

    await sendEnquiryEmail(enquiry);

    expect(sendMail).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        to: "leads@brandstory.in, bala@brandstory.in",
        cc: "sales@brandstory.in",
      })
    );
  });

  it("fails if the submitter thank-you mail is rejected", async () => {
    sendMail
      .mockResolvedValueOnce({ messageId: "lead", rejected: [] })
      .mockResolvedValueOnce({
        messageId: "thanks",
        rejected: ["alex@example.com"],
      });

    await expect(sendEnquiryEmail(enquiry)).rejects.toThrow(
      "SMTP rejected the thank-you email."
    );
  });
});
