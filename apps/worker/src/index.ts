import { setTimeout as esperar } from "node:timers/promises";

import { pool, sql, env } from "./database.js";

interface Ejecucion {
  id: number;
  estado: string;
  progreso: number;
  productos_procesados: number;
}

type Estado = "EN_CURSO" | "OK" | "ERROR";

let detener = false;

process.on("SIGINT", () => {
  detener = true;
});

process.on("SIGTERM", () => {
  detener = true;
});

// =====================================================
// Tomar una ejecución pendiente
// =====================================================

async function tomarPendiente(): Promise<Ejecucion | null> {
  const result = await pool.request().execute<Ejecucion>("dbo.usp_recalculo_tomar_pendiente");

  return result.recordset[0] ?? null;
}

// =====================================================
// Actualizar el estado del proceso
// =====================================================

async function actualizarEjecucion(
  id: number,
  estado: Estado,
  progreso: number,
  productos: number,
  mensaje: string,
) {
  await pool
    .request()

    .input("id", sql.Int, id)

    .input("estado", sql.VarChar(20), estado)

    .input("progreso", sql.Int, progreso)

    .input("productos_procesados", sql.Int, productos)

    .input("mensaje", sql.NVarChar(500), mensaje)

    .execute("dbo.usp_recalculo_actualizar");
}

// =====================================================
// Simular el proceso de recálculo
// =====================================================

async function procesarEjecucion(ejecucion: Ejecucion) {
  const duracion = env.WORKER_DURATION_SECONDS;

  const totalProductos = env.WORKER_TOTAL_PRODUCTS;

  // Una única decisión aleatoria por ejecución.

  const debeFallar = Math.random() < env.WORKER_FAILURE_RATE;

  const segundoFallo = Math.max(1, Math.floor(duracion * (0.3 + Math.random() * 0.6)));

  let progreso = 0;
  let productos = 0;

  console.log(`Iniciando ejecución #${ejecucion.id}`);

  try {
    for (let segundo = 1; segundo <= duracion; segundo++) {
      await esperar(1000);

      if (detener) {
        await actualizarEjecucion(
          ejecucion.id,
          "ERROR",
          progreso,
          productos,
          "Ejecución interrumpida por cierre del worker.",
        );

        return;
      }

      progreso = Math.floor((segundo / duracion) * 100);

      productos = Math.floor((segundo / duracion) * totalProductos);

      // Simulación de un fallo del proceso externo.

      if (debeFallar && segundo >= segundoFallo) {
        await actualizarEjecucion(
          ejecucion.id,
          "ERROR",
          progreso,
          productos,
          "Error simulado al recalcular los precios.",
        );

        console.log(`Ejecución #${ejecucion.id} finalizada con error`);

        return;
      }

      const finalizado = segundo === duracion;

      await actualizarEjecucion(
        ejecucion.id,

        finalizado ? "OK" : "EN_CURSO",

        progreso,

        productos,

        finalizado ? "Recálculo completado exitosamente." : `Procesando productos: ${progreso}%`,
      );

      console.log(`Ejecución #${ejecucion.id} | ${progreso}% | ${productos} productos`);
    }
  } catch (error) {
    console.error(`Error procesando la ejecución #${ejecucion.id}`, error);

    try {
      await actualizarEjecucion(
        ejecucion.id,
        "ERROR",
        progreso,
        productos,
        "Error inesperado durante el procesamiento.",
      );
    } catch (updateError) {
      console.error("No fue posible registrar el fallo en SQL Server", updateError);
    }
  }
}

// =====================================================
// Ciclo principal del worker
// =====================================================

async function main() {
  await pool.connect();

  console.log("Worker conectado a SQL Server");

  console.log("Esperando ejecuciones pendientes...");

  try {
    while (!detener) {
      try {
        const ejecucion = await tomarPendiente();

        if (ejecucion) {
          await procesarEjecucion(ejecucion);
        }
      } catch (error) {
        console.error("Error consultando ejecuciones:", error);
      }

      if (!detener) {
        await esperar(env.WORKER_POLL_INTERVAL_MS);
      }
    }
  } finally {
    await pool.close();

    console.log("Worker detenido");
  }
}

main().catch((error) => {
  console.error("Error al iniciar el worker:", error);
  process.exitCode = 1;
});
