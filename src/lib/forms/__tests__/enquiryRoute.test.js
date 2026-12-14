import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/forms/enquiryMail", async () => {
  const actual = await vi.importActual("@/lib/forms/enquiryMail");
  return {
    ...actual,
    sendEnquiryEmail: vi.fn(),
  };
});

vi.mock("@/lib/forms/enquirySheet", () => ({
  appendEnquiryToSheet: vi.fn(),
}));

const { sendEnquiryEmail } = await import("@/lib/forms/enquiryMail");
const { appendEnquiryToSheet } = await import("@/lib/forms/enquirySheet");
const { POST } = await import("@/app/monday-common/route.js");

const payload = {
  name: "Acme",
  mail: "alex@example.com",
  mobile: "5551112222",
  brandName: "Alex",
  budgetRange: "USD 1000 - 2500",
  services: "SEO",
  submissionId: "sub-test",
  formId: "contact_us",
};

function jsonRequest(body) {
  return new Request("http://localhost/monday-common", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /monday-common", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    sendEnquiryEmail.mockReset();
    appendEnquiryToSheet.mockReset();
    appendEnquiryToSheet.mockResolvedValue({ updatedRange: "A2:P2" });
    process.env.MONDAY_API_TOKEN = "test-token";
    global.fetch = vi.fn();
  });

  it("returns 200 only when CRM and mail both succeed", async () => {
    sendEnquiryEmail.mockResolvedValue({ messageId: "m1" });
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ data: { create_item: { id: "item-1" } } }),
    });

    const res = await POST(jsonRequest(payload));
    const body = await res.json();

    expect(sendEnquiryEmail).toHaveBeenCalledOnce();
    expect(appendEnquiryToSheet).toHaveBeenCalledOnce();
    expect(res.status).toBe(200);
    expect(body.crmSuccess).toBe(true);
    expect(body.mailSuccess).toBe(true);
    expect(body.sheetSuccess).toBe(true);
    expect(body.success).toBe(true);
  });

  it("still sends mail when CRM fails and does not mark success", async () => {
    sendEnquiryEmail.mockResolvedValue({ messageId: "m2" });
    global.fetch.mockResolvedValue({
      ok: false,
      json: async () => ({ errors: [{ message: "boom" }] }),
    });

    const res = await POST(jsonRequest(payload));
    const body = await res.json();

    expect(sendEnquiryEmail).toHaveBeenCalledOnce();
    expect(appendEnquiryToSheet).toHaveBeenCalledOnce();
    expect(res.status).toBe(502);
    expect(body.crmSuccess).toBe(false);
    expect(body.mailSuccess).toBe(true);
    expect(body.sheetSuccess).toBe(true);
    expect(body.success).toBe(false);
  });

  it("does not send mail for invalid payloads", async () => {
    const res = await POST(jsonRequest({ name: "Acme" }));
    const body = await res.json();

    expect(sendEnquiryEmail).not.toHaveBeenCalled();
    expect(appendEnquiryToSheet).not.toHaveBeenCalled();
    expect(res.status).toBe(400);
    expect(body.error).toMatch(/Missing required/);
  });

  it("still returns 200 when CRM and mail succeed even if sheet write fails", async () => {
    sendEnquiryEmail.mockResolvedValue({ messageId: "m3" });
    appendEnquiryToSheet.mockRejectedValue(new Error("sheet down"));
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ data: { create_item: { id: "item-2" } } }),
    });

    const res = await POST(jsonRequest(payload));
    const body = await res.json();

    expect(appendEnquiryToSheet).toHaveBeenCalledOnce();
    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.sheetSuccess).toBe(false);
  });
});
