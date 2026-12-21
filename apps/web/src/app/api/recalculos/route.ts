import { iniciarRecalculo, listarRecalculos } from "@/server/services/recalculo.service";

import { filtrosRecalculoSchema, iniciarRecalculoSchema } from "@/schemas/recalculo.schema";

import { success, handleError, readJson } from "@/server/utils/api";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const filtros = filtrosRecalculoSchema.parse(Object.fromEntries(searchParams));

    const resultado = await listarRecalculos(filtros);

    return success(resultado);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await readJson(request);

    iniciarRecalculoSchema.parse(body);

    const resultado = await iniciarRecalculo();

    return success(resultado, 202);
  } catch (error) {
    return handleError(error);
  }
}
