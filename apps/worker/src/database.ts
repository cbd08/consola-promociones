import sql from "mssql";
import { z } from "zod";

const envSchema = z.object({
  APP_ENV: z.enum(["local", "qa", "production"]),

  DB_SERVER: z.string().min(1),

  DB_PORT: z.coerce.number().int().min(1).max(65535),

  DB_DATABASE: z.string().min(1),

  DB_USER: z.string().min(1),

  DB_PASSWORD: z.string().min(1),

  DB_ENCRYPT: z.enum(["true", "false"]),

  DB_TRUST_CERTIFICATE: z.enum(["true", "false"]),

  WORKER_DURATION_SECONDS: z.coerce.number().int().min(1),

  WORKER_FAILURE_RATE: z.coerce.number().min(0).max(1),

  WORKER_TOTAL_PRODUCTS: z.coerce.number().int().min(1).max(2147483647),

  WORKER_POLL_INTERVAL_MS: z.coerce.number().int().min(250),
});

export const env = envSchema.parse(process.env);

if (env.APP_ENV !== "local" && (env.DB_ENCRYPT !== "true" || env.DB_TRUST_CERTIFICATE === "true")) {
  throw new Error("Configuración TLS inválida");
}

export const pool = new sql.ConnectionPool({
  server: env.DB_SERVER,
  port: env.DB_PORT,
  database: env.DB_DATABASE,
  user: env.DB_USER,
  password: env.DB_PASSWORD,

  options: {
    encrypt: env.DB_ENCRYPT === "true",
    trustServerCertificate: env.DB_TRUST_CERTIFICATE === "true",
    enableArithAbort: true,
    useUTC: true,
  },

  pool: {
    max: 3,
    min: 0,
    idleTimeoutMillis: 30000,
  },

  connectionTimeout: 15000,
  requestTimeout: 30000,
});

pool.on("error", (error) => {
  console.error("Error en el pool del worker:", error.message);
});

export { sql };
