USE PromocionesDB;
GO

SET ANSI_NULLS ON;
GO

SET QUOTED_IDENTIFIER ON;
GO

-- =====================================================
-- PROCEDIMIENTO: usp_promocion_guardar
-- Crea o actualiza promociones con auditoría
-- y control de concurrencia optimista.
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_promocion_guardar
    @codigo NVARCHAR(50),
    @nombre NVARCHAR(150),
    @categoria NVARCHAR(100),
    @tipo VARCHAR(30),
    @parametros NVARCHAR(MAX),
    @vigente_desde DATE,
    @vigente_hasta DATE,
    @activo BIT,
    @usuario NVARCHAR(100),
    @id INT = NULL OUTPUT,
    @version_esperada BINARY(8) = NULL
AS
BEGIN

    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @valores_anteriores NVARCHAR(MAX) = NULL;
    DECLARE @valores_nuevos NVARCHAR(MAX);
    DECLARE @operacion VARCHAR(20);

    DECLARE @transaccion_propia BIT =
        CASE WHEN @@TRANCOUNT = 0 THEN 1 ELSE 0 END;

    BEGIN TRY

        -- Validaciones generales

        IF NULLIF(TRIM(@codigo), N'') IS NULL
            THROW 50001, N'El código es obligatorio.', 1;

        IF NULLIF(TRIM(@nombre), N'') IS NULL
            THROW 50002, N'El nombre es obligatorio.', 1;

        IF NULLIF(TRIM(@categoria), N'') IS NULL
            THROW 50003, N'La categoría es obligatoria.', 1;

        IF @vigente_desde IS NULL
            OR @vigente_hasta IS NULL
            OR @vigente_hasta < @vigente_desde
            THROW 50004, N'Las fechas de vigencia son inválidas.', 1;

        IF ISNULL(ISJSON(@parametros, OBJECT), 0) <> 1
            THROW 50005, N'Los parámetros deben ser un objeto JSON válido.', 1;

        IF @id IS NOT NULL AND @version_esperada IS NULL
            THROW 50006, N'La versión es obligatoria para actualizar.', 1;

        IF NULLIF(TRIM(@usuario), N'') IS NULL
            THROW 50009, N'El usuario es obligatorio.', 1;

        IF @tipo IS NULL OR @tipo NOT IN
        (
            'PORCENTAJE',
            'MONTO_FIJO',
            'DOS_POR_UNO',
            'PRECIO_ESPECIAL'
        )
            THROW 50010, N'El tipo de promoción es inválido.', 1;

        IF @activo IS NULL
            THROW 50011, N'El estado es obligatorio.', 1;

        -- Validaciones según el tipo de promoción

        IF @tipo = 'PORCENTAJE'
        BEGIN

            DECLARE @porcentaje DECIMAL(19,4) =
                TRY_CONVERT(
                    DECIMAL(19,4),
                    JSON_VALUE(@parametros, '$.porcentaje')
                );

            DECLARE @tope DECIMAL(19,4) =
                TRY_CONVERT(
                    DECIMAL(19,4),
                    JSON_VALUE(@parametros, '$.tope')
                );

            IF @porcentaje IS NULL
                OR @porcentaje < 1
                OR @porcentaje > 90
                THROW 50012, N'El porcentaje debe estar entre 1 y 90.', 1;

            IF JSON_VALUE(@parametros, '$.tope') IS NOT NULL
                AND (@tope IS NULL OR @tope <= 0)
                THROW 50013, N'El tope debe ser mayor que cero.', 1;

        END;

        IF @tipo = 'MONTO_FIJO'
        BEGIN

            DECLARE @monto DECIMAL(19,4) =
                TRY_CONVERT(
                    DECIMAL(19,4),
                    JSON_VALUE(@parametros, '$.monto')
                );

            DECLARE @compra_minima DECIMAL(19,4) =
                TRY_CONVERT(
                    DECIMAL(19,4),
                    JSON_VALUE(@parametros, '$.compraMinima')
                );

            IF @monto IS NULL OR @monto <= 0
                THROW 50014, N'El monto debe ser mayor que cero.', 1;

            IF @compra_minima IS NULL OR @compra_minima < 0
                THROW 50015, N'La compra mínima es inválida.', 1;

        END;

        IF @tipo = 'DOS_POR_UNO'
        BEGIN

            IF NULLIF(
                TRIM(JSON_VALUE(@parametros, '$.producto')),
                N''
            ) IS NULL
                THROW 50016, N'El producto es obligatorio.', 1;

        END;

        IF @tipo = 'PRECIO_ESPECIAL'
        BEGIN

            DECLARE @precio DECIMAL(19,4) =
                TRY_CONVERT(
                    DECIMAL(19,4),
                    JSON_VALUE(@parametros, '$.precio')
                );

            IF @precio IS NULL OR @precio <= 0
                THROW 50017, N'El precio debe ser mayor que cero.', 1;

        END;

        -- Inicio de la transacción

        IF @transaccion_propia = 1
            BEGIN TRANSACTION;

        -- Crear promoción

        IF @id IS NULL
        BEGIN

            SET @operacion = 'CREAR';

            INSERT INTO dbo.promocion
            (
                codigo,
                nombre,
                categoria,
                tipo,
                parametros,
                vigente_desde,
                vigente_hasta,
                activo,
                actualizado_por
            )
            VALUES
            (
                TRIM(@codigo),
                TRIM(@nombre),
                TRIM(@categoria),
                @tipo,
                @parametros,
                @vigente_desde,
                @vigente_hasta,
                @activo,
                TRIM(@usuario)
            );

            SET @id = CONVERT(INT, SCOPE_IDENTITY());

        END
        ELSE
        BEGIN

            -- Actualizar promoción

            SET @operacion = 'ACTUALIZAR';

            -- Capturar los valores anteriores

            SET @valores_anteriores =
            (
                SELECT
                    id,
                    codigo,
                    nombre,
                    categoria,
                    tipo,
                    JSON_QUERY(parametros) AS parametros,
                    vigente_desde,
                    vigente_hasta,
                    activo,
                    actualizado_por,
                    actualizado_en,
                    CONVERT(VARCHAR(18), CONVERT(BINARY(8), version), 1) AS version
                FROM dbo.promocion WITH (UPDLOCK)
                WHERE id = @id
                FOR JSON PATH, WITHOUT_ARRAY_WRAPPER
            );

            IF @valores_anteriores IS NULL
                THROW 50007, N'La promoción no existe.', 1;

            -- Control de concurrencia mediante ROWVERSION

            UPDATE dbo.promocion
            SET
                codigo = TRIM(@codigo),
                nombre = TRIM(@nombre),
                categoria = TRIM(@categoria),
                tipo = @tipo,
                parametros = @parametros,
                vigente_desde = @vigente_desde,
                vigente_hasta = @vigente_hasta,
                activo = @activo,
                actualizado_por = TRIM(@usuario),
                actualizado_en = SYSUTCDATETIME()
            WHERE id = @id
              AND version = @version_esperada;

            IF @@ROWCOUNT = 0
                THROW 50008,
                    N'La promoción fue modificada por otro usuario.',
                    1;

        END;

        -- Capturar los valores nuevos

        SET @valores_nuevos =
        (
            SELECT
                id,
                codigo,
                nombre,
                categoria,
                tipo,
                JSON_QUERY(parametros) AS parametros,
                vigente_desde,
                vigente_hasta,
                activo,
                actualizado_por,
                actualizado_en,
                CONVERT(VARCHAR(18), CONVERT(BINARY(8), version), 1) AS version
            FROM dbo.promocion
            WHERE id = @id
            FOR JSON PATH, WITHOUT_ARRAY_WRAPPER
        );

        -- Registrar auditoría en la misma transacción

        INSERT INTO dbo.promocion_historial
        (
            promocion_id,
            valores_anteriores,
            valores_nuevos,
            usuario,
            operacion
        )
        VALUES
        (
            @id,
            @valores_anteriores,
            @valores_nuevos,
            TRIM(@usuario),
            @operacion
        );

        IF @transaccion_propia = 1
            COMMIT TRANSACTION;

        -- Respuesta para el backend

        SELECT
            @id AS id,
            @operacion AS operacion,
            JSON_VALUE(@valores_nuevos, '$.version') AS version;

    END TRY

    BEGIN CATCH

        IF @transaccion_propia = 1 AND XACT_STATE() <> 0
            ROLLBACK TRANSACTION;

        IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50018, N'Ya existe una promoción con ese código.', 1;

        THROW;

    END CATCH;

END;
GO


-- =====================================================
-- PROCEDIMIENTO: usp_promocion_obtener
-- Consulta una promoción por su identificador.
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_promocion_obtener
    @id INT
AS
BEGIN

    SET NOCOUNT ON;

    SELECT
        id,
        codigo,
        nombre,
        categoria,
        tipo,
        parametros,
        vigente_desde,
        vigente_hasta,
        activo,
        CONVERT(VARCHAR(18), CONVERT(BINARY(8), version), 1) AS version,
        actualizado_por,
        actualizado_en
    FROM dbo.promocion
    WHERE id = @id;

END;
GO


-- =====================================================
-- PROCEDIMIENTO: usp_promocion_listar
-- Listado con filtros y paginación en el servidor.
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_promocion_listar
    @categoria NVARCHAR(100) = NULL,
    @tipo VARCHAR(30) = NULL,
    @activo BIT = NULL,
    @vigencia VARCHAR(20) = NULL,
    @pagina INT = 1,
    @tamano_pagina INT = 10,
    @fecha_referencia DATE = NULL
AS
BEGIN

    SET NOCOUNT ON;

    -- Validar paginación

    IF @pagina IS NULL OR @pagina < 1
        THROW 50020, N'La página debe ser mayor o igual a 1.', 1;

    IF @tamano_pagina IS NULL
        OR @tamano_pagina < 1
        OR @tamano_pagina > 100
        THROW 50021, N'El tamaño de página debe estar entre 1 y 100.', 1;

    SET @categoria = NULLIF(TRIM(@categoria), N'');
    SET @tipo = NULLIF(TRIM(@tipo), '');
    SET @vigencia = NULLIF(TRIM(@vigencia), '');

    IF @vigencia IS NOT NULL
        AND @vigencia NOT IN ('VIGENTE', 'VENCIDA', 'PROXIMA')
        THROW 50022, N'El filtro de vigencia es inválido.', 1;

    DECLARE @hoy DATE = COALESCE(
        @fecha_referencia,
        CONVERT(DATE, SYSUTCDATETIME())
    );

    DECLARE @offset BIGINT =
        (CONVERT(BIGINT, @pagina) - 1) * @tamano_pagina;

    -- Obtener identificadores que cumplen los filtros

    SELECT
        p.id,
        p.actualizado_en
    INTO #promociones_filtradas
    FROM dbo.promocion AS p
    WHERE
        (@categoria IS NULL OR p.categoria = @categoria)
        AND (@tipo IS NULL OR p.tipo = @tipo)
        AND (@activo IS NULL OR p.activo = @activo)
        AND
        (
            @vigencia IS NULL

            OR
            (
                @vigencia = 'VIGENTE'
                AND @hoy BETWEEN p.vigente_desde
                AND p.vigente_hasta
            )

            OR
            (
                @vigencia = 'VENCIDA'
                AND p.vigente_hasta < @hoy
            )

            OR
            (
                @vigencia = 'PROXIMA'
                AND p.vigente_desde > @hoy
            )
        );

    -- Primer resultado: promociones de la página

    SELECT
        p.id,
        p.codigo,
        p.nombre,
        p.categoria,
        p.tipo,
        p.parametros,
        p.vigente_desde,
        p.vigente_hasta,
        p.activo,

        CASE
            WHEN p.vigente_desde > @hoy THEN 'PROXIMA'
            WHEN p.vigente_hasta < @hoy THEN 'VENCIDA'
            ELSE 'VIGENTE'
        END AS vigencia,

        CONVERT(VARCHAR(18), CONVERT(BINARY(8), p.version), 1) AS version,

        p.actualizado_por,
        p.actualizado_en

    FROM #promociones_filtradas AS f

    INNER JOIN dbo.promocion AS p
        ON p.id = f.id

    ORDER BY
        f.actualizado_en DESC,
        f.id DESC

    OFFSET @offset ROWS
    FETCH NEXT @tamano_pagina ROWS ONLY;

    -- Segundo resultado: información de paginación

    SELECT
        COUNT(*) AS total_registros,
        @pagina AS pagina,
        @tamano_pagina AS tamano_pagina,

        CONVERT(
            INT,
            CEILING(COUNT(*) * 1.0 / @tamano_pagina)
        ) AS total_paginas

    FROM #promociones_filtradas;

END;
GO


-- =====================================================
-- PROCEDIMIENTO: usp_promocion_historial
-- Consulta el historial de una promoción.
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_promocion_historial
    @promocion_id INT
AS
BEGIN

    SET NOCOUNT ON;

    SELECT
        h.id,
        h.promocion_id,
        h.valores_anteriores,
        h.valores_nuevos,
        h.usuario,
        h.fecha,
        h.operacion
    FROM dbo.promocion_historial AS h
    WHERE h.promocion_id = @promocion_id
    ORDER BY
        h.fecha DESC,
        h.id DESC;

END;
GO