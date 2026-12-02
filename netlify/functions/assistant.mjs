import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const handler = require("../../api/assistant.js");

export const config = {
  path: "/api/assistant",
  rateLimit: { action: "rate_limit", windowLimit: 8, windowSize: 120, aggregateBy: ["ip"] }
};

export default async function assistant(request, context) {
  const headers = Object.fromEntries(request.headers.entries());
  if (!headers.host) headers.host = new URL(request.url).host;
  const body = request.method === "GET" || request.method === "HEAD" ? undefined : await request.text();
  const req = { method: request.method, headers, body, socket: { remoteAddress: context.ip } };
  let result;
  const res = {
    statusCode: 200,
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    end(responseBody) { result = { statusCode: this.statusCode, headers: this.headers, body: responseBody }; }
  };

  await handler(req, res);
  if (!result) return Response.json({ ok: false, error: "Internal error." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  return new Response(result.body ?? "", { status: result.statusCode, headers: result.headers });
}
