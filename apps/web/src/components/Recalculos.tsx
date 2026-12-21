"use client";

import {
  useState,
  useRef,
} from "react";

import useSWR from "swr";

import {
  Play,
  RefreshCw,
  Clock3,
  Package,
  UserRound,
  CheckCircle2,
  AlertTriangle,
  Activity,
} from "lucide-react";

import {
  Button,
  StatusBadge,
  DataTable,
  type Column,
} from "@promociones/ui-kit";

import {
  apiFetch,
  apiPost,
  getErrorMessage,
} from "@/lib/api";

import {
  formatDateTime,
  formatDuration,
} from "@/lib/format";

import type {
  Recalculo,
  RecalculosResponse,
  ResultadoRecalculo,
} from "@/types/frontend.types";

import Modal from "./Modal";
import Pagination from "./Pagination";

import styles from "./console.module.css";

export default function Recalculos() {
  const [pagina, setPagina] = useState(1);

  const [tamanoPagina, setTamanoPagina] =
    useState(10);

  const [confirmacion, setConfirmacion] =
    useState(false);

  const [iniciando, setIniciando] =
    useState(false);

  const [mensajeError, setMensajeError] =
    useState("");

  const [resultado, setResultado] =
    useState<Recalculo | null>(null);

  const [idSeguimiento, setIdSeguimiento] =
    useState<number | null>(null);

  const idFinalizado = useRef<number | null>(null);

  const {
    data: historial,
    error: errorHistorial,
    isLoading,
    mutate: actualizarHistorial,
  } = useSWR<RecalculosResponse>(
    `recalculos?pagina=${pagina}&tamano_pagina=${tamanoPagina}`,
    (url: string) =>
      apiFetch<RecalculosResponse>(url),
    {
      shouldRetryOnError: false,
    },
  );

  const {
    data: activo,
    error: errorActivo,
    mutate: actualizarActivo,
    isLoading: buscandoActivo,
  } = useSWR<Recalculo | null>(
    "recalculos/activo",
    (url: string) =>
      apiFetch<Recalculo | null>(url),
    {
      refreshInterval: (value) =>
        value ? 2000 : 10000,

      dedupingInterval: 1000,

      revalidateOnFocus: true,

      onSuccess: (value) => {
        if (value) {
          setIdSeguimiento(value.id);
        }
      },
    },
  );

  const {
    data: seguimiento,
    error: errorSeguimiento,
  } = useSWR<Recalculo>(
    idSeguimiento
      ? `recalculos/${idSeguimiento}`
      : null,

    (url: string) => apiFetch<Recalculo>(url),

    {
      refreshInterval: (value) => {
        if (
          value?.estado === "OK" ||
          value?.estado === "ERROR"
        ) {
          return 0;
        }

        return 2000;
      },

      dedupingInterval: 1000,

      onSuccess: (value) => {
        const finalizado =
          value.estado === "OK" ||
          value.estado === "ERROR";

        if (
          finalizado &&
          idFinalizado.current !== value.id
        ) {
          idFinalizado.current = value.id;

          setResultado(value);

          setIdSeguimiento(null);

          void actualizarActivo();

          void actualizarHistorial();
        }
      },
    },
  );

  const ejecucion =
    seguimiento?.id === idSeguimiento
      ? seguimiento
      : activo;

  const enProceso =
    iniciando ||
    idSeguimiento !== null ||
    Boolean(activo);

  async function iniciar() {
    setIniciando(true);
    setMensajeError("");
    setResultado(null);

    try {
      const nueva =
        await apiPost<ResultadoRecalculo>(
          "recalculos",
          {
            confirmar: true,
          },
        );

      setIdSeguimiento(nueva.id);

      setConfirmacion(false);

      setPagina(1);

      await Promise.all([
        actualizarActivo(),
        actualizarHistorial(),
      ]);
    } catch (error) {
      setMensajeError(getErrorMessage(error));

      setConfirmacion(false);

      void actualizarActivo();
    } finally {
      setIniciando(false);
    }
  }

  const columns: Column<Recalculo>[] = [
    {
      key: "id",
      header: "Ejecución",

      render: (row) => (
        <strong>#{row.id}</strong>
      ),
    },

    {
      key: "inicio",
      header: "Fecha de inicio",

      render: (row) =>
        formatDateTime(row.inicio),
    },

    {
      key: "iniciado_por",
      header: "Usuario",

      render: (row) => row.iniciado_por,
    },

    {
      key: "estado",
      header: "Estado",

      render: (row) => (
        <StatusBadge status={row.estado} />
      ),
    },

    {
      key: "progreso",
      header: "Progreso",

      render: (row) => (
        <div className={styles.miniProgress}>
          <progress
            value={row.progreso}
            max={100}
            aria-label={`Progreso de ejecución ${row.id}`}
          />

          <span>{row.progreso}%</span>
        </div>
      ),
    },

    {
      key: "productos",
      header: "Productos",

      render: (row) =>
        row.productos_procesados.toLocaleString(
          "es-CO",
        ),
    },

    {
      key: "duracion",
      header: "Duración",

      render: (row) =>
        formatDuration(row.duracion_segundos),
    },

    {
      key: "mensaje",
      header: "Resultado",

      render: (row) => (
        <span className={styles.resultMessage}>
          {row.mensaje ?? "Sin mensaje"}
        </span>
      ),
    },
  ];

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1>Recálculo de precios</h1>

          <p>
            Inicia y supervisa la actualización de precios
            de todas las tiendas.
          </p>
        </div>

        <Button
          onClick={() => setConfirmacion(true)}
          disabled={
            enProceso ||
            buscandoActivo ||
            Boolean(errorActivo)
          }
        >
          {enProceso ? (
            <RefreshCw size={18} />
          ) : (
            <Play size={18} />
          )}

          {enProceso
            ? "Proceso en curso"
            : "Iniciar recálculo"}
        </Button>
      </div>

      {mensajeError && (
        <div
          className={styles.error}
          role="alert"
        >
          <AlertTriangle size={18} />
          {mensajeError}
        </div>
      )}

      {(errorActivo || errorSeguimiento) && (
        <div className={styles.error} role="alert">
          No se pudo consultar el estado del proceso.

          <Button
            variant="secondary"
            onClick={() => void actualizarActivo()}
          >
            Reintentar
          </Button>
        </div>
      )}

      <section className={styles.processCard}>
        <div className={styles.processHeader}>
          <div className={styles.processTitle}>
            <div className={styles.processIcon}>
              <Activity size={24} />
            </div>

            <div>
              <h2>
                {ejecucion
                  ? `Ejecución #${ejecucion.id}`
                  : "Estado del proceso"}
              </h2>

              <p>
                {ejecucion
                  ? "Actualización de precios en tiempo real"
                  : "Servicio de actualización de precios"}
              </p>
            </div>
          </div>

          {ejecucion && (
            <StatusBadge status={ejecucion.estado} />
          )}
        </div>

        <div
          aria-live="polite"
          aria-atomic="true"
        >
          {ejecucion ? (
            <>
              <div className={styles.progressInfo}>
                <span>
                  {ejecucion.mensaje ??
                    "Procesando productos"}
                </span>

                <strong>{ejecucion.progreso}%</strong>
              </div>

              <progress
                className={styles.progressBar}
                value={ejecucion.progreso}
                max={100}
                aria-label="Progreso del recálculo"
              />

              <div className={styles.stats}>
                <div>
                  <Package size={20} />

                  <small>Productos procesados</small>

                  <strong>
                    {ejecucion.productos_procesados.toLocaleString(
                      "es-CO",
                    )}
                  </strong>
                </div>

                <div>
                  <Clock3 size={20} />

                  <small>Tiempo transcurrido</small>

                  <strong>
                    {formatDuration(
                      ejecucion.duracion_segundos ?? 0,
                    )}
                  </strong>
                </div>

                <div>
                  <UserRound size={20} />

                  <small>Iniciado por</small>

                  <strong>
                    {ejecucion.iniciado_por}
                  </strong>
                </div>
              </div>
            </>
          ) : resultado ? (
            <div
              className={
                resultado.estado === "OK"
                  ? styles.success
                  : styles.error
              }
            >
              {resultado.estado === "OK" ? (
                <CheckCircle2 size={20} />
              ) : (
                <AlertTriangle size={20} />
              )}

              <div>
                <strong>
                  Ejecución #{resultado.id}
                </strong>

                <p>{resultado.mensaje}</p>

                <p>
                  {resultado.productos_procesados.toLocaleString(
                    "es-CO",
                  )}{" "}
                  productos procesados ·{" "}
                  {formatDuration(
                    resultado.duracion_segundos,
                  )}
                </p>
              </div>
            </div>
          ) : (
            <div className={styles.idle}>
              <CheckCircle2 size={22} />

              <div>
                <strong>
                  {buscandoActivo
                    ? "Consultando estado..."
                    : enProceso
                      ? "Preparando ejecución..."
                      : errorActivo
                        ? "Estado no disponible"
                        : "Sistema disponible"}
                </strong>

                <p>
                  {enProceso
                    ? "Esperando el inicio del proceso."
                    : "El historial conserva las ejecuciones anteriores."}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Historial de ejecuciones</h2>

            <p>
              Consulta el resultado de los procesos anteriores.
            </p>
          </div>

          <Button
            variant="secondary"
            onClick={() => {
              void actualizarHistorial();
              void actualizarActivo();
            }}
          >
            <RefreshCw size={16} />
            Actualizar
          </Button>
        </div>

        {errorHistorial ? (
          <div className={styles.error} role="alert">
            {getErrorMessage(errorHistorial)}
          </div>
        ) : (
          <>
            <DataTable<Recalculo>
              caption="Historial de ejecuciones"
              columns={columns}
              data={
                historial?.ejecuciones.map((row) =>
                  row.id === ejecucion?.id
                    ? ejecucion
                    : row,
                ) ?? []
              }
              loading={isLoading}
              rowKey={(row) => row.id}
              emptyMessage="Todavía no hay ejecuciones registradas."
            />

            {historial && (
              <Pagination
                pagination={historial.paginacion}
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

      {confirmacion && (
        <Modal
          title="Confirmar recálculo"
          description="Actualización global de precios"
          onClose={() => setConfirmacion(false)}
          locked={iniciando}
        >
          <div className={styles.modalBody}>
            <p className={styles.confirmation}>
              ¿Estás seguro de que deseas iniciar el
              recálculo de precios en todas las tiendas?
            </p>

            <div className={styles.warning}>
              El proceso tardará aproximadamente 60 segundos.
              Durante este tiempo no podrás iniciar otra
              ejecución.
            </div>
          </div>

          <div className={styles.modalFooter}>
            <Button
              variant="secondary"
              onClick={() => setConfirmacion(false)}
              disabled={iniciando}
            >
              Cancelar
            </Button>

            <Button
              onClick={iniciar}
              loading={iniciando}
            >
              <Play size={17} />
              Confirmar e iniciar
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}