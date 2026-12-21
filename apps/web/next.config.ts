import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  output: "standalone",

  outputFileTracingRoot: path.join(__dirname, "../../"),

  serverExternalPackages: ["mssql"],
};

export default nextConfig;
