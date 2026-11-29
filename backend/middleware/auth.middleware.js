// CreamByte backend — auth middleware (JWT sign & verify)
import crypto from "node:crypto";

const DEFAULT_SECRET = "creambyte-kiosk-default-jwt-secret";

function getSecret() {
  return process.env.JWT_SECRET || process.env.AUTH_SECRET || DEFAULT_SECRET;
}

function parseExpirySeconds(raw = process.env.JWT_EXPIRES_IN || "7d") {
  const value = String(raw).trim();
  const match = value.match(/^(\d+)([smhd])?$/i);
  if (!match) return 7 * 24 * 60 * 60;
  const amount = Number(match[1]);
  const unit = (match[2] || "s").toLowerCase();
  if (unit === "m") return amount * 60;
  if (unit === "h") return amount * 3600;
  if (unit === "d") return amount * 86400;
  return amount;
}

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), "utf8");
  return buf
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(input) {
  let str = String(input).replace(/-/g, "+").replace(/_/g, "/");
  while (str.length % 4 !== 0) {
    str += "=";
  }
  return Buffer.from(str, "base64").toString("utf8");
}

export function signToken(payload) {
  const header = { alg: "HS256", typ: "JWT" };
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + parseExpirySeconds();
  const fullPayload = { ...payload, iat: nowSec, exp: expSec };

  const headerPart = base64UrlEncode(JSON.stringify(header));
  const payloadPart = base64UrlEncode(JSON.stringify(fullPayload));
  const signingInput = `${headerPart}.${payloadPart}`;
  const signature = crypto
    .createHmac("sha256", getSecret())
    .update(signingInput)
    .digest();
  const signaturePart = base64UrlEncode(signature);
  return `${signingInput}.${signaturePart}`;
}

export function decodeAndVerifyToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [headerPart, payloadPart, signaturePart] = parts;
  const signingInput = `${headerPart}.${payloadPart}`;
  const expectedSig = base64UrlEncode(
    crypto.createHmac("sha256", getSecret()).update(signingInput).digest(),
  );
  const sigBuf = Buffer.from(signaturePart);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(base64UrlDecode(payloadPart));
    if (payload.exp && Math.floor(Date.now() / 1000) > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function extractBearerToken(req) {
  const header = req.headers?.authorization || "";
  if (header.startsWith("Bearer ")) {
    return header.slice(7).trim();
  }
  return null;
}

export const authMiddleware = {
  signToken,
  decodeAndVerifyToken,

  verifyToken: (req, res, next) => {
    const token = extractBearerToken(req);
    const payload = decodeAndVerifyToken(token);
    if (!payload) {
      return res.status(401).json({
        error: "UNAUTHORIZED",
        message: "Valid authentication token required.",
      });
    }
    req.user = payload;
    return next();
  },

  optionalAuth: (req, _res, next) => {
    const token = extractBearerToken(req);
    const payload = decodeAndVerifyToken(token);
    req.user = payload || null;
    return next();
  },
};
