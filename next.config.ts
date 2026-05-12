import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
};

module.exports = {
  allowedDevOrigins: ['frostbite-magnitude-unnerving.ngrok-free.dev'],
}
export default nextConfig;
