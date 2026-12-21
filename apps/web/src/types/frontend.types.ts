import type {
  EstadoRecalculo,
  Paginacion,
  Vigencia,
} from "./database.types";

import type {
  PromocionInput,
} from "@/schemas/promocion.schema";

export type Promocion = PromocionInput & {
  id: number;
  version: string;
  vigencia?: Vigencia;
  actualizado_por: string;
  actualizado_en: string;
};

export interface PromocionesResponse {
  promociones: Promocion[];
  paginacion: Paginacion;
}

export interface HistorialPromocion {
  id: number;
  promocion_id: number;
  valores_anteriores: Promocion | null;
  valores_nuevos: Promocion;
  usuario: string;
  fecha: string;
  operacion: "CREAR" | "ACTUALIZAR";
}

export interface Recalculo {
  id: number;
  estado: EstadoRecalculo;
  progreso: number;
  iniciado_por: string;
  inicio: string;
  fin: string | null;
  productos_procesados: number;
  mensaje: string | null;
  duracion_segundos: number;
}

export interface RecalculosResponse {
  ejecuciones: Recalculo[];
  paginacion: Paginacion;
}

export interface ResultadoRecalculo {
  id: number;
  estado: EstadoRecalculo;
  mensaje: string;
}

export interface Filtros {
  categoria: string;
  tipo: string;
  activo: string;
  vigencia: string;
}