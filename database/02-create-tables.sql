USE PromocionesDB;
GO

IF OBJECT_ID(N'dbo.promocion', N'U') IS NULL
BEGIN

    CREATE TABLE dbo.promocion
    (
        id INT IDENTITY(1,1) NOT NULL,

        codigo NVARCHAR(50) NOT NULL,

        nombre NVARCHAR(150) NOT NULL,

        categoria NVARCHAR(100) NOT NULL,

        tipo VARCHAR(30) NOT NULL,

        parametros NVARCHAR(MAX) NOT NULL,

        vigente_desde DATE NOT NULL,

        vigente_hasta DATE NOT NULL,

        activo BIT NOT NULL
            CONSTRAINT DF_promocion_activo DEFAULT (1),

        version ROWVERSION NOT NULL,

        actualizado_por NVARCHAR(100) NOT NULL,

        actualizado_en DATETIME2(3) NOT NULL
            CONSTRAINT DF_promocion_actualizado_en
            DEFAULT (SYSUTCDATETIME()),

        CONSTRAINT PK_promocion
            PRIMARY KEY (id),

        CONSTRAINT UQ_promocion_codigo
            UNIQUE (codigo),

        CONSTRAINT CK_promocion_tipo
            CHECK (
                tipo IN (
                    'PORCENTAJE',
                    'MONTO_FIJO',
                    'DOS_POR_UNO',
                    'PRECIO_ESPECIAL'
                )
            ),

        CONSTRAINT CK_promocion_fechas
            CHECK (vigente_hasta >= vigente_desde),

        CONSTRAINT CK_promocion_parametros_json
            CHECK (ISJSON(parametros, OBJECT) = 1)
    );

    PRINT N'Tabla promocion creada correctamente.';

END;
GO

IF OBJECT_ID(N'dbo.promocion_historial', N'U') IS NULL
BEGIN

    CREATE TABLE dbo.promocion_historial
    (
        id INT IDENTITY(1,1) NOT NULL,

        promocion_id INT NOT NULL,

        valores_anteriores NVARCHAR(MAX) NULL,

        valores_nuevos NVARCHAR(MAX) NOT NULL,

        usuario NVARCHAR(100) NOT NULL,

        fecha DATETIME2(3) NOT NULL
            CONSTRAINT DF_promocion_historial_fecha
            DEFAULT (SYSUTCDATETIME()),

        operacion VARCHAR(20) NOT NULL,

        CONSTRAINT PK_promocion_historial
            PRIMARY KEY (id),

        CONSTRAINT FK_promocion_historial_promocion
            FOREIGN KEY (promocion_id)
            REFERENCES dbo.promocion(id),

        CONSTRAINT CK_promocion_historial_operacion
            CHECK (
                operacion IN (
                    'CREAR',
                    'ACTUALIZAR'
                )
            ),

        CONSTRAINT CK_promocion_historial_valores_anteriores
            CHECK (
                valores_anteriores IS NULL
                OR ISJSON(valores_anteriores, OBJECT) = 1
            ),

        CONSTRAINT CK_promocion_historial_valores_nuevos
            CHECK (
                ISJSON(valores_nuevos, OBJECT) = 1
            ),

        CONSTRAINT CK_promocion_historial_cambio
            CHECK (
                (operacion = 'CREAR' AND valores_anteriores IS NULL)
                OR
                (operacion = 'ACTUALIZAR' AND valores_anteriores IS NOT NULL)
            )
    );

    PRINT N'Tabla promocion_historial creada correctamente.';

END;
GO

IF OBJECT_ID(N'dbo.recalculo_ejecucion', N'U') IS NULL
BEGIN

    CREATE TABLE dbo.recalculo_ejecucion
    (
        id INT IDENTITY(1,1) NOT NULL,

        estado VARCHAR(20) NOT NULL
            CONSTRAINT DF_recalculo_estado
            DEFAULT ('PENDIENTE'),

        progreso TINYINT NOT NULL
            CONSTRAINT DF_recalculo_progreso
            DEFAULT (0),

        iniciado_por NVARCHAR(100) NOT NULL,

        inicio DATETIME2(3) NOT NULL
            CONSTRAINT DF_recalculo_inicio
            DEFAULT (SYSUTCDATETIME()),

        fin DATETIME2(3) NULL,

        productos_procesados INT NOT NULL
            CONSTRAINT DF_recalculo_productos
            DEFAULT (0),

        mensaje NVARCHAR(500) NULL,

        CONSTRAINT PK_recalculo_ejecucion
            PRIMARY KEY (id),

        CONSTRAINT CK_recalculo_estado
            CHECK (
                estado IN (
                    'PENDIENTE',
                    'EN_CURSO',
                    'OK',
                    'ERROR'
                )
            ),

        CONSTRAINT CK_recalculo_progreso
            CHECK (progreso BETWEEN 0 AND 100),

        CONSTRAINT CK_recalculo_productos
            CHECK (productos_procesados >= 0),

        CONSTRAINT CK_recalculo_fechas
            CHECK (fin IS NULL OR fin >= inicio),

        CONSTRAINT CK_recalculo_estado_fin
            CHECK (
                (
                    estado IN ('PENDIENTE', 'EN_CURSO')
                    AND fin IS NULL
                )
                OR
                (
                    estado IN ('OK', 'ERROR')
                    AND fin IS NOT NULL
                )
            ),

        CONSTRAINT CK_recalculo_finalizado
            CHECK (
                estado <> 'OK'
                OR progreso = 100
            ),

        CONSTRAINT CK_recalculo_pendiente
            CHECK (
                estado <> 'PENDIENTE'
                OR (progreso = 0 AND productos_procesados = 0)
            )
    );

    PRINT N'Tabla recalculo_ejecucion creada correctamente.';

END;
GO