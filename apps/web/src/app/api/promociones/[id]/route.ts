import { obtenerPromocion, guardarPromocion } from "@/server/services/promocion.service";

import { actualizarPromocionSchema, idSchema } from "@/schemas/promocion.schema";

import { success, handleError, readJson } from "@/server/utils/api";

export const runtime = "nodejs";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, context: Context) {
  try {
    const params = await context.params;

    const id = idSchema.parse(params.id);

    const promocion = await obtenerPromocion(id);

    return success(promocion);
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: Request, context: Context) {
  try {
    const params = await context.params;

    const id = idSchema.parse(params.id);

    const body = await readJson(request);

    const data = actualizarPromocionSchema.parse(body);

    const resultado = await guardarPromocion(data.promocion, {
      id,
      version: data.version,
    });

    return success(resultado);
  } catch (error) {
    return handleError(error);
  }
}
