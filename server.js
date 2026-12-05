const dev = process.argv.includes("--dev");
if (!dev) process.env.NODE_ENV = "production";

const { createServer } = require("http");
const next = require("next");

const port = Number(process.env.PORT || 3000);
const app = next({ dev, hostname: "localhost", port });
const handle = app.getRequestHandler();

function requestOrigin(req) {
  const forwarded = req.headers["x-forwarded-host"];
  const host = (Array.isArray(forwarded) ? forwarded[0] : forwarded || req.headers.host || "").split(",")[0].trim();
  const protoHeader = req.headers["x-forwarded-proto"];
  const proto = (Array.isArray(protoHeader) ? protoHeader[0] : protoHeader || "http").split(",")[0].trim();
  return host ? `${proto}://${host}` : "*";
}

function sameOriginLocation(value) {
  const location = Array.isArray(value) ? value[0] : value;
  if (typeof location !== "string" || location.startsWith("/")) return value;
  try {
    const url = new URL(location);
    return `${url.pathname}${url.search}`;
  } catch {
    return value;
  }
}

function prepare(req, res) {
  const origin = requestOrigin(req);
  const setHeader = res.setHeader;
  res.setHeader = function (name, value) {
    if (String(name).toLowerCase() === "location") value = sameOriginLocation(value);
    return setHeader.call(this, name, value);
  };
  const writeHead = res.writeHead;
  res.writeHead = function (...args) {
    setHeader.call(this, "Access-Control-Allow-Origin", origin);
    setHeader.call(this, "Access-Control-Allow-Private-Network", "true");
    setHeader.call(this, "Vary", "Origin");
    return writeHead.apply(this, args);
  };
  setHeader.call(res, "Access-Control-Allow-Origin", origin);
  setHeader.call(res, "Access-Control-Allow-Private-Network", "true");
  setHeader.call(res, "Vary", "Origin");
}

app.prepare().then(() => {
  createServer((req, res) => {
    prepare(req, res);
    if (req.method === "OPTIONS") {
      res.statusCode = 204;
      res.setHeader("Access-Control-Allow-Methods", "GET,HEAD,OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "*");
      res.end();
      return;
    }
    handle(req, res);
  }).listen(port, "0.0.0.0", () => {
    console.log(`TIMS ${dev ? "dev" : "production"} http://0.0.0.0:${port}`);
  });
});
