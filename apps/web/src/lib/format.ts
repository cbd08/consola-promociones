import type {
  TipoPromocion,
} from "@/types/database.types";

import type {
  Promocion,
} from "@/types/frontend.types";

export const categorias = [
  "Alimentos",
  "Aseo",
  "Bebidas",
  "Belleza",
  "Electrodomésticos",
  "Hogar",
  "Lácteos",
  "Mascotas",
  "Moda",
  "Tecnología",
];

export const tiposPromocion: Record<TipoPromocion, string> = {
  PORCENTAJE: "Porcentaje",
  MONTO_FIJO: "Monto fijo",
  DOS_POR_UNO: "Dos por uno",
  PRECIO_ESPECIAL: "Precio especial",
};

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

export function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remaining,
  ).padStart(2, "0")}`;
}

export function formatBenefit(promo: Promocion): string {
  switch (promo.tipo) {
    case "PORCENTAJE":
      return promo.parametros.tope
        ? `${promo.parametros.porcentaje}% · Tope ${formatCurrency(
            promo.parametros.tope,
          )}`
        : `${promo.parametros.porcentaje}%`;

    case "MONTO_FIJO":
      return `${formatCurrency(promo.parametros.monto)} · Mín. ${formatCurrency(
        promo.parametros.compraMinima,
      )}`;

    case "DOS_POR_UNO":
      return `2x1 · ${promo.parametros.producto}`;

    case "PRECIO_ESPECIAL":
      return formatCurrency(promo.parametros.precio);
  }
}