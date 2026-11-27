import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export removed: the inquiry form needs a server route (/api/inquiry) to send mail via Gmail.
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
