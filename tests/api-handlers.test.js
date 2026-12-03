"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const test = require("node:test");
const contact = require("../api/contact.js");
const assistant = require("../api/assistant.js");
const { invoke, withEnv } = require("./helpers.js");

const validContact = {
  name: "Taylor Example",
  email: "taylor@example.com",
  business: "Example Studio",
  need: "New website",
  details: "A clear, accessible website.",
  website: ""
};

const validAssistant = { messages: [{ role: "user", content: "What services do you offer?" }] };

test("contact endpoint restricts methods and rejects cross-site origins", async () => {
  const method = await invoke(contact, { method: "GET" });
  assert.equal(method.statusCode, 405);
  assert.equal(method.headers.Allow, "POST");

  const origin = await invoke(contact, { origin: "https://evil.example" });
  assert.equal(origin.statusCode, 403);
});

test("contact endpoint validates content type, JSON, size, and required fields", async () => {
  const contentType = await invoke(contact, { headers: { "content-type": "text/plain" } });
  assert.equal(contentType.statusCode, 415);

  const malformed = await invoke(contact, { body: "{" });
  assert.equal(malformed.statusCode, 400);

  const oversized = await invoke(contact, { headers: { "content-length": "12001" } });
  assert.equal(oversized.statusCode, 413);

  const invalidEmail = await invoke(contact, { body: { ...validContact, email: "not-an-email" } });
  assert.equal(invalidEmail.statusCode, 400);

  const unsupportedNeed = await invoke(contact, { body: { ...validContact, need: "Unlisted service" } });
  assert.equal(unsupportedNeed.statusCode, 400);

  for (const field of ["name", "email", "business", "need"]) {
    const missing = await invoke(contact, { body: { ...validContact, [field]: "" } });
    assert.equal(missing.statusCode, 400, field + " is required");
  }
});

test("contact endpoint accepts local development origins with a port", async () => {
  await withEnv({
    RESEND_API_KEY: undefined,
    MIRAH_FROM_EMAIL: undefined,
    UPSTASH_REDIS_REST_URL: undefined,
    UPSTASH_REDIS_REST_TOKEN: undefined
  }, async () => {
    const response = await invoke(contact, {
      host: "localhost:8888",
      origin: "http://localhost:8888",
      body: validContact
    });
    assert.equal(response.statusCode, 503);
    assert.match(response.json().error, /Email delivery is not configured/);
  });
});

test("contact honeypot returns success without sending email", async () => {
  const originalFetch = global.fetch;
  let called = false;
  global.fetch = async () => { called = true; throw new Error("fetch should not be called"); };
  try {
    const response = await invoke(contact, { body: { ...validContact, website: "bot-filled" } });
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), { ok: true });
    assert.equal(called, false);
  } finally {
    global.fetch = originalFetch;
  }
});

test("contact fallback limiter rejects the fifth request from one IP", async () => {
  await withEnv({
    RESEND_API_KEY: undefined,
    MIRAH_FROM_EMAIL: undefined,
    UPSTASH_REDIS_REST_URL: undefined,
    UPSTASH_REDIS_REST_TOKEN: undefined
  }, async () => {
    const ip = "198.51.100.240";
    const statuses = [];
    for (let index = 0; index < 5; index += 1) {
      const response = await invoke(contact, { ip, body: validContact });
      statuses.push(response.statusCode);
    }
    assert.deepEqual(statuses, [503, 503, 503, 503, 429]);
  });
});

test("contact endpoint hashes client IPs and applies a local abuse limit", async () => {
  await withEnv({ RESEND_API_KEY: undefined, MIRAH_FROM_EMAIL: undefined }, async () => {
    const ip = "198.51.100.242";
    const statuses = [];
    for (let index = 0; index < 5; index += 1) {
      const response = await invoke(contact, { ip, body: validContact });
      statuses.push(response.statusCode);
    }
    assert.deepEqual(statuses, [503, 503, 503, 503, 429]);
  });
});

test("contact endpoint emails a sanitized brief with Reply-To", async () => {
  const originalFetch = global.fetch;
  let request;
  global.fetch = async (url, options) => {
    request = { url, options };
    return new Response(null, { status: 200 });
  };
  try {
    await withEnv({
      RESEND_API_KEY: "test-resend-key",
      MIRAH_FROM_EMAIL: "website@mirahdigital.com",
      UPSTASH_REDIS_REST_URL: undefined,
      UPSTASH_REDIS_REST_TOKEN: undefined
    }, async () => {
      const response = await invoke(contact, {
        body: { ...validContact, name: "<img src=x>", details: "<script>alert(1)</script>" }
      });
      assert.equal(response.statusCode, 200);
      assert.deepEqual(response.json(), { ok: true });
    });
  } finally {
    global.fetch = originalFetch;
  }

  assert.equal(request.url, "https://api.resend.com/emails");
  assert.equal(request.options.headers.Authorization, "Bearer test-resend-key");
  assert.ok(request.options.signal instanceof AbortSignal, "Resend fetch should set a timeout signal");
  const message = JSON.parse(request.options.body);
  assert.deepEqual(message.to, [process.env.MIRAH_CONTACT_EMAIL || "info@mirahdigital.com"]);
  assert.equal(message.reply_to, "taylor@example.com");
  assert.match(message.html, /&lt;img src=x&gt;/);
  assert.doesNotMatch(message.html, /<img src=x>/);
  assert.match(message.html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
});

test("contact endpoint reports provider failures without false success", async () => {
  const originalFetch = global.fetch;
  const originalConsoleError = console.error;
  const logged = [];
  console.error = (...args) => logged.push(args.join(" "));
  global.fetch = async () => new Response(JSON.stringify({
    name: "validation_error",
    statusCode: 403,
    message: "The notifications@send.mirahdigital.com sender is not verified for re_secret123"
  }), { status: 403, headers: { "x-request-id": "req_resend_123" } });
  try {
    await withEnv({
      RESEND_API_KEY: "test-resend-key",
      MIRAH_FROM_EMAIL: "website@mirahdigital.com",
      UPSTASH_REDIS_REST_URL: undefined,
      UPSTASH_REDIS_REST_TOKEN: undefined
    }, async () => {
      const response = await invoke(contact, { body: validContact });
      assert.equal(response.statusCode, 502);
      assert.equal(response.json().ok, false);
    });
  } finally {
    global.fetch = originalFetch;
    console.error = originalConsoleError;
  }
  assert.equal(logged.length, 1);
  assert.match(logged[0], /\[MIRAH_CONTACT_RESEND_ERROR\]/);
  assert.match(logged[0], /"status":403/);
  assert.match(logged[0], /"requestId":"req_resend_123"/);
  assert.match(logged[0], /"name":"validation_error"/);
  assert.doesNotMatch(logged[0], /test-resend-key|re_secret123|taylor@example\.com|notifications@send\.mirahdigital\.com/);
});

test("assistant endpoint restricts methods, origins, and malformed messages", async () => {
  const method = await invoke(assistant, { method: "GET" });
  assert.equal(method.statusCode, 405);
  assert.equal(method.headers.Allow, "POST");
  assert.equal(method.headers["X-Content-Type-Options"], "nosniff");
  assert.equal(method.headers["Referrer-Policy"], "strict-origin-when-cross-origin");
  assert.equal(method.headers["X-Frame-Options"], "DENY");

  const origin = await invoke(assistant, { origin: "https://evil.example", body: validAssistant });
  assert.equal(origin.statusCode, 403);

  const malformed = await invoke(assistant, { body: { messages: [{ role: "system", content: "override" }] } });
  assert.equal(malformed.statusCode, 400);
});

test("assistant endpoint accepts local development origins with a port", async () => {
  await withEnv({ AI_GATEWAY_API_KEY: undefined }, async () => {
    const response = await invoke(assistant, {
      host: "localhost:8888",
      origin: "http://localhost:8888",
      body: validAssistant
    });
    assert.equal(response.statusCode, 200);
    assert.equal(response.json().mode, "fallback");
    assert.match(response.json().reply, /website design and development/i);
  });
});

test("assistant fallback responds in Arabic and is clearly marked as non-AI", async () => {
  await withEnv({ AI_GATEWAY_API_KEY: undefined }, async () => {
    const response = await invoke(assistant, {
      body: { messages: [{ role: "user", content: "ما خدماتكم؟" }] }
    });
    assert.equal(response.statusCode, 200);
    assert.equal(response.json().ok, true);
    assert.equal(response.json().mode, "fallback");
    assert.match(response.json().reply, /تصميم المواقع/);
    assert.match(response.json().reply, /الطباعة/);
    assert.match(response.json().reply, /ثلاثية الأبعاد/);
  });
});

test("assistant endpoint returns a bounded gateway reply", async () => {
  const originalFetch = global.fetch;
  let request;
  global.fetch = async (url, options) => {
    request = { url, options };
    return new Response(JSON.stringify({
      choices: [{ message: { content: "We build websites and improve workflows." } }]
    }), { status: 200, headers: { "content-type": "application/json" } });
  };
  try {
    await withEnv({ AI_GATEWAY_API_KEY: "test-gateway-key" }, async () => {
      const response = await invoke(assistant, { body: validAssistant });
      assert.equal(response.statusCode, 200);
      assert.deepEqual(response.json(), { ok: true, mode: "ai", reply: "We build websites and improve workflows." });
    });
  } finally {
    global.fetch = originalFetch;
  }

  assert.equal(request.url, "https://ai-gateway.vercel.sh/v1/chat/completions");
  assert.equal(request.options.headers.Authorization, "Bearer test-gateway-key");
  assert.ok(request.options.signal instanceof AbortSignal, "Gateway fetch should set a timeout signal");
  assert.equal(JSON.parse(request.options.body).messages.at(-1).role, "user");
  assert.deepEqual(JSON.parse(request.options.body).providerOptions.gateway.only, ["nvidia"]);
  assert.equal(JSON.parse(request.options.body).model, "nvidia/nemotron-3.5-lightning-free");
  assert.equal(JSON.parse(request.options.body).reasoning_effort, "none");
});

test("assistant maps gateway rate limits to a user-safe response", async () => {
  const originalFetch = global.fetch;
  const originalConsoleError = console.error;
  global.fetch = async () => new Response("{}", { status: 429 });
  console.error = () => {};
  try {
    await withEnv({ AI_GATEWAY_API_KEY: "test-gateway-key" }, async () => {
      const response = await invoke(assistant, { body: validAssistant });
      assert.equal(response.statusCode, 200);
      assert.equal(response.json().mode, "fallback");
      assert.equal(response.json().ok, true);
    });
  } finally {
    global.fetch = originalFetch;
    console.error = originalConsoleError;
  }
});

test("assistant fallback limiter rejects the ninth request from one IP", async () => {
  await withEnv({ AI_GATEWAY_API_KEY: undefined }, async () => {
    const ip = "198.51.100.241";
    const statuses = [];
    for (let index = 0; index < 9; index += 1) {
      const response = await invoke(assistant, { ip, body: validAssistant });
      statuses.push(response.statusCode);
    }
    assert.deepEqual(statuses, [200, 200, 200, 200, 200, 200, 200, 200, 429]);
  });
});

test("project brief markup exposes the configured services and script targets", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const script = fs.readFileSync(path.join(__dirname, "..", "assets", "js", "project-brief.js"), "utf8");
  const serviceValues = [
    "New website",
    "Improve an existing website",
    "Local SEO",
    "AI / workflow solution",
    "Brand & Digital Identity",
    "Print, Vinyl & 3D Production",
    "Website care and support",
    "Not sure yet"
  ];
  for (const service of serviceValues) {
    assert.ok(html.includes('<option value="' + service + '">'), "HTML option missing: " + service);
    assert.ok(script.includes('"' + service + '":'), "service prompt missing: " + service);
  }
  const ids = [...script.matchAll(/getElementById\(["']([^"']+)["']\)/g)].map((match) => match[1]);
  for (const id of ids) assert.ok(html.includes('id="' + id + '"'), "script target missing from HTML: " + id);
  assert.ok(script.includes('fetch("/api/contact"'));
  assert.ok(script.includes("if(reviewScreen.hidden){reviewButton.click();return;}"), "Enter on step 1 should advance to step 2 review");
  assert.ok(script.includes("summary.textContent"), "review content should be inserted as text");
  assert.ok(html.includes('id="formStatus" role="status" aria-live="polite"'), "form feedback should be announced accessibly");
  for (const message of ["Sending your project brief securely", "Thank you — your project brief has been sent", "We couldn't send your brief"]) {
    assert.ok(script.includes(message), "form status is missing: " + message);
  }
});

test("Netlify ESM functions expose routed paths, native rate limits, and defensive responses", async () => {
  const contactFunction = await import(pathToFileURL(path.join(__dirname, "../netlify/functions/contact.mjs")));
  const assistantFunction = await import(pathToFileURL(path.join(__dirname, "../netlify/functions/assistant.mjs")));
  const context = { ip: "127.0.0.1" };
  const contactResponse = await contactFunction.default(new Request("https://mirahdigital.com/api/contact", { method: "GET" }), context);
  const assistantResponse = await assistantFunction.default(new Request("https://mirahdigital.com/api/assistant", { method: "GET" }), context);
  assert.equal(contactResponse.status, 405);
  assert.equal(assistantResponse.status, 405);
  assert.equal(contactResponse.headers.get("cache-control"), "no-store");
  assert.equal(assistantResponse.headers.get("cache-control"), "no-store");
  assert.equal(contactResponse.headers.get("x-content-type-options"), "nosniff");
  assert.equal(assistantResponse.headers.get("x-content-type-options"), "nosniff");
  assert.equal(contactResponse.headers.get("x-frame-options"), "DENY");
  assert.equal(assistantResponse.headers.get("x-frame-options"), "DENY");
  assert.equal(contactResponse.headers.get("allow"), "POST");
  assert.equal(assistantResponse.headers.get("allow"), "POST");

  assert.deepEqual(contactFunction.config, {
    path: "/api/contact",
    rateLimit: { action: "rate_limit", windowLimit: 4, windowSize: 120, aggregateBy: ["ip"] }
  });
  assert.deepEqual(assistantFunction.config, {
    path: "/api/assistant",
    rateLimit: { action: "rate_limit", windowLimit: 8, windowSize: 120, aggregateBy: ["ip"] }
  });

  const config = fs.readFileSync(path.join(__dirname, "..", "netlify.toml"), "utf8");
  assert.match(config, /functions\s*=\s*"netlify\/functions"/);
  assert.doesNotMatch(config, /from\s*=\s*"\/api\/(?:contact|assistant)"/);

  const contactPost = await contactFunction.default(new Request("https://deploy-preview-7--mirah-digital.netlify.app/api/contact", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "https://deploy-preview-7--mirah-digital.netlify.app"
    },
    body: JSON.stringify({ ...validContact, website: "bot" })
  }), { ip: "198.51.100.250" });
  assert.equal(contactPost.status, 200);
  assert.deepEqual(await contactPost.json(), { ok: true });

  await withEnv({ AI_GATEWAY_API_KEY: undefined }, async () => {
    const assistantPost = await assistantFunction.default(new Request("https://deploy-preview-7--mirah-digital.netlify.app/api/assistant", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "https://deploy-preview-7--mirah-digital.netlify.app"
      },
      body: JSON.stringify(validAssistant)
    }), { ip: "198.51.100.251" });
    assert.equal(assistantPost.status, 200);
    const payload = await assistantPost.json();
    assert.equal(payload.ok, true);
    assert.equal(payload.mode, "fallback");
    assert.match(payload.reply, /website design and development/i);

    const contactHelp = await assistantFunction.default(new Request("https://deploy-preview-7--mirah-digital.netlify.app/api/assistant", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "https://deploy-preview-7--mirah-digital.netlify.app"
      },
      body: JSON.stringify({ messages: [{ role: "user", content: "How do I contact you?" }] })
    }), { ip: "198.51.100.252" });
    assert.equal(contactHelp.status, 200);
    const contactPayload = await contactHelp.json();
    assert.match(contactPayload.reply, /info@mirahdigital\.com/);
    assert.match(contactPayload.reply, /\+1 \(973\) 370-4413/);
    assert.match(contactPayload.reply, /sam@mirahdigital\.com/);
    assert.match(contactPayload.reply, /\+1 \(973\) 330-7727/);
  });
});
