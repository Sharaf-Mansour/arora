/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  turbopack: { root: import.meta.dirname },
  images: {
    remotePatterns: [
      new URL('https://i.ytimg.com/vi/*/hqdefault.jpg'),
      new URL('https://i.ytimg.com/vi/*/maxresdefault.jpg'),
      new URL('https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/*/capsule_184x69.jpg'),
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          ...(process.env.NODE_ENV === "production"
            ? [{ key: "Strict-Transport-Security", value: "max-age=63072000" }]
            : []),
        ],
      },
    ];
  },
};

export default nextConfig;
