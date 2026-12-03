"use strict";

const { randomUUID, createHash } = require("crypto");

const CONTACT_RECIPIENT = process.env.MIRAH_CONTACT_EMAIL || "info@mirahdigital.com";
const ALLOWED_NEEDS = new Set([
  "New website",
  "Improve an existing website",
  "Local SEO",
  "AI / workflow solution",
  "Brand & Digital Identity",
  "Print, Vinyl & 3D Production",
  "Website care and support",
  "Not sure yet"
]);
const recentSubmissions = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_SUBMISSIONS = 4;

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "DENY");
  res.end(JSON.stringify(payload));
}

function clean(value, maxLength) {
  return String(value == null ? "" : value)
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, function (char) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char];
  });
}

function trustedHost(host) {
  return host === "mirahdigital.com" ||
    host === "www.mirahdigital.com" ||
    host === "mirah-digital.netlify.app" ||
    /^(?:deploy-preview-\d+|[a-z0-9-]+)--mirah-digital\.netlify\.app$/i.test(host) ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    (/^mirah-digital(?:-[a-z0-9-]+)?\.vercel\.app$/i).test(host);
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { ok: false, error: "Method not allowed." });
  }

  const requestHost = clean(req.headers.host || "", 255).toLowerCase();
  let host = "";
  try {
    host = new URL("http://" + requestHost).hostname.toLowerCase();
  } catch (_) {}
  if (!trustedHost(host)) {
    return sendJson(res, 403, { ok: false, error: "Request origin is not allowed." });
  }

  const origin = req.headers.origin;
  if (origin) {
    try {
      const originUrl = new URL(origin);
      if (!originUrl.host || originUrl.host.toLowerCase() !== requestHost) {
        return sendJson(res, 403, { ok: false, error: "Request origin is not allowed." });
      }
    } catch (_) {
      return sendJson(res, 403, { ok: false, error: "Request origin is not allowed." });
    }
  }

  const contentLength = Number(req.headers["content-length"] || 0);
  if (contentLength > 12000) {
    return sendJson(res, 413, { ok: false, error: "The submitted form is too large." });
  }

  const contentType = String(req.headers["content-type"] || "").toLowerCase();
  if (!contentType.includes("application/json")) {
    return sendJson(res, 415, { ok: false, error: "Please submit the form using the website." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (_) {
      return sendJson(res, 400, { ok: false, error: "The submitted form could not be read." });
    }
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return sendJson(res, 400, { ok: false, error: "The submitted form could not be read." });
  }

  // Quietly accept bot submissions without sending or revealing the honeypot.
  if (clean(body.website, 200)) {
    return sendJson(res, 200, { ok: true });
  }

  const name = clean(body.name, 100);
  const email = clean(body.email, 254).toLowerCase();
  const business = clean(body.business, 120);
  const need = clean(body.need, 80);
  const details = clean(body.details, 2000);

  if (!name || !business || !email || !need) {
    return sendJson(res, 400, { ok: false, error: "Please complete all required fields." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return sendJson(res, 400, { ok: false, error: "Please enter a valid email address." });
  }
  if (!ALLOWED_NEEDS.has(need)) {
    return sendJson(res, 400, { ok: false, error: "Please select one of the listed project types." });
  }

  const forwardedFor = String(req.headers["x-forwarded-for"] || "");
  const ip = clean(forwardedFor.split(",")[0] || req.socket?.remoteAddress || "unknown", 80);
  // Netlify's per-IP function limit is the shared production control; this
  // hashed in-memory check is an additional best-effort guard for local runs.
  const ipKey = createHash("sha256").update(ip).digest("hex");
  const now = Date.now();
  for (const [key, timestamps] of recentSubmissions) {
    const active = timestamps.filter((time) => now - time < WINDOW_MS);
    if (active.length) recentSubmissions.set(key, active);
    else recentSubmissions.delete(key);
  }
  const recent = recentSubmissions.get(ipKey) || [];
  if (recent.length >= MAX_SUBMISSIONS) {
    return sendJson(res, 429, { ok: false, error: "Too many enquiries were submitted. Please try again later." });
  }
  recent.push(now);
  recentSubmissions.set(ipKey, recent);

  const apiKey = String(process.env.RESEND_API_KEY || "").trim();
  const from = String(process.env.MIRAH_FROM_EMAIL || "").trim();
  if (!apiKey || !from) {
    return sendJson(res, 503, {
      ok: false,
      error: "Email delivery is not configured yet. Please contact MIRAH directly."
    });
  }

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeBusiness = escapeHtml(business);
  const safeNeed = escapeHtml(need);
  const safeDetails = escapeHtml(details || "Not provided").replace(/\n/g, "<br>");

  const textBody = [
    "New website enquiry for MIRAH Digital",
    "",
    "Name: " + name,
    "Email: " + email,
    "Business: " + business,
    "Project type: " + need,
    "",
    "Project details:",
    details || "Not provided"
  ].join("\n");

  const htmlBody = [
    '<div style="font-family:Arial,sans-serif;line-height:1.6;color:#182033;max-width:640px">',
    '<h2 style="margin:0 0 18px">New MIRAH Digital enquiry</h2>',
    '<p><strong>Name:</strong> ' + safeName + '</p>',
    '<p><strong>Email:</strong> ' + safeEmail + '</p>',
    '<p><strong>Business:</strong> ' + safeBusiness + '</p>',
    '<p><strong>Project type:</strong> ' + safeNeed + '</p>',
    '<p><strong>Project details:</strong><br>' + safeDetails + '</p>',
    '<hr style="border:0;border-top:1px solid #e5e8ef;margin:24px 0">',
    '<p style="font-size:12px;color:#6b7280">Sent from the MIRAH Digital project brief.</p>',
    '</div>'
  ].join("");

  const redactDiagnostic = (text) => clean(text, 240)
    .replace(/Bearer\s+\S+/gi, "Bearer [redacted]")
    .replace(/re_[A-Za-z0-9_]+/g, "[redacted-key]")
    .replace(/[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+/g, "[redacted-email]");

  try {
    const providerResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Content-Type": "application/json",
        "Idempotency-Key": randomUUID()
      },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        from: from,
        to: [CONTACT_RECIPIENT],
        reply_to: email,
        subject: "New MIRAH enquiry — " + business,
        text: textBody,
        html: htmlBody
      })
    });

    const requestId = clean(providerResponse.headers.get("x-request-id") || providerResponse.headers.get("cf-ray") || "", 120);

    if (!providerResponse.ok) {
      let providerError = {};
      try {
        const errorBody = await providerResponse.clone().json();
        if (errorBody && typeof errorBody === "object") {
          providerError = {
            name: clean(errorBody.name || "", 80),
            code: clean(errorBody.code || errorBody.statusCode || "", 80),
            message: redactDiagnostic(errorBody.message || "")
          };
        }
      } catch (_) {
        try {
          providerError = { name: "non_json_error", message: redactDiagnostic(await providerResponse.clone().text()) };
        } catch (_) {
          providerError = { name: "unreadable_error", message: "Provider returned a non-JSON error body." };
        }
      }

      // Diagnostic metadata only: never log credentials, sender/recipient addresses, or visitor content.
      console.error("[MIRAH_CONTACT_RESEND_ERROR]", JSON.stringify({
        status: providerResponse.status,
        requestId,
        name: providerError.name || "",
        code: providerError.code || "",
        message: providerError.message || ""
      }));

      return sendJson(res, 502, {
        ok: false,
        error: "The email service could not accept your enquiry. Please try again."
      });
    }

    console.info("[MIRAH_CONTACT_RESEND_OK]", JSON.stringify({
      status: providerResponse.status,
      requestId
    }));
    return sendJson(res, 200, { ok: true });
  } catch (error) {
    console.error("[MIRAH_CONTACT_RESEND_EXCEPTION]", JSON.stringify({
      name: clean(error && error.name || "Error", 80),
      message: redactDiagnostic(error && error.message || "Unknown fetch error")
    }));
    return sendJson(res, 502, {
      ok: false,
      error: "The email service is temporarily unavailable. Please try again."
    });
  }
};
