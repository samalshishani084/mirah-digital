"use strict";

const { randomUUID, createHash } = require("crypto");

const CONTACT_RECIPIENT = process.env.MIRAH_CONTACT_EMAIL || "info@mirahdigital.com";
const ALLOWED_NEEDS = new Set([
  "New website",
  "Improve an existing website",
  "Local SEO",
  "AI / workflow solution",
  "Brand & Digital Identity",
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
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (redisUrl && redisToken) {
    try {
      const key = "mirah:contact:" + createHash("sha256").update(ip).digest("hex");
      const limiterResponse = await fetch(redisUrl.replace(/\/$/, "") + "/pipeline", {
        method: "POST",
        headers: { "Authorization": "Bearer " + redisToken, "Content-Type": "application/json" },
        body: JSON.stringify([["INCR", key], ["EXPIRE", key, 600]])
      });
      if (!limiterResponse.ok) throw new Error("Shared rate limiter unavailable");
      const limiterResults = await limiterResponse.json();
      if (!Array.isArray(limiterResults) || Number(limiterResults[0] && limiterResults[0].result) > MAX_SUBMISSIONS) {
        return sendJson(res, 429, { ok: false, error: "Too many enquiries were submitted. Please try again later." });
      }
    } catch (_) {
      return sendJson(res, 503, { ok: false, error: "Enquiry protection is temporarily unavailable. Please try again shortly." });
    }
  } else {
    // Best-effort fallback for Preview environments without a shared Redis store.
    const now = Date.now();
    const prior = recentSubmissions.get(ip) || [];
    const recent = prior.filter(function (time) { return now - time < WINDOW_MS; });
    if (recent.length >= MAX_SUBMISSIONS) {
      return sendJson(res, 429, { ok: false, error: "Too many enquiries were submitted. Please try again later." });
    }
    recent.push(now);
    recentSubmissions.set(ip, recent);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MIRAH_FROM_EMAIL;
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

  try {
    const providerResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Content-Type": "application/json",
        "Idempotency-Key": randomUUID()
      },
      body: JSON.stringify({
        from: from,
        to: [CONTACT_RECIPIENT],
        reply_to: email,
        subject: "New MIRAH enquiry — " + business,
        text: textBody,
        html: htmlBody
      })
    });

    if (!providerResponse.ok) {
      return sendJson(res, 502, {
        ok: false,
        error: "The email service could not accept your enquiry. Please try again."
      });
    }

    return sendJson(res, 200, { ok: true });
  } catch (_) {
    return sendJson(res, 502, {
      ok: false,
      error: "The email service is temporarily unavailable. Please try again."
    });
  }
};
