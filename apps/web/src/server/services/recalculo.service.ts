import "server-only";

import { getConnection, sql } from "@/server/database/connection";

import { getEnv } from "@/server/config/env";

import { ApiError } from "@/server/utils/api";

import type { RecalculoRow, RecalculoIniciado, Paginacion } from "@/types/database.types";

import type { FiltrosRecalculo } from "@/schemas/recalculo.schema";

// =====================================================
// Iniciar recálculo
// =====================================================

export async function iniciarRecalculo() {
  const pool = await getConnection();

  const env = getEnv();

  const result = await pool
    .request()

    .input("iniciado_por", sql.NVarChar(100), env.AUDIT_USER)

    .execute<RecalculoIniciado>("dbo.usp_recalculo_iniciar");

  return result.recordset[0];
}

// =====================================================
// Obtener una ejecución
// =====================================================

export async function obtenerRecalculo(id: number) {
  const pool = await getConnection();

  const result = await pool
    .request()

    .input("id", sql.Int, id)

    .execute<RecalculoRow>("dbo.usp_recalculo_obtener");

  const ejecucion = result.recordset[0];

  if (!ejecucion) {
    throw new ApiError(404, "La ejecución no existe");
  }

  return ejecucion;
}

// =====================================================
// Obtener ejecución activa
// =====================================================

export async function obtenerRecalculoActivo() {
  const pool = await getConnection();

  const result = await pool
    .request()

    .execute<RecalculoRow>("dbo.usp_recalculo_activo");

  return result.recordset[0] ?? null;
}

// =====================================================
// Listar ejecuciones
// =====================================================

export async function listarRecalculos(filtros: FiltrosRecalculo) {
  const pool = await getConnection();

  const result = await pool
    .request()

    .input("pagina", sql.Int, filtros.pagina)

    .input("tamano_pagina", sql.Int, filtros.tamano_pagina)

    .input("estado", sql.VarChar(20), filtros.estado ?? null)

    .execute<[RecalculoRow, Paginacion]>("dbo.usp_recalculo_listar");

  const [ejecuciones, paginacion] = result.recordsets;

  return {
    ejecuciones,
    paginacion: paginacion[0],
  };
}
