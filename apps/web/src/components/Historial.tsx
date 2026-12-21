"use client";

import useSWR from "swr";

import {
  History,
  ArrowRight,
} from "lucide-react";

import {
  Button,
  StatusBadge,
} from "@promociones/ui-kit";

import {
  apiFetch,
  getErrorMessage,
} from "@/lib/api";

import {
  formatDateTime,
  formatDate,
  formatBenefit,
  tiposPromocion,
} from "@/lib/format";

import type {
  HistorialPromocion,
  Promocion,
} from "@/types/frontend.types";

import Modal from "./Modal";

import styles from "./console.module.css";

interface Props {
  promocion: Promocion;
  onClose: () => void;
}

function obtenerCampos(
  promocion: Promocion,
): Record<string, string> {
  return {
    Código: promocion.codigo,
    Nombre: promocion.nombre,
    Categoría: promocion.categoria,
    Tipo: tiposPromocion[promocion.tipo],
    Beneficio: formatBenefit(promocion),
    Desde: formatDate(promocion.vigente_desde),
    Hasta: formatDate(promocion.vigente_hasta),
    Estado: promocion.activo ? "Activa" : "Inactiva",
  };
}

export default function Historial({
  promocion,
  onClose,
}: Props) {
  const {
    data,
    error,
    isLoading,
    mutate,
  } = useSWR<HistorialPromocion[]>(
    `promociones/${promocion.id}/historial`,
    (url: string) =>
      apiFetch<HistorialPromocion[]>(url),
    {
      shouldRetryOnError: false,
    },
  );

  return (
    <Modal
      title="Historial de cambios"
      description={promocion.nombre}
      onClose={onClose}
    >
      <div className={styles.modalBody}>
        {isLoading && <p>Cargando historial...</p>}

        {error && (
          <div className={styles.error} role="alert">
            {getErrorMessage(error)}

            <Button
              variant="secondary"
              onClick={() => void mutate()}
            >
              Reintentar
            </Button>
          </div>
        )}

        {data?.length === 0 && (
          <p>Esta promoción no tiene cambios registrados.</p>
        )}

        {data?.map((registro) => {
          const anteriores = registro.valores_anteriores
            ? obtenerCampos(registro.valores_anteriores)
            : {};

          const nuevos = obtenerCampos(
            registro.valores_nuevos,
          );

          const cambios = Object.entries(nuevos).filter(
            ([campo, valor]) =>
              anteriores[campo] !== valor,
          );

          return (
            <article
              key={registro.id}
              className={styles.historyItem}
            >
              <div className={styles.historyHeader}>
                <History size={18} />

                <strong>
                  {registro.operacion === "CREAR"
                    ? "Promoción creada"
                    : "Promoción modificada"}
                </strong>

                <StatusBadge
                  status={
                    registro.valores_nuevos.activo
                      ? "ACTIVA"
                      : "INACTIVA"
                  }
                />
              </div>

              <p className={styles.historyMeta}>
                {registro.usuario}
                {" · "}
                {formatDateTime(registro.fecha)}
              </p>

              {cambios.map(([campo, valor]) => (
                <div
                  key={campo}
                  className={styles.historyChange}
                >
                  <strong>{campo}</strong>

                  <div>
                    {anteriores[campo] && (
                      <>
                        <del>{anteriores[campo]}</del>

                        <ArrowRight
                          size={15}
                          aria-label="Cambió a"
                        />
                      </>
                    )}

                    <span>{valor}</span>
                  </div>
                </div>
              ))}

              {cambios.length === 0 && (
                <small>Sin cambios en los campos visibles.</small>
              )}
            </article>
          );
        })}
      </div>

      <div className={styles.modalFooter}>
        <Button
          variant="secondary"
          onClick={onClose}
        >
          Cerrar
        </Button>
      </div>
    </Modal>
  );
}