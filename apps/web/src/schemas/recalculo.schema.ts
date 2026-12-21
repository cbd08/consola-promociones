import { z } from "zod";

export const iniciarRecalculoSchema = z.strictObject({
  confirmar: z.literal(true),
});

export const filtrosRecalculoSchema = z.object({
  pagina: z.coerce.number().int().min(1).max(2147483647).default(1),

  tamano_pagina: z.coerce.number().int().min(1).max(100).default(10),

  estado: z.enum(["PENDIENTE", "EN_CURSO", "OK", "ERROR"]).optional(),
});

export type FiltrosRecalculo = z.infer<typeof filtrosRecalculoSchema>;
