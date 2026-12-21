import { getConnection } from "@/server/database/connection";

export const runtime = "nodejs";

export async function GET() {
  try {
    const pool = await getConnection();

    const result = await pool.request().query<{ ok: number }>("SELECT 1 AS ok");

    return Response.json(
      {
        success: true,
        message: "Conexión con SQL Server exitosa",
        database: result.recordset[0].ok === 1,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("Error de conexión:", error);

    return Response.json(
      {
        success: false,
        message: "No se pudo conectar con la base de datos",
      },
      { status: 503 },
    );
  }
}
