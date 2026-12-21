import { describe, expect, it } from "vitest";

import {
  promocionSchema,
  versionSchema,
  actualizarPromocionSchema,
  filtrosPromocionSchema,
} from "../apps/web/src/schemas/promocion.schema";

import {
  iniciarRecalculoSchema,
  filtrosRecalculoSchema,
} from "../apps/web/src/schemas/recalculo.schema";

const promocion = {
  codigo: "TEST-001",
  nombre: "Oferta de prueba",
  categoria: "Tecnología",
  tipo: "PORCENTAJE",
  parametros: {
    porcentaje: 20,
  },
  vigente_desde: "2026-01-01",
  vigente_hasta: "2026-12-31",
  activo: true,
};

describe("Validaciones de promociones", () => {
  it("Acepta una promoción válida", () => {
    expect(promocionSchema.safeParse(promocion).success).toBe(true);
  });

  it("Rechaza un porcentaje superior a 90", () => {
    const result = promocionSchema.safeParse({
      ...promocion,
      parametros: {
        porcentaje: 95,
      },
    });

    expect(result.success).toBe(false);
  });

  it("Rechaza un porcentaje inferior a 1", () => {
    const result = promocionSchema.safeParse({
      ...promocion,
      parametros: {
        porcentaje: 0,
      },
    });

    expect(result.success).toBe(false);
  });

  it("Acepta el porcentaje máximo permitido", () => {
    const result = promocionSchema.safeParse({
      ...promocion,
      parametros: {
        porcentaje: 90,
      },
    });

    expect(result.success).toBe(true);
  });

  it("Rechaza fechas invertidas", () => {
    const result = promocionSchema.safeParse({
      ...promocion,
      vigente_desde: "2026-12-31",
      vigente_hasta: "2026-01-01",
    });

    expect(result.success).toBe(false);
  });

  it("Acepta fechas iguales", () => {
    const result = promocionSchema.safeParse({
      ...promocion,
      vigente_desde: "2026-12-20",
      vigente_hasta: "2026-12-20",
    });

    expect(result.success).toBe(true);
  });

  it("Rechaza nombres vacíos", () => {
    const result = promocionSchema.safeParse({
      ...promocion,
      nombre: "   ",
    });

    expect(result.success).toBe(false);
  });

  it("Un 2x1 debe tener producto", () => {
    const result = promocionSchema.safeParse({
      ...promocion,
      tipo: "DOS_POR_UNO",
      parametros: {
        producto: "",
      },
    });

    expect(result.success).toBe(false);
  });

  it("Rechaza precios negativos", () => {
    const result = promocionSchema.safeParse({
      ...promocion,
      tipo: "PRECIO_ESPECIAL",
      parametros: {
        precio: -1000,
      },
    });

    expect(result.success).toBe(false);
  });

  it("Acepta una promoción de monto fijo", () => {
    const result = promocionSchema.safeParse({
      ...promocion,
      tipo: "MONTO_FIJO",
      parametros: {
        monto: 20000,
        compraMinima: 100000,
      },
    });

    expect(result.success).toBe(true);
  });
});

describe("Control de concurrencia", () => {
  it("Acepta una versión hexadecimal válida", () => {
    expect(versionSchema.safeParse("0x00000000000007EA").success).toBe(true);
  });

  it("Rechaza una versión inválida", () => {
    expect(versionSchema.safeParse("123").success).toBe(false);
  });
});

describe("Paginación", () => {
  it("Rechaza páginas inferiores a 1", () => {
    expect(
      filtrosPromocionSchema.safeParse({
        pagina: 0,
      }).success,
    ).toBe(false);
  });

  it("Rechaza más de 100 registros por página", () => {
    expect(
      filtrosPromocionSchema.safeParse({
        tamano_pagina: 101,
      }).success,
    ).toBe(false);
  });
});

describe("Recálculo", () => {
  it("Requiere confirmación del usuario", () => {
    expect(
      iniciarRecalculoSchema.safeParse({
        confirmar: false,
      }).success,
    ).toBe(false);
  });

  it("Permite iniciar con confirmación", () => {
    expect(
      iniciarRecalculoSchema.safeParse({
        confirmar: true,
      }).success,
    ).toBe(true);
  });
});

describe("Validaciones de la API", () => {
  it("Rechaza una edición sin la versión recibida del servidor", () => {
    expect(actualizarPromocionSchema.safeParse({ promocion }).success).toBe(false);
  });

  it("Rechaza campos de auditoría enviados por el cliente", () => {
    expect(promocionSchema.safeParse({ ...promocion, actualizado_por: "otro" }).success).toBe(
      false,
    );
  });

  it("Rechaza un tope de descuento igual a cero", () => {
    expect(
      promocionSchema.safeParse({ ...promocion, parametros: { porcentaje: 20, tope: 0 } }).success,
    ).toBe(false);
  });

  it("Rechaza un monto fijo con compra mínima negativa", () => {
    expect(
      promocionSchema.safeParse({
        ...promocion,
        tipo: "MONTO_FIJO",
        parametros: { monto: 1000, compraMinima: -1 },
      }).success,
    ).toBe(false);
  });

  it("Rechaza los parámetros que pertenecen a otro tipo de promoción", () => {
    expect(
      promocionSchema.safeParse({
        ...promocion,
        tipo: "DOS_POR_UNO",
        parametros: { producto: "Café", porcentaje: 20 },
      }).success,
    ).toBe(false);
  });

  it("Distingue el filtro de inactivas de la ausencia de filtro", () => {
    expect(filtrosPromocionSchema.parse({ activo: "false" }).activo).toBe(false);
    expect(filtrosPromocionSchema.parse({}).activo).toBeUndefined();
  });

  it("Rechaza estados de recálculo desconocidos", () => {
    expect(filtrosRecalculoSchema.safeParse({ estado: "CANCELADO" }).success).toBe(false);
  });

  it("Rechaza la confirmación del recálculo enviada como texto", () => {
    expect(iniciarRecalculoSchema.safeParse({ confirmar: "true" }).success).toBe(false);
  });
});
