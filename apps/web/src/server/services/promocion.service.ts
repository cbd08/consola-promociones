import "server-only";

import { getConnection, sql } from "@/server/database/connection";
import { getEnv } from "@/server/config/env";
import { ApiError } from "@/server/utils/api";

import type { PromocionInput, FiltrosPromocion } from "@/schemas/promocion.schema";

import type {
  PromocionRow,
  PromocionGuardada,
  HistorialRow,
  Paginacion,
} from "@/types/database.types";

function parsePromocion(row: PromocionRow) {
  return {
    ...row,

    parametros: JSON.parse(row.parametros) as Record<string, unknown>,

    vigente_desde: row.vigente_desde.toISOString().slice(0, 10),

    vigente_hasta: row.vigente_hasta.toISOString().slice(0, 10),
  };
}

// =====================================================
// Listar promociones
// =====================================================

export async function listarPromociones(filtros: FiltrosPromocion) {
  const pool = await getConnection();

  const result = await pool
    .request()

    .input("categoria", sql.NVarChar(100), filtros.categoria ?? null)

    .input("tipo", sql.VarChar(30), filtros.tipo ?? null)

    .input("activo", sql.Bit, filtros.activo ?? null)

    .input("vigencia", sql.VarChar(20), filtros.vigencia ?? null)

    .input("pagina", sql.Int, filtros.pagina)

    .input("tamano_pagina", sql.Int, filtros.tamano_pagina)

    .execute<[PromocionRow, Paginacion]>("dbo.usp_promocion_listar");

  const [registros, paginacion] = result.recordsets;

  return {
    promociones: registros.map(parsePromocion),
    paginacion: paginacion[0],
  };
}

// =====================================================
// Obtener una promoción
// =====================================================

export async function obtenerPromocion(id: number) {
  const pool = await getConnection();

  const result = await pool
    .request()
    .input("id", sql.Int, id)
    .execute<PromocionRow>("dbo.usp_promocion_obtener");

  const promocion = result.recordset[0];

  if (!promocion) {
    throw new ApiError(404, "La promoción no existe");
  }

  return parsePromocion(promocion);
}

// =====================================================
// Crear o actualizar una promoción
// =====================================================

export async function guardarPromocion(
  data: PromocionInput,
  edicion?: {
    id: number;
    version: string;
  },
) {
  const pool = await getConnection();

  const env = getEnv();

  const version = edicion ? Buffer.from(edicion.version.slice(2), "hex") : null;

  const result = await pool
    .request()

    .input("codigo", sql.NVarChar(50), data.codigo)

    .input("nombre", sql.NVarChar(150), data.nombre)

    .input("categoria", sql.NVarChar(100), data.categoria)

    .input("tipo", sql.VarChar(30), data.tipo)

    .input("parametros", sql.NVarChar(sql.MAX), JSON.stringify(data.parametros))

    .input("vigente_desde", sql.Date, new Date(`${data.vigente_desde}T00:00:00.000Z`))

    .input("vigente_hasta", sql.Date, new Date(`${data.vigente_hasta}T00:00:00.000Z`))

    .input("activo", sql.Bit, data.activo)

    .input("usuario", sql.NVarChar(100), env.AUDIT_USER)

    .output("id", sql.Int, edicion?.id ?? null)

    .input("version_esperada", sql.VarBinary(8), version)

    .execute<PromocionGuardada>("dbo.usp_promocion_guardar");

  return result.recordset[0];
}

// =====================================================
// Obtener historial de una promoción
// =====================================================

export async function obtenerHistorialPromocion(id: number) {
  await obtenerPromocion(id);

  const pool = await getConnection();

  const result = await pool
    .request()
    .input("promocion_id", sql.Int, id)

    .execute<HistorialRow>("dbo.usp_promocion_historial");

  return result.recordset.map((registro) => ({
    ...registro,

    valores_anteriores: registro.valores_anteriores
      ? (JSON.parse(registro.valores_anteriores) as Record<string, unknown>)
      : null,

    valores_nuevos: JSON.parse(registro.valores_nuevos) as Record<string, unknown>,
  }));
}
