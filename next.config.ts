import type { NextConfig } from "next";

const backendOrigin = (() => {
  const raw = process.env.NEXT_PUBLIC_BACKEND_URL?.trim();
  if (!raw) return "";
  try {
    return new URL(raw).origin;
  } catch {
    return "";
  }
})();

const connectSrcValues = ["'self'", backendOrigin].filter(Boolean).join(" ");

// Política aplicada: bloquea framing, objetos/plugins, hijacking de <base> y envío de formularios externos
// sin alterar el renderizado estático ni la hidratación de Next.js 16.
const ENFORCED_CSP = [
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

// Política candidata completa en Report-Only (sin report-uri externo para no filtrar códigos de invitación).
const REPORT_ONLY_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://i.scdn.co",
  "font-src 'self' data:",
  "media-src 'self'",
  `connect-src ${connectSrcValues}`,
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const BASE_SECURITY_HEADERS = [
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  {
    key: "Content-Security-Policy",
    value: ENFORCED_CSP,
  },
  {
    key: "Content-Security-Policy-Report-Only",
    value: REPORT_ONLY_CSP,
  },
];

const NO_STORE_HEADERS = [
  {
    key: "Cache-Control",
    value: "no-store, no-cache, must-revalidate, private",
  },
  {
    key: "Pragma",
    value: "no-cache",
  },
];

const NOINDEX_HEADER = {
  key: "X-Robots-Tag",
  value: "noindex, nofollow, noarchive",
};

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.scdn.co",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: BASE_SECURITY_HEADERS,
      },
      {
        source: "/misXV/:path*",
        headers: [
          {
            key: "Referrer-Policy",
            value: "no-referrer",
          },
        ],
      },
      {
        source: "/misXV/aimee-sabbagh/:path*",
        headers: [...NO_STORE_HEADERS, NOINDEX_HEADER],
      },
      {
        source: "/misXV/ztest/:path*",
        headers: [NOINDEX_HEADER],
      },
      {
        source: "/gestor-invitaciones/:path*",
        headers: [
          {
            key: "Referrer-Policy",
            value: "no-referrer",
          },
          NOINDEX_HEADER,
        ],
      },
      {
        source: "/gestor-invitaciones/administrador/:path*",
        headers: NO_STORE_HEADERS,
      },
      {
        source: "/api/:path*",
        headers: [
          ...NO_STORE_HEADERS,
          {
            key: "Referrer-Policy",
            value: "no-referrer",
          },
          NOINDEX_HEADER,
        ],
      },
    ];
  },
};

export default nextConfig;
