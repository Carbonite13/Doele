import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    serverExternalPackages: ["sequelize", "sqlite3", "pg-hstore"],
    allowedDevOrigins: ["192.168.1.6", "localhost"],
    devIndicators: false,
};

export default nextConfig;
