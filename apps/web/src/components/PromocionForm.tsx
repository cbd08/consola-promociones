"use client";

import { useState } from "react";

import {
  useForm,
  useWatch,
} from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  Save,
  AlertTriangle,
} from "lucide-react";

import { Button } from "@promociones/ui-kit";

import {
  promocionSchema,
  type PromocionInput,
} from "@/schemas/promocion.schema";

import {
  apiFetch,
  apiPost,
  apiPut,
  ApiClientError,
  getErrorMessage,
} from "@/lib/api";

import {
  categorias,
  tiposPromocion,
} from "@/lib/format";

import type {
  Promocion,
} from "@/types/frontend.types";

import Modal from "./Modal";

import styles from "./console.module.css";

interface Props {
  promocion: Promocion | null;
  onClose: () => void;
  onSuccess: () => void;
}

function obtenerValores(
  promocion: Promocion,
): PromocionInput {
  return {
    codigo: promocion.codigo,
    nombre: promocion.nombre,
    categoria: promocion.categoria,
    tipo: promocion.tipo,
    parametros: promocion.parametros,
    vigente_desde: promocion.vigente_desde,
    vigente_hasta: promocion.vigente_hasta,
    activo: promocion.activo,
  } as PromocionInput;
}

export default function PromocionForm({
  promocion,
  onClose,
  onSuccess,
}: Props) {
  const [version, setVersion] = useState(
    promocion?.version,
  );

  const [mensajeError, setMensajeError] =
    useState("");

  const [conflicto, setConflicto] =
    useState(false);

  const [recargando, setRecargando] =
    useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    getFieldState,
    formState,
  } = useForm<PromocionInput>({
    resolver: zodResolver(promocionSchema),

    shouldUnregister: true,

    defaultValues: promocion
      ? obtenerValores(promocion)
      : {
          codigo: "",
          nombre: "",
          categoria: "",
          tipo: "PORCENTAJE",
          vigente_desde: new Date()
            .toISOString()
            .slice(0, 10),
          vigente_hasta: "",
          activo: true,
        },
  });

  const tipo = useWatch({
    control,
    name: "tipo",
  });

  const { isSubmitting } = formState;

  const numericOptions = {
    setValueAs: (value: unknown) =>
      value === "" || value == null
        ? undefined
        : Number(value),
  };

  function errorCampo(
    campo: Parameters<typeof getFieldState>[0],
    mensaje: string,
  ) {
    const field = getFieldState(campo, formState);

    return field.error ? (
      <small
        className={styles.fieldError}
        role="alert"
      >
        {mensaje}
      </small>
    ) : null;
  }

  async function guardar(data: PromocionInput) {
    setMensajeError("");

    try {
      if (promocion) {
        await apiPut(
          `promociones/${promocion.id}`,
          {
            version,
            promocion: data,
          },
        );
      } else {
        await apiPost("promociones", data);
      }

      onSuccess();
    } catch (error) {
      if (
        error instanceof ApiClientError &&
        error.code === "VERSION_CONFLICT"
      ) {
        setConflicto(true);
      }

      setMensajeError(getErrorMessage(error));
    }
  }

  async function recargarPromocion() {
    if (!promocion) return;

    setRecargando(true);

    try {
      const actualizada =
        await apiFetch<Promocion>(
          `promociones/${promocion.id}`,
        );

      reset(obtenerValores(actualizada));

      setVersion(actualizada.version);

      setConflicto(false);

      setMensajeError("");
    } catch (error) {
      setMensajeError(getErrorMessage(error));
    } finally {
      setRecargando(false);
    }
  }

  return (
    <Modal
      title={
        promocion
          ? "Editar promoción"
          : "Nueva promoción"
      }
      description="Completa la información y configura el beneficio."
      onClose={onClose}
      locked={isSubmitting || recargando}
    >
      <form
        onSubmit={handleSubmit(guardar)}
        noValidate
      >
        <div className={styles.modalBody}>
          <div className={styles.formGrid}>
            <label>
              Código

              <input
                {...register("codigo")}
                placeholder="PROM-021"
                maxLength={50}
                required
              />

              {errorCampo(
                "codigo",
                "Ingresa el código.",
              )}
            </label>

            <label>
              Categoría

              <select
                {...register("categoria")}
                required
              >
                <option value="">
                  Seleccionar categoría
                </option>

                {Array.from(
                  new Set([
                    ...categorias,
                    ...(promocion
                      ? [promocion.categoria]
                      : []),
                  ]),
                ).map((categoria) => (
                  <option
                    key={categoria}
                    value={categoria}
                  >
                    {categoria}
                  </option>
                ))}
              </select>

              {errorCampo(
                "categoria",
                "Selecciona una categoría.",
              )}
            </label>

            <label className={styles.fullWidth}>
              Nombre de la promoción

              <input
                {...register("nombre")}
                placeholder="Ej. Descuento en televisores"
                maxLength={150}
                required
              />

              {errorCampo(
                "nombre",
                "Ingresa el nombre.",
              )}
            </label>

            <label className={styles.fullWidth}>
              Tipo de promoción

              <select {...register("tipo")}>
                {Object.entries(tiposPromocion).map(
                  ([key, value]) => (
                    <option key={key} value={key}>
                      {value}
                    </option>
                  ),
                )}
              </select>
            </label>

            {tipo === "PORCENTAJE" && (
              <>
                <label key="porcentaje">
                  Porcentaje (%)

                  <input
                    type="number"
                    min="1"
                    max="90"
                    step="any"
                    placeholder="20"
                    {...register(
                      "parametros.porcentaje",
                      numericOptions,
                    )}
                    required
                  />

                  {errorCampo(
                    "parametros.porcentaje",
                    "El porcentaje debe estar entre 1 y 90.",
                  )}
                </label>

                <label key="tope">
                  Tope de descuento (opcional)

                  <input
                    type="number"
                    step="any"
                    placeholder="150000"
                    {...register(
                      "parametros.tope",
                      numericOptions,
                    )}
                  />

                  {errorCampo(
                    "parametros.tope",
                    "El tope debe ser mayor que cero.",
                  )}
                </label>
              </>
            )}

            {tipo === "MONTO_FIJO" && (
              <>
                <label key="monto">
                  Monto de descuento ($)

                  <input
                    type="number"
                    step="any"
                    {...register(
                      "parametros.monto",
                      numericOptions,
                    )}
                    required
                  />

                  {errorCampo(
                    "parametros.monto",
                    "Ingresa un monto positivo.",
                  )}
                </label>

                <label key="compraMinima">
                  Compra mínima ($)

                  <input
                    type="number"
                    step="any"
                    {...register(
                      "parametros.compraMinima",
                      numericOptions,
                    )}
                    required
                  />

                  {errorCampo(
                    "parametros.compraMinima",
                    "La compra mínima debe ser igual o mayor a cero.",
                  )}
                </label>
              </>
            )}

            {tipo === "DOS_POR_UNO" && (
              <label
                key="producto"
                className={styles.fullWidth}
              >
                Producto

                <input
                  {...register("parametros.producto")}
                  placeholder="Nombre o código del producto"
                  maxLength={200}
                  required
                />

                {errorCampo(
                  "parametros.producto",
                  "El producto es obligatorio.",
                )}
              </label>
            )}

            {tipo === "PRECIO_ESPECIAL" && (
              <label
                key="precio"
                className={styles.fullWidth}
              >
                Precio especial ($)

                <input
                  type="number"
                  step="any"
                  {...register(
                    "parametros.precio",
                    numericOptions,
                  )}
                  required
                />

                {errorCampo(
                  "parametros.precio",
                  "El precio debe ser positivo.",
                )}
              </label>
            )}

            <label>
              Fecha de inicio

              <input
                type="date"
                {...register("vigente_desde")}
                required
              />

              {errorCampo(
                "vigente_desde",
                "Selecciona la fecha inicial.",
              )}
            </label>

            <label>
              Fecha de finalización

              <input
                type="date"
                {...register("vigente_hasta")}
                required
              />

              {errorCampo(
                "vigente_hasta",
                "Selecciona una fecha igual o posterior al inicio.",
              )}
            </label>

            <label className={styles.checkbox}>
              <input
                type="checkbox"
                {...register("activo")}
              />

              Promoción activa
            </label>
          </div>

          {mensajeError && (
            <div
              className={styles.error}
              role="alert"
            >
              <AlertTriangle size={19} />

              <span>{mensajeError}</span>
            </div>
          )}

          {conflicto && (
            <Button
              variant="secondary"
              onClick={recargarPromocion}
              loading={recargando}
            >
              Descartar cambios y recargar
            </Button>
          )}
        </div>

        <div className={styles.modalFooter}>
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting || recargando}
          >
            Cancelar
          </Button>

          <Button
            type="submit"
            loading={isSubmitting}
            disabled={conflicto || recargando}
          >
            <Save size={17} />

            {promocion
              ? "Guardar cambios"
              : "Crear promoción"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}