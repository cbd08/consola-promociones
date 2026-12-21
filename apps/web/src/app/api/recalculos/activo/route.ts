import { obtenerRecalculoActivo } from "@/server/services/recalculo.service";

import { success, handleError } from "@/server/utils/api";

export const runtime = "nodejs";

export async function GET() {
  try {
    const resultado = await obtenerRecalculoActivo();

    return success(resultado);
  } catch (error) {
    return handleError(error);
  }
}
