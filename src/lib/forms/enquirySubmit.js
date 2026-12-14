export function shouldRedirectToThankYou(crmSuccess, mailSuccess) {
  return Boolean(crmSuccess) && Boolean(mailSuccess);
}

async function settle(task) {
  try {
    const value = await task();
    return { ok: true, value };
  } catch (error) {
    return { ok: false, error };
  }
}

export async function submitEnquiryWithMail({ submitCrm, sendMail }) {
  const crm = await settle(submitCrm);
  const mail = await settle(sendMail);

  return {
    crmSuccess: crm.ok,
    mailSuccess: mail.ok,
    itemId: crm.value?.itemId || null,
    crmError: crm.ok ? null : crm.error,
    mailError: mail.ok ? null : mail.error,
  };
}
