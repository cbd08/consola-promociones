"use client";

import { useState } from "react";
import useSWR from "swr";

import {
  Plus,
  Pencil,
  History,
  RotateCcw,
  Percent,
  Banknote,
  Gift,
  Tag,
  SlidersHorizontal,
  CheckCircle2,
} from "lucide-react";

import {
  Button,
  DataTable,
  StatusBadge,
  type Column,
} from "@promociones/ui-kit";

import {
  apiFetch,
  getErrorMessage,
} from "@/lib/api";

import {
  categorias,
  tiposPromocion,
  formatBenefit,
  formatDate,
} from "@/lib/format";

import type {
  Promocion,
  PromocionesResponse,
  Filtros,
} from "@/types/frontend.types";

import Pagination from "./Pagination";
import PromocionForm from "./PromocionForm";
import Historial from "./Historial";

import styles from "./console.module.css";

const filtrosIniciales: Filtros = {
  categoria: "",
  tipo: "",
  activo: "",
  vigencia: "",
};

const icons = {
  PORCENTAJE: Percent,
  MONTO_FIJO: Banknote,
  DOS_POR_UNO: Gift,
  PRECIO_ESPECIAL: Tag,
};

export default function Promociones() {
  const [pagina, setPagina] = useState(1);

  const [tamanoPagina, setTamanoPagina] = useState(10);

  const [filtros, setFiltros] =
    useState<Filtros>(filtrosIniciales);

  const [formulario, setFormulario] =
    useState<Promocion | "nueva" | null>(null);

  const [historial, setHistorial] =
    useState<Promocion | null>(null);

  const [mensaje, setMensaje] = useState("");

  const params = new URLSearchParams({
    pagina: String(pagina),
    tamano_pagina: String(tamanoPagina),
  });

  Object.entries(filtros).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });

  const {
    data,
    error,
    isLoading,
    mutate,
  } = useSWR<PromocionesResponse>(
    `promociones?${params.toString()}`,
    (url: string) => apiFetch<PromocionesResponse>(url),
    {
      shouldRetryOnError: false,
    },
  );

  function cambiarFiltro(
    campo: keyof Filtros,
    valor: string,
  ) {
    setFiltros((actual) => ({
      ...actual,
      [campo]: valor,
    }));

    setPagina(1);
    setMensaje("");
  }

  function limpiarFiltros() {
    setFiltros(filtrosIniciales);
    setPagina(1);
  }

  function guardarExitoso() {
    setMensaje(
      formulario === "nueva"
        ? "Promoción creada correctamente."
        : "Promoción actualizada correctamente.",
    );

    setFormulario(null);

    limpiarFiltros();

    void mutate();
  }

  const columns: Column<Promocion>[] = [
    {
      key: "nombre",
      header: "Promoción",

      render: (promo) => {
        const Icon = icons[promo.tipo];

        return (
          <div className={styles.promoInfo}>
            <div
              className={styles.promoIcon}
              data-type={promo.tipo}
            >
              <Icon size={19} />
            </div>

            <div>
              <strong>{promo.nombre}</strong>
              <small>{promo.codigo}</small>
            </div>
          </div>
        );
      },
    },

    {
      key: "categoria",
      header: "Categoría",
      render: (promo) => promo.categoria,
    },

    {
      key: "tipo",
      header: "Beneficio",

      render: (promo) => (
        <div className={styles.cellInfo}>
          <strong>{tiposPromocion[promo.tipo]}</strong>
          <small>{formatBenefit(promo)}</small>
        </div>
      ),
    },

    {
      key: "vigencia",
      header: "Vigencia",

      render: (promo) => (
        <div className={styles.cellInfo}>
          <span className={styles.dateRange}>
            {formatDate(promo.vigente_desde)}
            {" – "}
            {formatDate(promo.vigente_hasta)}
          </span>

          <small data-vigencia={promo.vigencia}>
            {promo.vigencia === "VENCIDA"
              ? "Vencida"
              : promo.vigencia === "PROXIMA"
                ? "Próxima"
                : "Vigente"}
          </small>
        </div>
      ),
    },

    {
      key: "activo",
      header: "Estado",

      render: (promo) => (
        <StatusBadge
          status={promo.activo ? "ACTIVA" : "INACTIVA"}
        />
      ),
    },

    {
      key: "acciones",
      header: "Acciones",
      align: "right",

      render: (promo) => (
        <div className={styles.actions}>
          <Button
            variant="ghost"
            title="Consultar historial"
            aria-label={`Historial de ${promo.nombre}`}
            onClick={() => setHistorial(promo)}
          >
            <History size={18} />
          </Button>

          <Button
            variant="ghost"
            title="Editar promoción"
            aria-label={`Editar ${promo.nombre}`}
            onClick={() => {
              setMensaje("");
              setFormulario(promo);
            }}
          >
            <Pencil size={17} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1>Promociones</h1>

          <p>
            Administra las ofertas, descuentos y precios especiales.
          </p>
        </div>

        <Button
          onClick={() => {
            setMensaje("");
            setFormulario("nueva");
          }}
        >
          <Plus size={19} />
          Nueva promoción
        </Button>
      </div>

      {mensaje && (
        <div
          className={styles.success}
          role="status"
        >
          <CheckCircle2 size={19} />
          {mensaje}
        </div>
      )}

      <section className={styles.card}>
        <div className={styles.filters}>
          <div className={styles.filterTitle}>
            <SlidersHorizontal size={17} />
            Filtros
          </div>

          <select
            aria-label="Filtrar por categoría"
            value={filtros.categoria}
            onChange={(event) =>
              cambiarFiltro(
                "categoria",
                event.target.value,
              )
            }
          >
            <option value="">Categoría</option>

            {categorias.map((categoria) => (
              <option
                key={categoria}
                value={categoria}
              >
                {categoria}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por tipo"
            value={filtros.tipo}
            onChange={(event) =>
              cambiarFiltro("tipo", event.target.value)
            }
          >
            <option value="">Tipo de promoción</option>

            {Object.entries(tiposPromocion).map(
              ([key, value]) => (
                <option key={key} value={key}>
                  {value}
                </option>
              ),
            )}
          </select>

          <select
            aria-label="Filtrar por estado"
            value={filtros.activo}
            onChange={(event) =>
              cambiarFiltro("activo", event.target.value)
            }
          >
            <option value="">Estado</option>
            <option value="true">Activa</option>
            <option value="false">Inactiva</option>
          </select>

          <select
            aria-label="Filtrar por vigencia"
            value={filtros.vigencia}
            onChange={(event) =>
              cambiarFiltro(
                "vigencia",
                event.target.value,
              )
            }
          >
            <option value="">Vigencia</option>
            <option value="VIGENTE">Vigente</option>
            <option value="VENCIDA">Vencida</option>
            <option value="PROXIMA">Próxima</option>
          </select>

          <Button
            variant="ghost"
            onClick={limpiarFiltros}
            disabled={!Object.values(filtros).some(Boolean)}
          >
            <RotateCcw size={16} />
            Limpiar
          </Button>
        </div>

        {error ? (
          <div className={styles.error} role="alert">
            {getErrorMessage(error)}

            <Button
              variant="secondary"
              onClick={() => void mutate()}
            >
              Reintentar
            </Button>
          </div>
        ) : (
          <>
            <DataTable<Promocion>
              caption="Listado de promociones"
              columns={columns}
              data={data?.promociones ?? []}
              loading={isLoading}
              rowKey={(promo) => promo.id}
              emptyMessage="No hay promociones que coincidan con los filtros."
            />

            {data && (
              <Pagination
                pagination={data.paginacion}
                onPageChange={setPagina}
                onSizeChange={(size) => {
                  setTamanoPagina(size);
                  setPagina(1);
                }}
              />
            )}
          </>
        )}
      </section>

      {formulario && (
        <PromocionForm
          promocion={
            formulario === "nueva"
              ? null
              : formulario
          }
          onClose={() => setFormulario(null)}
          onSuccess={guardarExitoso}
        />
      )}

      {historial && (
        <Historial
          promocion={historial}
          onClose={() => setHistorial(null)}
        />
      )}
    </>
  );
}