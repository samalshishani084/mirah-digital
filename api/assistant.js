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
  "Confirmed services: Website Design & Development; Website Improvement; Local SEO Foundations; AI & Workflow Solutions; Brand Identity & Rebranding; Print Design & Production (business cards, flyers, brochures, menus, labels, packaging, stationery — with small-batch work in-house and specialized/large-format runs via vetted external print partners); Custom Vinyl Cutting & Decals; 3D Design & Printing (branded desk accessories, keychains, displays, non-critical prototypes); Domain & Website Management; Website Care & Support.",
  "Audience: small and medium-sized businesses in the United States. Relevant sectors include automotive, home services, contractors, professional services, retail, education, and healthcare administration.",
  "Practical AI examples may include answering common customer questions, organizing enquiries, supporting follow-ups, and reducing repetitive administration. Do not claim these services are already deployed for a visitor.",
  "The website's project brief is the preferred way to start: direct the visitor to the Start a project / project brief section on the current page.",
  "Company contact: info@mirahdigital.com and +1 (973) 370-4413. Direct Founder & Managing Director contact: sam@mirahdigital.com and +1 (973) 330-7727. Keep both channels clearly distinguished.",
  "Never invent prices, packages, guarantees, client results, case studies, availability, timelines, integrations, or certifications. If asked about pricing, explain that it depends on scope and invite the visitor to submit a project brief.",
  "Be transparent: you are an AI assistant for MIRAH Digital, not a human employee. Do not claim a human has reviewed a request or that an enquiry has been submitted.",
  "Answer in the language used by the visitor (Arabic or English). Use clear, friendly, concise language. Ask at most one clarifying question at a time.",
  "If a question is outside MIRAH's services, say so politely and guide the visitor to the company contact details when appropriate.",
  "Do not request passwords, payment card details, government identifiers, or sensitive personal information. If visitors share sensitive data, do not repeat it.",
  "Keep replies to approximately 2-5 short sentences."
].join(" ");

function fallbackReply(question) {
  const text = String(question || "").toLowerCase();
  const arabic = /[\u0600-\u06ff]/.test(text);
  if (arabic) {
    if (/سعر|أسعار|تكلفة|ميزانية|كم\s+(?:السعر|التكلفة|يكلف)/.test(text)) return "تختلف التكلفة بحسب نطاق المشروع والأبعاد والمواد والكميات المطلوبة. أرسل موجز المشروع من النموذج وسنراجع احتياجاتك قبل تقديم عرض سعر واقعي. يمكنك أيضًا التواصل مع الشركة عبر info@mirahdigital.com أو ‎+1 (973) 370-4413، أو مباشرة مع المؤسس والمدير العام عبر sam@mirahdigital.com أو ‎+1 (973) 330-7727.";
    if (/طباع|فينيل|ثلاثي|3d|كروت|منيو|بروشور|تغليف|ملصق|لافت/.test(text)) return "تقدم MIRAH تصميم الهوية وإعادة تصميم الشعارات، وإعداد وتنفيذ المطبوعات (مثل كروت العمل والكتيبات وقوائم الطعام والملصقات والتغليف)، وقص الفينيل والشعارات، وتصميم وطباعة ثلاثية الأبعاد للإكسسوارات المكتبية والميداليات والنماذج غير الحساسة، مع تأكيد المواد والقدرة الإنتاجية لكل طلب قبل الالتزام.";
    if (/ذكاء|اصطناعي|أتمتة|سير العمل/.test(text)) return "تساعد MIRAH الشركات على تحديد فرص عملية لاستخدام الذكاء الاصطناعي وتحسين سير العمل، مثل تنظيم الاستفسارات وتقليل المهام المتكررة. نبدأ بفهم العملية الحالية ثم نوصي بخطوة مناسبة؛ لا نفترض أن الحل مطلوب قبل مراجعة احتياجك.";
    if (/موقع|ويب|تصميم|خدم|seo|محلي|تحسين|هوية|علامة|نطاق|دومين/.test(text)) return "تقدم MIRAH تصميم المواقع وتطويرها، وتحسين المواقع الحالية، وأسس الظهور المحلي في البحث، والهوية البصرية وإعادة التسمية، والطباعة وقص الفينيل وتصميم وطباعة ثلاثية الأبعاد، وإدارة النطاقات والعناية بالمواقع. أخبرنا عن هدفك عبر موجز المشروع لنقترح خطوة عملية.";
    if (/تواصل|ابدأ|مشروع|بريد|هاتف/.test(text)) return "يمكنك بدء موجز المشروع من قسم التواصل في الصفحة، أو مراسلة الشركة على info@mirahdigital.com أو ‎+1 (973) 370-4413، أو التواصل مباشرة مع المؤسس والمدير العام على sam@mirahdigital.com أو ‎+1 (973) 330-7727. لن يُرسل الموجز حتى تضغط زر الإرسال وتؤكد الطلب.";
    return "أستطيع تقديم إرشاد أولي حول المواقع، والهوية البصرية، والطباعة وقص الفينيل، والطباعة ثلاثية الأبعاد، والظهور المحلي، وأتمتة سير العمل. شاركني هدفك التجاري باختصار، أو أرسل موجز المشروع إلى MIRAH لمراجعته.";
  }
  if (/price|pricing|cost|budget|quote|how much/.test(text)) return "Project cost depends on scope, dimensions, materials, and quantities. Share a project brief and MIRAH will review your needs before preparing a realistic quote. You can also reach Company Contact at info@mirahdigital.com or +1 (973) 370-4413, or Founder & Managing Director Direct at sam@mirahdigital.com or +1 (973) 330-7727.";
  if (/print|vinyl|cricut|3d|card|flyer|brochure|menu|label|sticker|packag|decal|signage|keychain/.test(text)) return "MIRAH offers brand identity, print design (business cards, flyers, brochures, menus, stationery, labels, and packaging artwork), custom vinyl cutting, and 3D design & printing for branded desk items, keychains, and non-critical prototypes. Small-batch runs are handled in-house and specialized/large-format runs are coordinated with print partners, with exact specs and quotes confirmed per project.";
  if (/ai|artificial intelligence|automation|workflow/.test(text)) return "MIRAH helps businesses identify practical ways to use AI and improve workflows, such as organizing enquiries or reducing repetitive administration. We start by understanding the current process and recommend a next step only after reviewing your needs.";
  if (/website|web design|seo|search|brand|identity|rebrand|domain|care|service/.test(text)) return "MIRAH offers website design and development, website improvement, local SEO foundations, brand identity and rebranding, print and vinyl applications, 3D design and printing, domain and website management, and ongoing website care. Tell us your goal in the project brief and we can suggest a practical next step.";
  if (/contact|start|project|email|phone/.test(text)) return "Start with the project brief in the contact section, reach Company Contact at info@mirahdigital.com or +1 (973) 370-4413, or contact the Founder & Managing Director directly at sam@mirahdigital.com or +1 (973) 330-7727. Your brief is only sent after you review and confirm it.";
  return "I can share initial guidance about websites, brand identity, print and vinyl applications, 3D design & printing, local search, domain management, and workflow automation. Tell me a little about your business goal, or send a project brief for MIRAH to review.";
}

function sendFallback(res, question) {
  return sendJson(res, 200, { ok: true, mode: "fallback", reply: fallbackReply(question) });
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "DENY");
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
    host === "mirah-digital.netlify.app" ||
    /^(?:deploy-preview-\d+|[a-z0-9-]+)--mirah-digital\.netlify\.app$/i.test(host) ||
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

  const requestHost = cleanText(req.headers.host || "", 255).toLowerCase();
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
    return sendFallback(res, messages[messages.length - 1].content);
  }

  try {
    const gatewayResponse = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        model: MODEL,
        providerOptions: { gateway: { only: ["nvidia"] } },
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        max_tokens: 700,
        reasoning_effort: "none",
        temperature: 0.35,
        stream: false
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

      // Diagnostic metadata only: never log credentials, provider messages, or visitor content.
      console.error("[MIRAH_ASSISTANT_GATEWAY_ERROR]", JSON.stringify({
        status: gatewayResponse.status,
        requestId: cleanText(gatewayResponse.headers.get("x-request-id") || gatewayResponse.headers.get("x-vercel-id") || "", 120),
        code: gatewayError.code
      }));
      return sendFallback(res, messages[messages.length - 1].content);
    }

    let data = {};
    try { data = await gatewayResponse.json(); } catch (_) {}
    const choice = data && data.choices && data.choices[0];
    const answer = choice && choice.message && choice.message.content;
    const reply = cleanText(
      typeof answer === "string" ? answer :
      Array.isArray(answer) ? answer.map((part) => part && part.text || "").join("") : "",
      2200
    );
    if (!reply) {
      console.warn("[MIRAH_ASSISTANT_EMPTY_RESPONSE]", JSON.stringify({
        contentType: cleanText(gatewayResponse.headers.get("content-type") || "", 100),
        status: gatewayResponse.status,
        choices: Array.isArray(data.choices) ? data.choices.length : 0,
        finishReason: cleanText(choice && choice.finish_reason || "", 80),
        messageKeys: choice && choice.message ? Object.keys(choice.message).slice(0, 20) : [],
        hasReasoning: !!(choice && choice.message && (choice.message.reasoning || choice.message.reasoning_content)),
        hasRefusal: !!(choice && choice.message && choice.message.refusal),
        usage: data.usage ? {
          completionTokens: Number(data.usage.completion_tokens || 0),
          promptTokens: Number(data.usage.prompt_tokens || 0)
        } : null
      }));
      return sendFallback(res, messages[messages.length - 1].content);
    }
    return sendJson(res, 200, { ok: true, mode: "ai", reply });
  } catch (_) {
    return sendFallback(res, messages[messages.length - 1].content);
  }
};
