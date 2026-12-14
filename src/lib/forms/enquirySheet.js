import { createSign } from "node:crypto";

const DEFAULT_SPREADSHEET_ID = "1ZaXE671G9Jrp_-r36eeYv8BkkNunBTarVDIegZmuqMU";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";

export const SHEET_HEADERS = [
  "Timestamp",
  "Submission ID",
  "Name",
  "Email",
  "Phone",
  "Company",
  "Budget",
  "Services",
  "Page URL",
  "Form ID",
  "Email consent",
  "Phone / WhatsApp consent",
  "UTM source",
  "UTM medium",
  "UTM campaign",
  "Monday Item ID",
];

export function sanitizeSheetCell(value) {
  const text = String(value ?? "").replace(/\u0000/g, "");
  if (/^[=+\-@]/.test(text)) return `'${text}`;
  return text;
}

function fieldMap(enquiry) {
  return {
    Timestamp: new Date().toISOString(),
    "Submission ID": enquiry.submissionId || "",
    Name: enquiry.brandName || "",
    Email: enquiry.mail || "",
    Phone: enquiry.mobile || "",
    Company: enquiry.name || "",
    Budget: enquiry.budgetRange || "",
    Services: enquiry.services || "",
    "Page URL": enquiry.pageUrl || "",
    "Form ID": enquiry.formId || "contact_us",
    "Email consent": String(Boolean(enquiry.emailMarketingConsent)),
    "Phone / WhatsApp consent": String(Boolean(enquiry.phoneWhatsappConsent)),
    "UTM source": enquiry.utmSource || "",
    "UTM medium": enquiry.utmMedium || "",
    "UTM campaign": enquiry.utmCampaign || "",
    "Monday Item ID": enquiry.itemId || "",
  };
}

export function buildEnquirySheetRow(enquiry, headers = SHEET_HEADERS) {
  const values = fieldMap(enquiry);
  return headers.map((header) => sanitizeSheetCell(values[header] ?? ""));
}

function readSheetConfig() {
  const spreadsheetId =
    process.env.GOOGLE_SHEETS_SPREADSHEET_ID || DEFAULT_SPREADSHEET_ID;
  const range = process.env.GOOGLE_SHEETS_RANGE || "A1";
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || "";
  const privateKey = String(
    process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY || ""
  ).replace(/\\n/g, "\n");

  return { spreadsheetId, range, email, privateKey };
}

function base64url(value) {
  return Buffer.from(value).toString("base64url");
}

function createServiceAccountJwt({ email, privateKey }) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64url(
    JSON.stringify({
      iss: email,
      scope: SHEETS_SCOPE,
      aud: TOKEN_URL,
      iat: now,
      exp: now + 3600,
    })
  );
  const unsigned = `${header}.${claim}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  const signature = signer.sign(privateKey, "base64url");
  return `${unsigned}.${signature}`;
}

let cachedToken = { value: "", expiresAt: 0 };

async function getAccessToken(config) {
  if (cachedToken.value && Date.now() < cachedToken.expiresAt) {
    return cachedToken.value;
  }

  const assertion = createServiceAccountJwt(config);
  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion,
  });

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const result = await response.json().catch(() => ({}));

  if (!response.ok || !result.access_token) {
    throw new Error("Google Sheets auth failed.");
  }

  const expiresIn = Number(result.expires_in || 3600);
  cachedToken = {
    value: result.access_token,
    expiresAt: Date.now() + Math.max(expiresIn - 60, 30) * 1000,
  };
  return cachedToken.value;
}

async function sheetsRequest(token, url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error("Google Sheets request failed.");
  }
  return result;
}

function valuesUrl(spreadsheetId, range, suffix = "") {
  return `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId
  )}/values/${encodeURIComponent(range)}${suffix}`;
}

function headerLookupRange(range) {
  const value = String(range || "A1");
  const sheetPrefix = value.includes("!")
    ? value.slice(0, value.indexOf("!") + 1)
    : "";
  return `${sheetPrefix}1:1`;
}

function resolveSheetHeaders(headerRow) {
  const headers = headerRow.filter(Boolean);
  if (!headers.length) return SHEET_HEADERS;
  if (
    headers.length < SHEET_HEADERS.length &&
    headers[0] === SHEET_HEADERS[0]
  ) {
    return SHEET_HEADERS;
  }
  return headerRow;
}

export async function appendEnquiryToSheet(enquiry) {
  const config = readSheetConfig();
  if (!config.email || !config.privateKey) {
    throw new Error("Google Sheets credentials are not configured.");
  }

  const token = await getAccessToken(config);
  const headerRange = config.range;
  const existing = await sheetsRequest(
    token,
    valuesUrl(config.spreadsheetId, headerLookupRange(headerRange))
  );
  const headerRow = Array.isArray(existing.values?.[0])
    ? existing.values[0].map((cell) => String(cell || "").trim())
    : [];
  const headers = resolveSheetHeaders(headerRow);

  if (!headerRow.some(Boolean)) {
    await sheetsRequest(
      token,
      `${valuesUrl(config.spreadsheetId, headerRange)}?valueInputOption=RAW`,
      {
        method: "PUT",
        body: JSON.stringify({
          range: headerRange,
          majorDimension: "ROWS",
          values: [SHEET_HEADERS],
        }),
      }
    );
  }

  const appended = await sheetsRequest(
    token,
    `${valuesUrl(
      config.spreadsheetId,
      headerRange
    )}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: "POST",
      body: JSON.stringify({
        range: headerRange,
        majorDimension: "ROWS",
        values: [buildEnquirySheetRow(enquiry, headers)],
      }),
    }
  );

  return {
    updatedRange: appended.updates?.updatedRange || null,
  };
}
