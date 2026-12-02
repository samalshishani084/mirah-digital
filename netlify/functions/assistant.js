const handler = require("../../api/assistant.js");
exports.config = {
  path: "/api/assistant",
  rateLimit: { action: "rate_limit", windowLimit: 8, windowSize: 120, aggregateBy: "ip" }
};
exports.handler = async (event) => {
 const headers = Object.fromEntries(Object.entries(event.headers || {}).map(([k,v])=>[k.toLowerCase(),v]));
 const req = {method:event.httpMethod,headers,body:event.isBase64Encoded?Buffer.from(event.body||"","base64").toString("utf8"):event.body};
 let response; const res = {statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v},end(body){response={statusCode:this.statusCode,headers:this.headers,body}}};
 await handler(req,res); return response || {statusCode:500,body:"Internal error"};
};
