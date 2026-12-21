import { idSchema } from "@/schemas/promocion.schema";

import { obtenerRecalculo } from "@/server/services/recalculo.service";

import { success, handleError } from "@/server/utils/api";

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

    const resultado = await obtenerRecalculo(id);

    return success(resultado);
  } catch (error) {
    return handleError(error);
  }
}
