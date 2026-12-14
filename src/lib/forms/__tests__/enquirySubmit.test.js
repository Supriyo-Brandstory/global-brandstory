import { describe, expect, it, vi } from "vitest";
import {
  shouldRedirectToThankYou,
  submitEnquiryWithMail,
} from "../enquirySubmit.js";

describe("shouldRedirectToThankYou", () => {
  it("redirects only when CRM and mail both succeed", () => {
    expect(shouldRedirectToThankYou(true, true)).toBe(true);
  });

  it("does not redirect when CRM fails and mail succeeds", () => {
    expect(shouldRedirectToThankYou(false, true)).toBe(false);
  });

  it("does not redirect when CRM succeeds and mail fails", () => {
    expect(shouldRedirectToThankYou(true, false)).toBe(false);
  });

  it("does not redirect when both fail", () => {
    expect(shouldRedirectToThankYou(false, false)).toBe(false);
  });
});

describe("submitEnquiryWithMail", () => {
  it("sends mail even when CRM fails", async () => {
    const submitCrm = vi.fn().mockRejectedValue(new Error("crm down"));
    const sendMail = vi.fn().mockResolvedValue({ messageId: "mail-1" });

    const result = await submitEnquiryWithMail({ submitCrm, sendMail });

    expect(submitCrm).toHaveBeenCalledOnce();
    expect(sendMail).toHaveBeenCalledOnce();
    expect(result.crmSuccess).toBe(false);
    expect(result.mailSuccess).toBe(true);
    expect(shouldRedirectToThankYou(result.crmSuccess, result.mailSuccess)).toBe(
      false
    );
  });

  it("sends mail even when CRM succeeds", async () => {
    const submitCrm = vi.fn().mockResolvedValue({ itemId: "123" });
    const sendMail = vi.fn().mockResolvedValue({ messageId: "mail-2" });

    const result = await submitEnquiryWithMail({ submitCrm, sendMail });

    expect(sendMail).toHaveBeenCalledOnce();
    expect(result).toMatchObject({
      crmSuccess: true,
      mailSuccess: true,
      itemId: "123",
    });
    expect(shouldRedirectToThankYou(result.crmSuccess, result.mailSuccess)).toBe(
      true
    );
  });

  it("still attempts mail when CRM throws", async () => {
    const submitCrm = vi.fn().mockImplementation(() => {
      throw new Error("crm exploded");
    });
    const sendMail = vi.fn().mockResolvedValue({ messageId: "mail-3" });

    const result = await submitEnquiryWithMail({ submitCrm, sendMail });

    expect(sendMail).toHaveBeenCalledOnce();
    expect(result.crmSuccess).toBe(false);
    expect(result.mailSuccess).toBe(true);
  });

  it("marks mail failure without blocking a successful CRM result", async () => {
    const submitCrm = vi.fn().mockResolvedValue({ itemId: "456" });
    const sendMail = vi.fn().mockRejectedValue(new Error("smtp down"));

    const result = await submitEnquiryWithMail({ submitCrm, sendMail });

    expect(result.crmSuccess).toBe(true);
    expect(result.mailSuccess).toBe(false);
    expect(result.itemId).toBe("456");
    expect(shouldRedirectToThankYou(result.crmSuccess, result.mailSuccess)).toBe(
      false
    );
  });
});
