import type { NextConfig } from "next";
import { marketingArticleRedirects } from "./src/data/marketing-article-redirects";

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  process.env.NODE_ENV === "production"
    ? "script-src 'self' 'unsafe-inline' https://app.rybbit.io https://in.heycatch.ai https://connect.facebook.net https://www.redditstatic.com https://www.googletagmanager.com https://bzrcdn.openai.com"
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://app.rybbit.io https://in.heycatch.ai https://connect.facebook.net https://www.redditstatic.com https://www.googletagmanager.com https://bzrcdn.openai.com",
  "style-src 'self' 'unsafe-inline'",
  "script-src-attr 'none'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self' data:",
  "manifest-src 'self'",
  "worker-src 'self' blob:",
  "connect-src 'self' https:",
  "frame-src 'self' https://js.stripe.com https://hooks.stripe.com",
  "form-action 'self' https://checkout.stripe.com https://billing.stripe.com",
  ...(process.env.NODE_ENV === "production" ? ["upgrade-insecure-requests"] : []),
].join("; ");
const protectedContentSecurityPolicy = `${contentSecurityPolicy}; frame-ancestors 'none'`;

// Sharp selects its native binary at runtime. Next's file tracer can see the
// binary package but miss its separately packaged Linux libvips dependency,
// which leaves Vercel functions unable to start. Keep the complete runtime
// together for every API route that imports Sharp directly or indirectly.
const sharpRuntimeFiles = [
  "./node_modules/sharp/**/*",
  "./node_modules/@img/sharp-linux-x64/**/*",
  "./node_modules/@img/sharp-libvips-linux-x64/**/*",
];

const jpegXlRuntimeFiles = [
  "./node_modules/@jsquash/jxl/decode.js",
  "./node_modules/@jsquash/jxl/utils.js",
  "./node_modules/@jsquash/jxl/codec/dec/**/*",
  "./public/codecs/jpeg-xl/jxl_dec.wasm",
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  outputFileTracingIncludes: {
    "/api/**": sharpRuntimeFiles,
    "/api/storage/upload": jpegXlRuntimeFiles,
  },
  async redirects() {
    return [
      ...["photoviewpro.com", "www.photoviewpro.com"].map((host) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host }],
        destination: "https://photoview.io/:path*",
        statusCode: 301 as const,
      })),
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.photoview.io" }],
        destination: "https://photoview.io/:path*",
        permanent: true,
      },
      ...(["ig", "fb"] as const).map(code => ({
        source: "/" + code + "/:post([0-9]{6})",
        has: [{ type: "host" as const, value: "photoview.io" }],
        destination: "/?utm_source=" + (code === "ig" ? "instagram" : "facebook") +
          "&utm_medium=organic_social&utm_campaign=photoview_pressmaster&utm_content=:post",
        permanent: false,
      })),
      {
        source: "/:l([a-z0-9])",
        destination: "/?utm_source=heycatch&utm_campaign=:l",
        permanent: false,
      },
      {
        source: "/blog",
        destination: "/articles",
        permanent: true,
      },
      ...marketingArticleRedirects.map(({ destination, slug }) => ({
        destination,
        permanent: true,
        source: `/articles/${slug}`,
      })),
    ]
  },
  async headers() {
    return [
      {
        headers: [
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-DNS-Prefetch-Control", value: "off" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "Origin-Agent-Cluster", value: "?1" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
          ...(process.env.NODE_ENV === "production"
            ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]
            : []),
        ],
        source: "/(.*)",
      },
      {
        headers: [
          // Public marketing HTML is not a cross-origin API. Override any
          // platform default wildcard while preserving same-site requests.
          { key: "Access-Control-Allow-Origin", value: "https://photoview.io" },
          { key: "Content-Security-Policy", value: protectedContentSecurityPolicy },
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
        source: "/",
      },
      ...["/dashboard/:path*", "/account/:path*", "/admin/:path*", "/login", "/register/:path*"].map((source) => ({
        headers: [
          { key: "Content-Security-Policy", value: protectedContentSecurityPolicy },
          { key: "X-Frame-Options", value: "DENY" },
        ],
        source,
      })),
    ]
  },
  images: {
    // PhotoView.io already creates display and thumbnail variants. Serving them
    // directly also lets the browser follow short-lived private R2 redirects.
    unoptimized: true,
    localPatterns: [
      {
        pathname: "/api/media/**",
      },
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "photos.smugmug.com",
      },
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
};

export default nextConfig;
