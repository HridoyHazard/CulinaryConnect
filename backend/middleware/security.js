import { isProduction } from "../config/env.js";

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' https://checkout.stripe.com https://js.stripe.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://res.cloudinary.com https://*.stripe.com",
  "connect-src 'self' https://api.stripe.com https://api.cloudinary.com",
  "frame-src https://checkout.stripe.com https://js.stripe.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://checkout.stripe.com",
].join("; ");

const securityHeaders = (req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(self)"
  );
  res.setHeader("Content-Security-Policy", CONTENT_SECURITY_POLICY);

  if (isProduction()) {
    res.setHeader(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains"
    );
  }

  next();
};

const createRateLimiter = ({
  windowMs = 15 * 60 * 1000,
  max = 100,
  message = "Too many requests. Please try again later.",
} = {}) => {
  const requests = new Map();

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || req.socket.remoteAddress || "unknown";
    const current = requests.get(key);

    if (!current || current.resetAt <= now) {
      requests.set(key, { count: 1, resetAt: now + windowMs });
    } else {
      current.count += 1;

      if (current.count > max) {
        res.setHeader(
          "Retry-After",
          String(Math.ceil((current.resetAt - now) / 1000))
        );
        res.status(429);
        return next(new Error(message));
      }
    }

    if (requests.size > 5000) {
      for (const [requestKey, value] of requests.entries()) {
        if (value.resetAt <= now) requests.delete(requestKey);
      }
    }

    next();
  };
};

export { securityHeaders, createRateLimiter };
