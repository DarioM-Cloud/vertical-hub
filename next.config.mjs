import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const nextConfig = {
  // No static export: session cookies, proxy.js and server actions need a server (docs/design.md §3).
  // The Admin SDK is loaded by Node as is: bundled by Turbopack, Firestore fails to resolve
  // its @opentelemetry/api dependency at run time.
  serverExternalPackages: ['firebase-admin', '@google-cloud/firestore'],
  images: {
    // Keeps image optimisation off, so the Vercel Hobby image quota cannot run out.
    unoptimized: true,
  },
  sassOptions: {
    includePaths: [path.join(__dirname)],
    prependData: `@use "@/app/styles/breakpoints.scss" as *;`,
    silenceDeprecations: ['legacy-js-api', 'import']
  },
  // Security headers for every route. No full Content-Security-Policy yet: MUI injects inline
  // styles and the map loads tiles from OpenStreetMap, so a strict policy needs nonces first.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
        ],
      },
    ];
  },
};

export default nextConfig;