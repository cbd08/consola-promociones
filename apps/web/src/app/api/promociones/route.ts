import { listarPromociones, guardarPromocion } from "@/server/services/promocion.service";

import { filtrosPromocionSchema, promocionSchema } from "@/schemas/promocion.schema";

import { success, handleError, readJson } from "@/server/utils/api";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const filtros = filtrosPromocionSchema.parse(Object.fromEntries(searchParams));

    const resultado = await listarPromociones(filtros);

    return success(resultado);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await readJson(request);

    const data = promocionSchema.parse(body);

    const resultado = await guardarPromocion(data);

    return success(resultado, 201);
  } catch (error) {
    return handleError(error);
  }
}
