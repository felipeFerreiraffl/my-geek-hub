import type { NextConfig } from "next";
import path from "path";

const { MGH_API_URL } = process.env;
if (!MGH_API_URL) throw new Error("MGH_API_URL is required");

const nextConfig: NextConfig = {
  reactCompiler: true,
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  turbopack: {
    root: path.resolve(__dirname, ".."),
  },
  rewrites() {
    return [{ source: "/api/:path*", destination: `${MGH_API_URL}/api/:path*` }];
  },
};

export default nextConfig;
