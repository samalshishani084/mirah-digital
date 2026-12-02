"use strict";

let nextIp = 1;

function createRequest(options) {
  options = options || {};
  const host = options.host || "mirahdigital.com";
  const headers = Object.assign({
    host,
    origin: options.origin === undefined ? "https://" + host : options.origin,
    "content-type": "application/json",
    "x-forwarded-for": options.ip || "198.51.100." + nextIp++
  }, options.headers || {});
  return {
    method: options.method || "POST",
    headers,
    body: options.body === undefined ? {} : options.body,
    socket: { remoteAddress: "127.0.0.1" }
  };
}

async function invoke(handler, options) {
  const req = createRequest(options);
  let responseBody = "";
  const res = {
    statusCode: 200,
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    end(body) { responseBody = body || ""; }
  };
  await handler(req, res);
  return {
    statusCode: res.statusCode,
    headers: res.headers,
    body: responseBody,
    json() { return JSON.parse(responseBody); }
  };
}

async function withEnv(values, callback) {
  const previous = {};
  for (const [key, value] of Object.entries(values)) {
    previous[key] = process.env[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  try {
    return await callback();
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

module.exports = { invoke, withEnv };
