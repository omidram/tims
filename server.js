const dev = process.argv.includes("--dev");
if (!dev) process.env.NODE_ENV = "production";

const { createServer } = require("http");
const next = require("next");

function readPort(argv) {
  let selected;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "-p" || arg === "--port") {
      selected = Number(argv[index + 1]);
      index += 1;
    } else if (arg.startsWith("--port=")) {
      selected = Number(arg.slice("--port=".length));
    }
  }
  if (Number.isInteger(selected) && selected > 0) return selected;
  const fromEnv = Number(process.env.PORT);
  if (Number.isInteger(fromEnv) && fromEnv > 0) return fromEnv;
  return 3020;
}

const requestedPort = readPort(process.argv);
const app = next({ dev });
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

function rewriteHeaders(headers) {
  if (!headers || Array.isArray(headers) || typeof headers !== "object") return;
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === "location") headers[key] = sameOriginLocation(headers[key]);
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
  res.writeHead = function (status, first, second) {
    rewriteHeaders(first);
    rewriteHeaders(second);
    setHeader.call(this, "Access-Control-Allow-Origin", origin);
    setHeader.call(this, "Access-Control-Allow-Private-Network", "true");
    setHeader.call(this, "Vary", "Origin");
    return writeHead.call(this, status, first, second);
  };
  setHeader.call(res, "Access-Control-Allow-Origin", origin);
  setHeader.call(res, "Access-Control-Allow-Private-Network", "true");
  setHeader.call(res, "Vary", "Origin");
}

app.prepare().then(() => {
  const server = createServer((req, res) => {
    prepare(req, res);
    if (req.method === "OPTIONS") {
      res.statusCode = 204;
      res.setHeader("Access-Control-Allow-Methods", "GET,HEAD,OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "*");
      res.end();
      return;
    }
    handle(req, res);
  });
  server.listen(requestedPort, "0.0.0.0", () => {
    const address = server.address();
    const port = address && typeof address === "object" ? address.port : requestedPort;
    console.log(`TIMS ${dev ? "dev" : "production"} http://0.0.0.0:${port}`);
  });
});
