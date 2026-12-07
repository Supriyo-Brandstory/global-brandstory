import { notFound } from "next/navigation";
import { draftMode } from "next/headers";

const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL || "http://127.0.0.1:1337";
const STRAPI_TOKEN = process.env.STRAPI_PROD_API_TOKEN;
// const STRAPI_TOKEN = process.env.STRAPI_API_TOKEN;

async function withDraftStatus(endpoint) {
  try {
    const { isEnabled } = await draftMode();
    if (!isEnabled || /(?:\?|&)status=/.test(endpoint)) {
      return endpoint;
    }
    return `${endpoint}${endpoint.includes("?") ? "&" : "?"}status=draft`;
  } catch {
    return endpoint;
  }
}

function buildHeaders(extra = {}) {
  return {
    ...extra,
    Authorization: `Bearer ${STRAPI_TOKEN}`,
    "Content-Type": "application/json",
  };
}

/** Same request as fetchStrapi but returns the error instead of calling notFound(). */
export async function fetchStrapiSafe(endpoint, options = {}) {
  try {
    const resolvedEndpoint = await withDraftStatus(endpoint);
    const res = await fetch(`${STRAPI_URL}/api/${resolvedEndpoint}`, {
      ...options,
      headers: buildHeaders(options.headers),
      next: { revalidate: 0 },
      cache: "no-store",
    });
    const body = await res.json().catch(() => null);
    if (!res.ok) {
      return { ok: false, status: res.status, error: body?.error ?? null };
    }
    return { ok: true, status: res.status, data: body };
  } catch (error) {
    console.error("Strapi fetch failed:", error?.cause || error);
    return {
      ok: false,
      status: 0,
      error: {
        message: error?.message || "fetch failed",
        name: error?.name || "FetchError",
        details: error?.cause || null,
      },
    };
  }
}

export async function fetchStrapi(endpoint, options = {}) {
  let res;
  try {
    const resolvedEndpoint = await withDraftStatus(endpoint);
    res = await fetch(`${STRAPI_URL}/api/${resolvedEndpoint}`, {
      ...options,
      headers: buildHeaders(options.headers),
      // Enable ISR or revalidation
      next: { revalidate: 0 },
      cache: "no-store",
    });
  } catch (error) {
    console.error("Strapi fetch failed:", error?.cause || error);
    notFound();
  }

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    console.error("Strapi Error Details:", errorData?.error);
    notFound();
    // throw new Error(`Failed to fetch Strapi data: ${res.statusText}`);
  }
  return await res.json();
}
