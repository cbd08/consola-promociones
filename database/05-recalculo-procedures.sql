USE PromocionesDB;
GO

SET ANSI_NULLS ON;
GO

SET QUOTED_IDENTIFIER ON;
GO

-- =====================================================
-- PROCEDIMIENTO: usp_recalculo_iniciar
-- Registra una ejecución pendiente.
-- El índice único impide ejecuciones simultáneas.
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_recalculo_iniciar
    @iniciado_por NVARCHAR(100)
AS
BEGIN

    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    IF NULLIF(TRIM(@iniciado_por), N'') IS NULL
        THROW 51001, N'El usuario es obligatorio.', 1;

    BEGIN TRY

        INSERT INTO dbo.recalculo_ejecucion
        (
            estado,
            progreso,
            iniciado_por,
            productos_procesados,
            mensaje
        )
        VALUES
        (
            'PENDIENTE',
            0,
            TRIM(@iniciado_por),
            0,
            N'Ejecución pendiente de procesamiento.'
        );

        DECLARE @id INT =
            CONVERT(INT, SCOPE_IDENTITY());

        SELECT
            @id AS id,
            'PENDIENTE' AS estado,
            N'Recálculo registrado correctamente.' AS mensaje;

    END TRY

    BEGIN CATCH

        -- El índice único filtrado rechaza otra ejecución activa.

        IF ERROR_NUMBER() IN (2601, 2627)
            THROW 51002,
                N'Ya existe un recálculo pendiente o en curso.',
                1;

        THROW;

    END CATCH;

END;
GO


-- =====================================================
-- PROCEDIMIENTO: usp_recalculo_tomar_pendiente
-- El worker toma una ejecución pendiente.
-- La actualización y la obtención son atómicas.
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_recalculo_tomar_pendiente
AS
BEGIN

    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    UPDATE TOP (1) dbo.recalculo_ejecucion

    SET
        estado = 'EN_CURSO',
        mensaje = N'Iniciando el recálculo de precios.'

    OUTPUT
        INSERTED.id,
        INSERTED.estado,
        INSERTED.progreso,
        INSERTED.iniciado_por,
        INSERTED.inicio,
        INSERTED.fin,
        INSERTED.productos_procesados,
        INSERTED.mensaje

    WHERE estado = 'PENDIENTE';

END;
GO


-- =====================================================
-- PROCEDIMIENTO: usp_recalculo_actualizar
-- Actualiza el progreso o finaliza una ejecución.
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_recalculo_actualizar
    @id INT,
    @estado VARCHAR(20),
    @progreso INT,
    @productos_procesados INT,
    @mensaje NVARCHAR(500) = NULL
AS
BEGIN

    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    -- Validaciones

    IF @estado IS NULL
        OR @estado NOT IN ('EN_CURSO', 'OK', 'ERROR')
        THROW 51003, N'El estado de ejecución es inválido.', 1;

    IF @progreso IS NULL
        OR @progreso < 0
        OR @progreso > 100
        THROW 51004, N'El progreso debe estar entre 0 y 100.', 1;

    IF @productos_procesados IS NULL
        OR @productos_procesados < 0
        THROW 51005, N'La cantidad de productos es inválida.', 1;

    IF @estado = 'OK' AND @progreso <> 100
        THROW 51006,
            N'Una ejecución exitosa debe alcanzar el 100%.',
            1;

    -- Actualización del proceso

    UPDATE dbo.recalculo_ejecucion

    SET
        estado = @estado,

        progreso = @progreso,

        productos_procesados = @productos_procesados,

        mensaje = @mensaje,

        fin = CASE
            WHEN @estado IN ('OK', 'ERROR')
                THEN SYSUTCDATETIME()
            ELSE NULL
        END

    WHERE id = @id
      AND estado = 'EN_CURSO'
      AND progreso <= @progreso
      AND productos_procesados <= @productos_procesados;

    IF @@ROWCOUNT = 0
        THROW 51007,
            N'La ejecución no existe, ya terminó o el progreso es inválido.',
            1;

    SELECT
        id,
        estado,
        progreso,
        iniciado_por,
        inicio,
        fin,
        productos_procesados,
        mensaje
    FROM dbo.recalculo_ejecucion
    WHERE id = @id;

END;
GO


-- =====================================================
-- PROCEDIMIENTO: usp_recalculo_obtener
-- Consulta una ejecución mediante su ID.
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_recalculo_obtener
    @id INT
AS
BEGIN

    SET NOCOUNT ON;

    SELECT
        id,
        estado,
        progreso,
        iniciado_por,
        inicio,
        fin,
        productos_procesados,
        mensaje,

        DATEDIFF(
            SECOND,
            inicio,
            COALESCE(fin, SYSUTCDATETIME())
        ) AS duracion_segundos

    FROM dbo.recalculo_ejecucion
    WHERE id = @id;

END;
GO


-- =====================================================
-- PROCEDIMIENTO: usp_recalculo_activo
-- Recupera la ejecución pendiente o en curso.
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_recalculo_activo
AS
BEGIN

    SET NOCOUNT ON;

    SELECT TOP (1)
        id,
        estado,
        progreso,
        iniciado_por,
        inicio,
        fin,
        productos_procesados,
        mensaje,

        DATEDIFF(
            SECOND,
            inicio,
            SYSUTCDATETIME()
        ) AS duracion_segundos

    FROM dbo.recalculo_ejecucion
    WHERE fin IS NULL
    ORDER BY id DESC;

END;
GO


-- =====================================================
-- PROCEDIMIENTO: usp_recalculo_listar
-- Consulta el historial de ejecuciones con paginación.
-- =====================================================

CREATE OR ALTER PROCEDURE dbo.usp_recalculo_listar
    @pagina INT = 1,
    @tamano_pagina INT = 10,
    @estado VARCHAR(20) = NULL
AS
BEGIN

    SET NOCOUNT ON;

    IF @pagina IS NULL OR @pagina < 1
        THROW 51008, N'La página debe ser mayor o igual a 1.', 1;

    IF @tamano_pagina IS NULL
        OR @tamano_pagina < 1
        OR @tamano_pagina > 100
        THROW 51009, N'El tamaño de página debe estar entre 1 y 100.', 1;

    SET @estado = NULLIF(TRIM(@estado), '');

    IF @estado IS NOT NULL
        AND @estado NOT IN ('PENDIENTE', 'EN_CURSO', 'OK', 'ERROR')
        THROW 51010, N'El filtro de estado es inválido.', 1;

    DECLARE @offset BIGINT =
        (CONVERT(BIGINT, @pagina) - 1) * @tamano_pagina;

    -- Primer resultado: ejecuciones

    SELECT
        id,
        estado,
        progreso,
        iniciado_por,
        inicio,
        fin,
        productos_procesados,
        mensaje,

        DATEDIFF(
            SECOND,
            inicio,
            COALESCE(fin, SYSUTCDATETIME())
        ) AS duracion_segundos

    FROM dbo.recalculo_ejecucion

    WHERE @estado IS NULL OR estado = @estado

    ORDER BY
        inicio DESC,
        id DESC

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

    FROM dbo.recalculo_ejecucion

    WHERE @estado IS NULL OR estado = @estado;

END;
GO