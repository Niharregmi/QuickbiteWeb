import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Without this, Next.js auto-detects the workspace root by walking up for
  // lockfiles and picks up an unrelated package-lock.json in the Windows
  // user profile folder (C:\Users\<user>), which is not this project.
  // Pinning the root here avoids that misdetection.
  turbopack: {
    root: path.join(__dirname),
  },
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "5000",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "5000",
        pathname: "/uploads/**",
      },
    ],
    // Next.js 16 added SSRF protection that blocks the image optimizer from
    // fetching any upstream whose hostname resolves to a private/loopback IP
    // (logged as "upstream image ... resolved to private ip"). Our backend
    // genuinely runs on localhost/127.0.0.1 in dev, so this has to be
    // explicitly allowed or every restaurant/menu/profile image silently
    // fails to load.
    dangerouslyAllowLocalIP: true,
  },
};

export default nextConfig;
