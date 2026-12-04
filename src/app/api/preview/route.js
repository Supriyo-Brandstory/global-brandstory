import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

function getSafeRedirectPath(url) {
  if (!url || typeof url !== "string") {
    return "/";
  }

  // Only allow same-site relative paths to avoid open redirects.
  if (!url.startsWith("/") || url.startsWith("//")) {
    return "/";
  }

  return url;
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const secret = searchParams.get("secret");
  const url = searchParams.get("url");
  const status = searchParams.get("status");

  if (secret !== process.env.PREVIEW_SECRET) {
    return new Response("Invalid token", { status: 401 });
  }

  const draft = await draftMode();

  if (status === "published") {
    draft.disable();
  } else {
    draft.enable();
  }

  redirect(getSafeRedirectPath(url));
}
