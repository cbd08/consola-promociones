import "server-only";
import { z } from "zod";

const envSchema = z.object({
  APP_ENV: z.enum(["local", "qa", "production"]),

  DB_SERVER: z.string().min(1),

  DB_PORT: z.coerce.number().int().min(1).max(65535),

  DB_DATABASE: z.string().min(1),

  DB_USER: z.string().min(1),

  DB_PASSWORD: z.string().min(1),

  DB_ENCRYPT: z.enum(["true", "false"]).transform((value) => value === "true"),

  DB_TRUST_CERTIFICATE: z.enum(["true", "false"]).transform((value) => value === "true"),

  AUDIT_USER: z.string().trim().min(1).max(100),
});

type Env = z.infer<typeof envSchema>;

let configuration: Env | undefined;

export function getEnv(): Env {
  if (configuration) {
    return configuration;
  }

  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const variables = result.error.issues.map((issue) => issue.path.join("."));

    throw new Error(`Configuración de entorno inválida: ${variables.join(", ")}`);
  }

  if (
    result.data.APP_ENV !== "local" &&
    (!result.data.DB_ENCRYPT || result.data.DB_TRUST_CERTIFICATE)
  ) {
    throw new Error("Configuración TLS inválida para este ambiente.");
  }

  configuration = result.data;

  return configuration;
}
