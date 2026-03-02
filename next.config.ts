import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Exclude browser-only Twilio SDK from server-side bundling entirely.
  // Without this, Next.js tries to bundle it during SSR, encounters browser
  // globals (window/navigator/RTCPeerConnection) at parse time, and aborts
  // chunk emission — causing "Loading chunk failed" 404s on the client.
  serverExternalPackages: ["@twilio/voice-sdk"],

  webpack: (config) => {
    config.externals = [
      ...(config.externals || []),
      { bufferutil: "bufferutil", "utf-8-validate": "utf-8-validate" },
    ];

    // Silence missing Node built-ins in browser bundle
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
      dns: false,
    };

    return config;
  },
};

export default nextConfig;
