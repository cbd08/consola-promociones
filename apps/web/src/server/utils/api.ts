import "server-only";

import { ZodError } from "zod";

import { sql } from "@/server/database/connection";

// =====================================================
// Clase personalizada para errores de la API
// =====================================================

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// =====================================================
// Respuestas exitosas
// =====================================================

export function success<T>(data: T, status = 200) {
  return Response.json(
    {
      success: true,
      data,
    },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}

// =====================================================
// Lectura y validación del cuerpo JSON
// =====================================================

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, "El cuerpo de la solicitud no es JSON válido");
  }
}

// =====================================================
// Manejo centralizado de errores
// =====================================================

export function handleError(error: unknown): Response {
  // Errores de validación de Zod

  if (error instanceof ZodError) {
    return Response.json(
      {
        success: false,
        message: "Los datos enviados son inválidos",

        errors: error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  // Errores personalizados de la aplicación

  if (error instanceof ApiError) {
    return Response.json(
      {
        success: false,
        message: error.message,
      },
      { status: error.status },
    );
  }

  // Errores provenientes de SQL Server

  if (error instanceof sql.RequestError) {
    const number = error.number;

    // Promoción inexistente

    if (number === 50007) {
      return Response.json(
        {
          success: false,
          code: "PROMOTION_NOT_FOUND",
          message: "La promoción no existe",
        },
        { status: 404 },
      );
    }

    // Conflicto de concurrencia optimista

    if (number === 50008) {
      return Response.json(
        {
          success: false,
          code: "VERSION_CONFLICT",
          message: "La promoción fue modificada por otro usuario. Recarga los datos.",
        },
        { status: 409 },
      );
    }

    // Código de promoción duplicado

    if (number === 50018) {
      return Response.json(
        {
          success: false,
          code: "DUPLICATE_CODE",
          message: "Ya existe una promoción con ese código",
        },
        { status: 409 },
      );
    }

    // Ejecución de recálculo simultánea

    if (number === 51002) {
      return Response.json(
        {
          success: false,
          code: "RECALCULATION_IN_PROGRESS",
          message: "Ya existe un recálculo en curso",
        },
        { status: 409 },
      );
    }

    // Errores de validación de los procedimientos almacenados

    if (
      number !== undefined &&
      ((number >= 50001 && number <= 50022) || (number >= 51001 && number <= 51010))
    ) {
      return Response.json(
        {
          success: false,
          code: "DATABASE_VALIDATION_ERROR",
          message: error.message,
        },
        { status: 400 },
      );
    }
  }

  // Errores de conexión con SQL Server

  if (error instanceof sql.ConnectionError) {
    console.error("Error de conexión SQL:", error.code);

    return Response.json(
      {
        success: false,
        code: "DATABASE_CONNECTION_ERROR",
        message: "La base de datos no está disponible",
      },
      { status: 503 },
    );
  }

  // Errores inesperados

  console.error("Error interno del servidor:", error);

  return Response.json(
    {
      success: false,
      code: "INTERNAL_SERVER_ERROR",
      message: "Ha ocurrido un error interno del servidor",
    },
    { status: 500 },
  );
}
