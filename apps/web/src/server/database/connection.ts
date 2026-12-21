import "server-only";

import sql from "mssql";

import { getEnv } from "@/server/config/env";

const globalForSql = globalThis as typeof globalThis & {
  sqlPoolPromise?: Promise<sql.ConnectionPool>;
};

export async function getConnection(): Promise<sql.ConnectionPool> {
  if (!globalForSql.sqlPoolPromise) {
    const env = getEnv();

    const config: sql.config = {
      server: env.DB_SERVER,
      port: env.DB_PORT,
      database: env.DB_DATABASE,
      user: env.DB_USER,
      password: env.DB_PASSWORD,

      options: {
        encrypt: env.DB_ENCRYPT,
        trustServerCertificate: env.DB_TRUST_CERTIFICATE,
        enableArithAbort: true,
        useUTC: true,
      },

      pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000,
      },

      connectionTimeout: 15000,
      requestTimeout: 30000,
    };

    const pool = new sql.ConnectionPool(config);

    pool.on("error", (error) => {
      console.error("Error en el pool de SQL Server:", error.message);
    });

    globalForSql.sqlPoolPromise = pool.connect().catch((error) => {
      globalForSql.sqlPoolPromise = undefined;
      throw error;
    });
  }

  return globalForSql.sqlPoolPromise;
}

export { sql };
