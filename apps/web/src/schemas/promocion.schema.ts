import { z } from "zod";

export const tipoPromocionSchema = z.enum([
  "PORCENTAJE",
  "MONTO_FIJO",
  "DOS_POR_UNO",
  "PRECIO_ESPECIAL",
]);

const camposGenerales = {
  codigo: z.string().trim().min(1, "Código obligatorio").max(50),

  nombre: z.string().trim().min(1, "Nombre obligatorio").max(150),

  categoria: z.string().trim().min(1, "Categoría obligatoria").max(100),

  vigente_desde: z.iso.date(),

  vigente_hasta: z.iso.date(),

  activo: z.boolean(),
};

const promocionBase = z.discriminatedUnion("tipo", [
  z.strictObject({
    ...camposGenerales,

    tipo: z.literal("PORCENTAJE"),

    parametros: z.strictObject({
      porcentaje: z.number().min(1).max(90),
      tope: z.number().positive().optional(),
    }),
  }),

  z.strictObject({
    ...camposGenerales,

    tipo: z.literal("MONTO_FIJO"),

    parametros: z.strictObject({
      monto: z.number().positive(),
      compraMinima: z.number().nonnegative(),
    }),
  }),

  z.strictObject({
    ...camposGenerales,

    tipo: z.literal("DOS_POR_UNO"),

    parametros: z.strictObject({
      producto: z.string().trim().min(1).max(200),
    }),
  }),

  z.strictObject({
    ...camposGenerales,

    tipo: z.literal("PRECIO_ESPECIAL"),

    parametros: z.strictObject({
      precio: z.number().positive(),
    }),
  }),
]);

export const promocionSchema = promocionBase.refine(
  (data) => data.vigente_hasta >= data.vigente_desde,
  {
    message: "La fecha final no puede ser anterior a la inicial",
    path: ["vigente_hasta"],
  },
);

export const versionSchema = z.string().regex(/^0x[0-9a-fA-F]{16}$/, "Versión inválida");

export const actualizarPromocionSchema = z.strictObject({
  version: versionSchema,
  promocion: promocionSchema,
});

export const filtrosPromocionSchema = z.object({
  categoria: z.string().trim().max(100).optional(),

  tipo: tipoPromocionSchema.optional(),

  activo: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),

  vigencia: z.enum(["VIGENTE", "VENCIDA", "PROXIMA"]).optional(),

  pagina: z.coerce.number().int().min(1).max(2147483647).default(1),

  tamano_pagina: z.coerce.number().int().min(1).max(100).default(10),
});

export const idSchema = z.coerce.number().int().positive().max(2147483647);

export type PromocionInput = z.infer<typeof promocionSchema>;

export type FiltrosPromocion = z.infer<typeof filtrosPromocionSchema>;
