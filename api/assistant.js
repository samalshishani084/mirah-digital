"use strict";

const crypto = require("crypto");

const MODEL = "nvidia/nemotron-3.5-lightning-free";
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 8;
const recentRequests = new Map();

const SYSTEM_PROMPT = [
  "You are the website assistant for MIRAH Digital, an independent U.S. digital studio.",
  "Your job is to help prospective customers understand MIRAH's services and take a useful next step.",
  "Brand positioning: thoughtful digital experiences, practical AI, human judgment at the center.",
  "Confirmed services: Website Design & Development; Website Improvement; Local SEO Foundations; AI & Workflow Solutions; Brand & Digital Identity; Website Care & Support.",
  "Audience: small and medium-sized businesses in the United States. Relevant sectors include automotive, home services, contractors, professional services, retail, education, and healthcare administration.",
  "Practical AI examples may include answering common customer questions, organizing enquiries, supporting follow-ups, and reducing repetitive administration. Do not claim these services are already deployed for a visitor.",
  "The website's project brief is the preferred way to start: direct the visitor to the Start a project / project brief section on the current page.",
  "Company contact: info@mirahdigital.com and +1 (973) 370-4413. Do not substitute personal contact details.",
  "Never invent prices, packages, guarantees, client results, case studies, availability, timelines, integrations, or certifications. If asked about pricing, explain that it depends on scope and invite the visitor to submit a project brief.",
  "Be transparent: you are an AI assistant for MIRAH Digital, not a human employee. Do not claim a human has reviewed a request or that an enquiry has been submitted.",
  "Answer in the language used by the visitor (Arabic or English). Use clear, friendly, concise language. Ask at most one clarifying question at a time.",
  "If a question is outside MIRAH's services, say so politely and guide the visitor to the company contact details when appropriate.",
  "Do not request passwords, payment card details, government identifiers, or sensitive personal information. If visitors share sensitive data, do not repeat it.",
  "Keep replies to approximately 2-5 short sentences."
].join(" ");

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

function cleanText(value, max) {
  return String(value == null ? "" : value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, max);
}

function trustedHost(host) {
  return host === "mirahdigital.com" ||
    host === "www.mirahdigital.com" ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    /^mirah-digital(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(host);
}

function rateLimited(ip) {
  const now = Date.now();
  for (const [key, times] of recentRequests) {
    const active = times.filter((time) => now - time < WINDOW_MS);
    if (active.length) recentRequests.set(key, active);
    else recentRequests.delete(key);
  }
  const previous = recentRequests.get(ip) || [];
  if (previous.length >= MAX_REQUESTS) return true;
  previous.push(now);
  recentRequests.set(ip, previous);
  return false;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { ok: false, error: "Method not allowed." });
  }

  const host = cleanText(req.headers.host || "", 255).split(":")[0].toLowerCase();
  if (!trustedHost(host)) {
    return sendJson(res, 403, { ok: false, error: "Request origin is not allowed." });
  }

  const origin = req.headers.origin;
  if (origin) {
    try {
      if (new URL(origin).host.toLowerCase() !== host) {
        return sendJson(res, 403, { ok: false, error: "Request origin is not allowed." });
      }
    } catch (_) {
      return sendJson(res, 403, { ok: false, error: "Request origin is not allowed." });
    }
  }

  const contentLength = Number(req.headers["content-length"] || 0);
  if (contentLength > 12000) {
    return sendJson(res, 413, { ok: false, error: "The message is too large." });
  }

  if (!String(req.headers["content-type"] || "").toLowerCase().includes("application/json")) {
    return sendJson(res, 415, { ok: false, error: "Please send a message from the website." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); }
    catch (_) { return sendJson(res, 400, { ok: false, error: "The message could not be read." }); }
  }
  if (!body || typeof body !== "object" || Array.isArray(body) || !Array.isArray(body.messages)) {
    return sendJson(res, 400, { ok: false, error: "Please enter a message." });
  }

  const messages = body.messages.slice(-8).map((item) => {
    if (!item || !["user", "assistant"].includes(item.role)) return null;
    const content = cleanText(item.content, 1000);
    if (!content) return null;
    return { role: item.role, content };
  }).filter(Boolean);

  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return sendJson(res, 400, { ok: false, error: "Please enter a message." });
  }

  const ipHeader = String(req.headers["x-forwarded-for"] || "");
  const ip = cleanText(ipHeader.split(",")[0] || req.socket?.remoteAddress || "unknown", 100);
  const ipHash = crypto.createHash("sha256").update(ip).digest("hex");
  if (rateLimited(ipHash)) {
    return sendJson(res, 429, { ok: false, error: "Too many messages. Please wait a few minutes and try again." });
  }

  const apiKey = process.env.AI_GATEWAY_API_KEY;
  if (!apiKey) {
    return sendJson(res, 503, { ok: false, error: "The assistant is not configured yet. Please email info@mirahdigital.com." });
  }

  try {
    const gatewayResponse = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Content-Type": "application/json",
        "Accept": "text/event-stream"
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        max_tokens: 320,
        temperature: 0.35,
        stream: true
      })
    });

    if (!gatewayResponse.ok) {
      let gatewayError = {};
      try {
        const errorBody = await gatewayResponse.clone().json();
        const candidate = errorBody && (errorBody.error || errorBody);
        if (candidate && typeof candidate === "object") {
          gatewayError = {
            code: cleanText(candidate.code || candidate.type || "", 100),
            message: cleanText(candidate.message || "", 240)
          };
        }
      } catch (_) {
        gatewayError = { code: "non_json_error", message: "Gateway returned a non-JSON error body." };
      }

      // Diagnostic metadata only: never log the API key, request headers, prompts, or visitor messages.
      console.error("[MIRAH_ASSISTANT_GATEWAY_ERROR]", JSON.stringify({
        status: gatewayResponse.status,
        requestId: cleanText(gatewayResponse.headers.get("x-request-id") || gatewayResponse.headers.get("x-vercel-id") || "", 120),
        code: gatewayError.code,
        message: gatewayError.message.replace(/(bearer\\s+)[^\\s]+/ig, "$1[redacted]").replace(/(key|token)[=: ]+[^\\s,;]+/ig, "$1=[redacted]")
      }));

      if (gatewayResponse.status === 429) {
        return sendJson(res, 429, { ok: false, error: "The assistant is busy right now. Please try again shortly." });
      }
      if (gatewayResponse.status === 401 || gatewayResponse.status === 403) {
        return sendJson(res, 503, { ok: false, error: "The assistant connection needs attention. Please contact MIRAH directly." });
      }
      return sendJson(res, 502, { ok: false, error: "The assistant could not respond right now. Please try again." });
    }

    if (!gatewayResponse.body) {
      return sendJson(res, 502, { ok: false, error: "Streaming is unavailable. Please try again." });
    }

    const contentType = String(gatewayResponse.headers.get("content-type") || "").toLowerCase();
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");

    let streamedChars = 0;
    const emitText = (value) => {
      let text = "";
      if (typeof value === "string") text = value;
      else if (Array.isArray(value)) {
        text = value.map((part) => part && typeof part.text === "string" ? part.text : "").join("");
      }
      if (!text || streamedChars >= 2200) return;
      const safeDelta = text.slice(0, 2200 - streamedChars);
      streamedChars += safeDelta.length;
      if (safeDelta) res.write("data: " + JSON.stringify({ text: safeDelta }) + "\n\n");
    };

    try {
      const reader = gatewayResponse.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      // Some OpenAI-compatible providers return a regular JSON completion even
      // when streaming was requested. Support that response without losing text.
      if (contentType.includes("application/json")) {
        let raw = "";
        while (true) {
          const part = await reader.read();
          if (part.done) break;
          raw += decoder.decode(part.value, { stream: true });
        }
        let data = {};
        try { data = JSON.parse(raw); } catch (_) {}
        const choice = data && data.choices && data.choices[0];
        const answer = choice && choice.message && choice.message.content;
        emitText(answer);
      } else {
        let eventCount = 0;
        let firstEventShape = null;
        const processLine = (line) => {
          if (!line.startsWith("data:")) return;
          const payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") return;
          let event;
          try { event = JSON.parse(payload); } catch (_) { return; }
          eventCount++;
          const choice = event && event.choices && event.choices[0];
          const delta = choice && choice.delta;
          if (!firstEventShape) {
            firstEventShape = {
              eventKeys: Object.keys(event || {}).slice(0, 20),
              eventType: cleanText(event && event.type || "", 100),
              choiceKeys: choice ? Object.keys(choice).slice(0, 20) : [],
              deltaKeys: delta && typeof delta === "object" ? Object.keys(delta).slice(0, 20) : [],
              contentType: delta && typeof delta === "object" ? typeof delta.content : "none"
            };
          }
          if (delta && typeof delta === "object") {
            emitText(delta.content);
            if (typeof delta.text === "string") emitText(delta.text);
          }
          if (choice && choice.message) emitText(choice.message.content);
          if (choice && typeof choice.text === "string") emitText(choice.text);
          if (event && typeof event.output_text === "string") emitText(event.output_text);
          if (event && typeof event.delta === "string" &&
              /output_text\\.delta|text\\.delta/i.test(String(event.type || ""))) emitText(event.delta);
        };

        while (true) {
          const part = await reader.read();
          if (part.done) break;
          buffer += decoder.decode(part.value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() || "";
          for (const line of lines) processLine(line);
          if (streamedChars >= 2200) {
            await reader.cancel();
            break;
          }
        }
        if (buffer) processLine(buffer);
      }
    } catch (streamError) {
      console.error("[MIRAH_ASSISTANT_STREAM_READ_ERROR]", cleanText(streamError && streamError.name, 80));
    }

    if (!streamedChars) {
      console.warn("[MIRAH_ASSISTANT_EMPTY_STREAM]", JSON.stringify({
        contentType: cleanText(contentType, 100),
        status: gatewayResponse.status,
        eventCount: typeof eventCount === "number" ? eventCount : 0,
        firstEventShape: typeof firstEventShape === "undefined" ? null : firstEventShape
      }));
      res.write("data: " + JSON.stringify({ error: "The AI provider returned no message. Please try again later." }) + "\n\n");
    }
    res.end();
    return;
    return;
  } catch (_) {
    return sendJson(res, 502, { ok: false, error: "The assistant is temporarily unavailable. Please try again." });
  }
};
