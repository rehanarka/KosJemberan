import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
};

module.exports = {
  allowedDevOrigins: ['frostbite-magnitude-unnerving.ngrok-free.dev', '192.168.1.170'],
}
// next.config.js
export default nextConfig;
