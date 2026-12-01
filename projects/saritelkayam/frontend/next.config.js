/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },

  allowedDevOrigins: ["saritelkayam.apps.elkayam.me", "saritelkayam.com"],

  async redirects() {
    return [
      {
        source: "/blog/plasma-pen-wrinkle-tightening-test",
        destination: "/blog/plasma-pen-wrinkle-tightening",
        permanent: true,
      },
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-src 'self' https://schedule.easybizy.net; frame-ancestors 'self'; base-uri 'self'; form-action 'self';",
          },
        ],
      },
    ];
  },

  // Proxy /api/ requests to the backend
  // Use beforeFiles to ensure non-GET requests (PUT, POST, DELETE) are properly forwarded
  async rewrites() {
    const apiHost = process.env.BACKEND_HOST || "localhost";
    const apiPort = process.env.BACKEND_PORT || "30061";
    const umami = process.env.UMAMI_URL || "http://192.168.131.50:3017";

    return {
      beforeFiles: [
        // Umami analytics (first-party). Only the tracker, event intake and the
        // read endpoints Blog Ginie needs are exposed — not user/team admin APIs.
        { source: "/stats/script.js", destination: `${umami}/script.js` },
        { source: "/stats/api/send", destination: `${umami}/api/send` },
        { source: "/stats/api/auth/:path*", destination: `${umami}/api/auth/:path*` },
        { source: "/stats/api/websites/:path*", destination: `${umami}/api/websites/:path*` },
        { source: "/stats/api/reports/:path*", destination: `${umami}/api/reports/:path*` },
        {
          source: "/api/:path*",
          destination: `http://${apiHost}:${apiPort}/api/:path*`,
        },
        {
          source: "/uploads/:path*",
          destination: `http://${apiHost}:${apiPort}/uploads/:path*`,
        },
      ],
    };
  },
};

module.exports = nextConfig;
