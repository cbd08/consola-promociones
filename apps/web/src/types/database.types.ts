export type TipoPromocion = "PORCENTAJE" | "MONTO_FIJO" | "DOS_POR_UNO" | "PRECIO_ESPECIAL";

export type Vigencia = "VIGENTE" | "VENCIDA" | "PROXIMA";

export type EstadoRecalculo = "PENDIENTE" | "EN_CURSO" | "OK" | "ERROR";

export interface Paginacion {
  total_registros: number;
  pagina: number;
  tamano_pagina: number;
  total_paginas: number;
}

export interface PromocionRow {
  id: number;
  codigo: string;
  nombre: string;
  categoria: string;
  tipo: TipoPromocion;
  parametros: string;
  vigente_desde: Date;
  vigente_hasta: Date;
  activo: boolean;
  version: string;
  actualizado_por: string;
  actualizado_en: Date;
  vigencia?: Vigencia;
}

export interface PromocionGuardada {
  id: number;
  operacion: "CREAR" | "ACTUALIZAR";
  version: string;
}

export interface HistorialRow {
  id: number;
  promocion_id: number;
  valores_anteriores: string | null;
  valores_nuevos: string;
  usuario: string;
  fecha: Date;
  operacion: "CREAR" | "ACTUALIZAR";
}

export interface RecalculoRow {
  id: number;
  estado: EstadoRecalculo;
  progreso: number;
  iniciado_por: string;
  inicio: Date;
  fin: Date | null;
  productos_procesados: number;
  mensaje: string | null;
  duracion_segundos?: number;
}

export interface RecalculoIniciado {
  id: number;
  estado: "PENDIENTE";
  mensaje: string;
}
