import { generateKeyPairSync } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  SHEET_HEADERS,
  appendEnquiryToSheet,
  buildEnquirySheetRow,
  sanitizeSheetCell,
} from "../enquirySheet.js";

const enquiry = {
  name: "SMTP Inbox Test",
  mail: "alex@example.com",
  mobile: "5550006666",
  brandName: "Haroon Test",
  budgetRange: "USD 1000 - 2500",
  services: "SEO",
  submissionId: "sub-sheet",
  formId: "contact_us",
  pageUrl: "/contact-us",
  emailMarketingConsent: true,
  phoneWhatsappConsent: false,
  utmSource: "google",
  utmMedium: "cpc",
  utmCampaign: "brand",
  itemId: "item-1",
};

describe("sanitizeSheetCell", () => {
  it("prefixes formula-like values so Sheets stores them as text", () => {
    expect(sanitizeSheetCell("=1+1")).toBe("'=1+1");
    expect(sanitizeSheetCell("+cmd")).toBe("'+cmd");
  });
});

describe("buildEnquirySheetRow", () => {
  it("maps enquiry fields onto the lead headers", () => {
    const row = buildEnquirySheetRow(enquiry, SHEET_HEADERS);

    expect(row[SHEET_HEADERS.indexOf("Name")]).toBe("Haroon Test");
    expect(row[SHEET_HEADERS.indexOf("Email")]).toBe("alex@example.com");
    expect(row[SHEET_HEADERS.indexOf("Company")]).toBe("SMTP Inbox Test");
    expect(row[SHEET_HEADERS.indexOf("Monday Item ID")]).toBe("item-1");
    expect(row).toHaveLength(SHEET_HEADERS.length);
  });
});

describe("appendEnquiryToSheet", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env.GOOGLE_SHEETS_SPREADSHEET_ID =
      "1ZaXE671G9Jrp_-r36eeYv8BkkNunBTarVDIegZmuqMU";
    process.env.GOOGLE_SHEETS_RANGE = "A1";
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL = "sheets@example.iam.gserviceaccount.com";
    process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY = generateKeyPairSync("rsa", {
      modulusLength: 2048,
    }).privateKey.export({ type: "pkcs8", format: "pem" });
    global.fetch = vi.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("throws when Google credentials are missing", async () => {
    delete process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    delete process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;

    await expect(appendEnquiryToSheet(enquiry)).rejects.toThrow(
      "Google Sheets credentials are not configured."
    );
  });

  it("writes headers if needed and appends the lead row", async () => {
    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ access_token: "token-1" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ values: [] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ updatedRange: "A1:P1" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ updates: { updatedRange: "A2:P2" } }),
      });

    const result = await appendEnquiryToSheet(enquiry);

    expect(result.updatedRange).toBe("A2:P2");
    expect(global.fetch).toHaveBeenCalledTimes(4);
    expect(String(global.fetch.mock.calls[0][0])).toContain(
      "https://oauth2.googleapis.com/token"
    );
    expect(String(global.fetch.mock.calls[3][0])).toContain(":append");
  });

  it("appends every lead column when headers already exist and range is A1", async () => {
    global.fetch.mockImplementation(async (url, options = {}) => {
      const href = String(url);
      if (href.includes("oauth2.googleapis.com/token")) {
        return {
          ok: true,
          json: async () => ({ access_token: "token-2", expires_in: 3600 }),
        };
      }

      if (href.includes(":append")) {
        const body = JSON.parse(options.body);
        return {
          ok: true,
          json: async () => ({
            updates: { updatedRange: `A3:${body.values[0].length}` },
          }),
        };
      }

      const range = decodeURIComponent(href.split("/values/")[1] || "");
      if (range === "A1" || range.startsWith("A1?")) {
        return {
          ok: true,
          json: async () => ({ values: [["Timestamp"]] }),
        };
      }

      return {
        ok: true,
        json: async () => ({ values: [SHEET_HEADERS] }),
      };
    });

    await appendEnquiryToSheet(enquiry);

    const appendCall = global.fetch.mock.calls.find(([url]) =>
      String(url).includes(":append")
    );
    const body = JSON.parse(appendCall[1].body);

    expect(body.values[0]).toHaveLength(SHEET_HEADERS.length);
    expect(body.values[0][SHEET_HEADERS.indexOf("Email")]).toBe(
      "alex@example.com"
    );
    expect(body.values[0][SHEET_HEADERS.indexOf("Name")]).toBe("Haroon Test");
  });
});
