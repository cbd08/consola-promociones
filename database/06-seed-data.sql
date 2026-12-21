USE PromocionesDB;
GO

SET NOCOUNT ON;
SET XACT_ABORT ON;
GO

-- =====================================================
-- DATOS DE PRUEBA
-- Información ficticia para desarrollo y evaluación.
-- =====================================================

BEGIN TRY

    BEGIN TRANSACTION;

    DECLARE @hoy DATE = CONVERT(DATE, SYSUTCDATETIME());

    DECLARE @ahora DATETIME2(3) = SYSUTCDATETIME();

    DECLARE @usuario NVARCHAR(100) = N'admin.demo';

    -- =================================================
    -- Datos ficticios de promociones
    -- =================================================

    DECLARE @promociones TABLE
    (
        numero INT IDENTITY(1,1) PRIMARY KEY,
        codigo NVARCHAR(50),
        nombre NVARCHAR(150),
        categoria NVARCHAR(100),
        tipo VARCHAR(30),
        parametros NVARCHAR(MAX),
        dias_desde INT,
        dias_hasta INT,
        activo BIT
    );

    INSERT INTO @promociones
    (
        codigo,
        nombre,
        categoria,
        tipo,
        parametros,
        dias_desde,
        dias_hasta,
        activo
    )
    VALUES

    (
        N'PROM-001',
        N'Descuento en televisores',
        N'Tecnología',
        'PORCENTAJE',
        N'{"porcentaje":20,"tope":150000}',
        -10,
        30,
        1
    ),

    (
        N'PROM-002',
        N'Descuento en computadores',
        N'Tecnología',
        'PORCENTAJE',
        N'{"porcentaje":15,"tope":200000}',
        -5,
        20,
        1
    ),

    (
        N'PROM-003',
        N'Ahorro en electrodomésticos',
        N'Electrodomésticos',
        'MONTO_FIJO',
        N'{"monto":50000,"compraMinima":300000}',
        -15,
        15,
        1
    ),

    (
        N'PROM-004',
        N'Dos por uno en gaseosas',
        N'Bebidas',
        'DOS_POR_UNO',
        N'{"producto":"Gaseosa familiar 1.5 L"}',
        -3,
        10,
        1
    ),

    (
        N'PROM-005',
        N'Precio especial en arroz',
        N'Alimentos',
        'PRECIO_ESPECIAL',
        N'{"precio":3500}',
        -7,
        7,
        1
    ),

    (
        N'PROM-006',
        N'Descuento en productos de aseo',
        N'Aseo',
        'PORCENTAJE',
        N'{"porcentaje":25,"tope":30000}',
        -20,
        10,
        1
    ),

    (
        N'PROM-007',
        N'Ahorro en muebles para el hogar',
        N'Hogar',
        'MONTO_FIJO',
        N'{"monto":80000,"compraMinima":500000}',
        -8,
        25,
        1
    ),

    (
        N'PROM-008',
        N'Dos por uno en yogures',
        N'Lácteos',
        'DOS_POR_UNO',
        N'{"producto":"Yogur natural 200 ml"}',
        -4,
        5,
        1
    ),

    (
        N'PROM-009',
        N'Precio especial en aceite vegetal',
        N'Alimentos',
        'PRECIO_ESPECIAL',
        N'{"precio":8900}',
        -30,
        -5,
        1
    ),

    (
        N'PROM-010',
        N'Descuento en teléfonos celulares',
        N'Tecnología',
        'PORCENTAJE',
        N'{"porcentaje":10,"tope":100000}',
        5,
        35,
        1
    ),

    (
        N'PROM-011',
        N'Descuento en ropa deportiva',
        N'Moda',
        'PORCENTAJE',
        N'{"porcentaje":30}',
        -10,
        15,
        0
    ),

    (
        N'PROM-012',
        N'Ahorro en calzado',
        N'Moda',
        'MONTO_FIJO',
        N'{"monto":25000,"compraMinima":120000}',
        -40,
        -10,
        0
    ),

    (
        N'PROM-013',
        N'Dos por uno en agua mineral',
        N'Bebidas',
        'DOS_POR_UNO',
        N'{"producto":"Agua mineral 600 ml"}',
        3,
        18,
        1
    ),

    (
        N'PROM-014',
        N'Precio especial en leche',
        N'Lácteos',
        'PRECIO_ESPECIAL',
        N'{"precio":4200}',
        -2,
        12,
        1
    ),

    (
        N'PROM-015',
        N'Descuento en accesorios electrónicos',
        N'Tecnología',
        'PORCENTAJE',
        N'{"porcentaje":35,"tope":60000}',
        -12,
        8,
        1
    ),

    (
        N'PROM-016',
        N'Ahorro en artículos de cocina',
        N'Hogar',
        'MONTO_FIJO',
        N'{"monto":20000,"compraMinima":100000}',
        7,
        27,
        1
    ),

    (
        N'PROM-017',
        N'Dos por uno en jabón líquido',
        N'Aseo',
        'DOS_POR_UNO',
        N'{"producto":"Jabón líquido 500 ml"}',
        -15,
        20,
        0
    ),

    (
        N'PROM-018',
        N'Precio especial en café',
        N'Alimentos',
        'PRECIO_ESPECIAL',
        N'{"precio":12900}',
        -6,
        14,
        1
    ),

    (
        N'PROM-019',
        N'Descuento en alimentos para mascotas',
        N'Mascotas',
        'PORCENTAJE',
        N'{"porcentaje":18,"tope":40000}',
        -35,
        -2,
        1
    ),

    (
        N'PROM-020',
        N'Ahorro en productos de belleza',
        N'Belleza',
        'MONTO_FIJO',
        N'{"monto":15000,"compraMinima":75000}',
        -5,
        40,
        1
    );

    -- =================================================
    -- Variables para recorrer los datos de prueba
    -- =================================================

    DECLARE @numero INT = 1;
    DECLARE @total INT;

    DECLARE @id INT;
    DECLARE @codigo NVARCHAR(50);
    DECLARE @nombre NVARCHAR(150);
    DECLARE @categoria NVARCHAR(100);
    DECLARE @tipo VARCHAR(30);
    DECLARE @parametros NVARCHAR(MAX);
    DECLARE @vigente_desde DATE;
    DECLARE @vigente_hasta DATE;
    DECLARE @activo BIT;
    DECLARE @version BINARY(8);

    SELECT @total = COUNT(*)
    FROM @promociones;

    -- =================================================
    -- Insertar promociones mediante el procedimiento
    -- almacenado para garantizar su auditoría.
    -- =================================================

    WHILE @numero <= @total
    BEGIN

        SELECT
            @codigo = codigo,
            @nombre = nombre,
            @categoria = categoria,
            @tipo = tipo,
            @parametros = parametros,
            @vigente_desde = DATEADD(DAY, dias_desde, @hoy),
            @vigente_hasta = DATEADD(DAY, dias_hasta, @hoy),
            @activo = activo
        FROM @promociones
        WHERE numero = @numero;

        -- Evitar duplicar promociones al repetir el script

        IF NOT EXISTS
        (
            SELECT 1
            FROM dbo.promocion
            WHERE codigo = @codigo
        )
        BEGIN

            SET @id = NULL;

            EXEC dbo.usp_promocion_guardar
                @codigo = @codigo,
                @nombre = @nombre,
                @categoria = @categoria,
                @tipo = @tipo,
                @parametros = @parametros,
                @vigente_desde = @vigente_desde,
                @vigente_hasta = @vigente_hasta,
                @activo = @activo,
                @usuario = @usuario,
                @id = @id OUTPUT;

            -- Generar historial adicional para PROM-001

            IF @codigo = N'PROM-001'
            BEGIN

                SELECT @version = version
                FROM dbo.promocion
                WHERE id = @id;

                EXEC dbo.usp_promocion_guardar
                    @codigo = @codigo,
                    @nombre = @nombre,
                    @categoria = @categoria,
                    @tipo = @tipo,
                    @parametros = N'{"porcentaje":25,"tope":150000}',
                    @vigente_desde = @vigente_desde,
                    @vigente_hasta = @vigente_hasta,
                    @activo = @activo,
                    @usuario = N'supervisor.demo',
                    @id = @id,
                    @version_esperada = @version;

                -- Recuperar la nueva versión

                SELECT @version = version
                FROM dbo.promocion
                WHERE id = @id;

                EXEC dbo.usp_promocion_guardar
                    @codigo = @codigo,
                    @nombre = @nombre,
                    @categoria = @categoria,
                    @tipo = @tipo,
                    @parametros = N'{"porcentaje":30,"tope":180000}',
                    @vigente_desde = @vigente_desde,
                    @vigente_hasta = @vigente_hasta,
                    @activo = @activo,
                    @usuario = N'admin.demo',
                    @id = @id,
                    @version_esperada = @version;

            END;

            -- Generar historial adicional para PROM-002

            IF @codigo = N'PROM-002'
            BEGIN

                SELECT @version = version
                FROM dbo.promocion
                WHERE id = @id;

                EXEC dbo.usp_promocion_guardar
                    @codigo = @codigo,
                    @nombre = @nombre,
                    @categoria = @categoria,
                    @tipo = @tipo,
                    @parametros = N'{"porcentaje":18,"tope":200000}',
                    @vigente_desde = @vigente_desde,
                    @vigente_hasta = @vigente_hasta,
                    @activo = @activo,
                    @usuario = N'supervisor.demo',
                    @id = @id,
                    @version_esperada = @version;

            END;

        END;

        SET @numero = @numero + 1;

    END;

    -- =================================================
    -- Historial ficticio de ejecuciones finalizadas
    -- =================================================

    IF NOT EXISTS
    (
        SELECT 1
        FROM dbo.recalculo_ejecucion
    )
    BEGIN

        INSERT INTO dbo.recalculo_ejecucion
        (
            estado,
            progreso,
            iniciado_por,
            inicio,
            fin,
            productos_procesados,
            mensaje
        )
        VALUES

        (
            'OK',
            100,
            N'admin.demo',
            DATEADD(DAY, -5, @ahora),
            DATEADD(SECOND, 60, DATEADD(DAY, -5, @ahora)),
            50000,
            N'Recálculo completado exitosamente.'
        ),

        (
            'OK',
            100,
            N'supervisor.demo',
            DATEADD(DAY, -4, @ahora),
            DATEADD(SECOND, 60, DATEADD(DAY, -4, @ahora)),
            50000,
            N'Precios actualizados correctamente.'
        ),

        (
            'ERROR',
            65,
            N'admin.demo',
            DATEADD(DAY, -3, @ahora),
            DATEADD(SECOND, 39, DATEADD(DAY, -3, @ahora)),
            32500,
            N'Error simulado durante la actualización de precios.'
        ),

        (
            'OK',
            100,
            N'admin.demo',
            DATEADD(DAY, -2, @ahora),
            DATEADD(SECOND, 60, DATEADD(DAY, -2, @ahora)),
            50000,
            N'Recálculo completado exitosamente.'
        ),

        (
            'OK',
            100,
            N'supervisor.demo',
            DATEADD(DAY, -1, @ahora),
            DATEADD(SECOND, 60, DATEADD(DAY, -1, @ahora)),
            50000,
            N'Recálculo completado exitosamente.'
        );

    END;

    COMMIT TRANSACTION;

    PRINT N'Datos de prueba cargados correctamente.';

    -- Resumen de registros

    SELECT
        (SELECT COUNT(*) FROM dbo.promocion)
            AS total_promociones,

        (SELECT COUNT(*) FROM dbo.promocion_historial)
            AS total_historial,

        (SELECT COUNT(*) FROM dbo.recalculo_ejecucion)
            AS total_ejecuciones;

END TRY

BEGIN CATCH

    IF XACT_STATE() <> 0
        ROLLBACK TRANSACTION;

    THROW;

END CATCH;
GO