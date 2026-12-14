import { NextResponse } from "next/server";
import { LEGAL_CONFIG } from "@/config/legal";
import { parseEnquiryPayload, sendEnquiryEmail } from "@/lib/forms/enquiryMail";
import { appendEnquiryToSheet } from "@/lib/forms/enquirySheet";
import {
  shouldRedirectToThankYou,
  submitEnquiryWithMail,
} from "@/lib/forms/enquirySubmit";

async function submitEnquiryToMonday(enquiry) {
  const apiToken = process.env.MONDAY_API_TOKEN;
  if (!apiToken) {
    throw new Error("CRM configuration missing.");
  }

  const currentDate = new Date().toISOString().split("T")[0];
  const consentMeta = [
    `submission_id: ${enquiry.submissionId || "n/a"}`,
    `form_id: ${enquiry.formId || "contact_us"}`,
    `page_url: ${enquiry.pageUrl || ""}`,
    `notice_version: ${enquiry.noticeVersion || LEGAL_CONFIG.ENQUIRY_NOTICE_VERSION}`,
    `email_marketing_consent: ${Boolean(enquiry.emailMarketingConsent)}`,
    `phone_whatsapp_consent: ${Boolean(enquiry.phoneWhatsappConsent)}`,
    `consent_timestamp: ${enquiry.consentTimestamp || new Date().toISOString()}`,
    `utm_source: ${enquiry.utmSource || ""}`,
    `utm_medium: ${enquiry.utmMedium || ""}`,
    `utm_campaign: ${enquiry.utmCampaign || ""}`,
  ].join("\n");

  const servicesWithConsent = `${enquiry.services || ""}\n\n--- Consent / attribution ---\n${consentMeta}`;

  const columnValues = {
    text_mm1078ev: enquiry.brandName || "",
    date_mm10dfpb: { date: currentDate },
    long_text_mm10fad3: { text: servicesWithConsent },
    email_mm10pe83: { email: enquiry.mail, text: enquiry.mail },
    phone_mm103pp8: { phone: enquiry.mobile },
    dropdown_mm10haam: { labels: [enquiry.budgetRange] },
  };

  const boardId = process.env.MONDAY_BOARD_ID || "5026902925";
  const groupId = process.env.MONDAY_GROUP_ID || "group_mm10gy3r";

  // Pass column_values as a GraphQL JSON variable so newlines in consent
  // metadata stay valid JSON (inlining into a string literal breaks parsing).
  const query = `
      mutation ($boardId: ID!, $groupId: String!, $itemName: String!, $columnValues: JSON!) {
        create_item(
          board_id: $boardId,
          group_id: $groupId,
          item_name: $itemName,
          column_values: $columnValues
        ) {
          id
        }
      }
    `;

  const response = await fetch("https://api.monday.com/v2", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: apiToken,
    },
    body: JSON.stringify({
      query,
      variables: {
        boardId: String(boardId),
        groupId: String(groupId),
        itemName: String(enquiry.name).slice(0, 240),
        columnValues: JSON.stringify(columnValues),
      },
    }),
  });

  const result = await response.json();

  if (!response.ok || result.errors) {
    throw new Error("CRM submission failed.");
  }

  return {
    itemId: result.data?.create_item?.id || null,
  };
}

export async function POST(req) {
  try {
    const body = await req.json();
    const parsed = parseEnquiryPayload(body);

    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const enquiry = parsed.data;
    const result = await submitEnquiryWithMail({
      submitCrm: () => submitEnquiryToMonday(enquiry),
      sendMail: () => sendEnquiryEmail(enquiry),
    });

    let sheetSuccess = false;
    try {
      await appendEnquiryToSheet({
        ...enquiry,
        itemId: result.itemId,
      });
      sheetSuccess = true;
    } catch (error) {
      console.error("Enquiry sheet failed:", error?.message || "unknown");
    }

    if (!result.crmSuccess) {
      console.error("Enquiry CRM failed:", result.crmError?.message || "unknown");
    }
    if (!result.mailSuccess) {
      console.error("Enquiry mail failed:", result.mailError?.message || "unknown");
    }

    const success = shouldRedirectToThankYou(
      result.crmSuccess,
      result.mailSuccess
    );

    return NextResponse.json(
      {
        success,
        crmSuccess: result.crmSuccess,
        mailSuccess: result.mailSuccess,
        sheetSuccess,
        itemId: result.itemId,
        submissionId: enquiry.submissionId || null,
        error: success
          ? undefined
          : result.mailSuccess
            ? "Lead captured by email. CRM submission failed."
            : "Unable to submit enquiry.",
      },
      { status: success ? 200 : 502 }
    );
  } catch (error) {
    console.error("Enquiry submit error:", error);
    return NextResponse.json(
      {
        error: "Unexpected server error.",
        crmSuccess: false,
        mailSuccess: false,
        sheetSuccess: false,
      },
      { status: 500 }
    );
  }
}
