import { idSchema } from "@/schemas/promocion.schema";

import { obtenerHistorialPromocion } from "@/server/services/promocion.service";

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

    const historial = await obtenerHistorialPromocion(id);

    return success(historial);
  } catch (error) {
    return handleError(error);
  }
}
