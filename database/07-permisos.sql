USE master;
GO

SET NOCOUNT ON;
SET XACT_ABORT ON;

-- =====================================================
-- CONFIGURACIÓN DE USUARIO Y PERMISOS
-- =====================================================

DECLARE @password NVARCHAR(128);
DECLARE @sql NVARCHAR(MAX);

-- Verificar que exista la base de datos

IF DB_ID(N'PromocionesDB') IS NULL
BEGIN
    THROW 52001, N'La base de datos PromocionesDB no existe.', 1;
END;

-- =====================================================
-- 1. Crear el LOGIN del servidor
-- =====================================================

IF NOT EXISTS
(
    SELECT 1
    FROM sys.server_principals
    WHERE name = N'promociones_app'
)
BEGIN

    -- Generar contraseña aleatoria para desarrollo local

    SET @password =
        N'Aa1!' +
        CONVERT(VARCHAR(48), CRYPT_GEN_RANDOM(24), 2);

    SET @sql =
        N'CREATE LOGIN [promociones_app]
          WITH PASSWORD = ' + QUOTENAME(@password, '''') +
        N',
          DEFAULT_DATABASE = [PromocionesDB],
          CHECK_POLICY = ON,
          CHECK_EXPIRATION = OFF;';

    EXEC sys.sp_executesql @sql;

    PRINT N'Login promociones_app creado correctamente.';

    SELECT
        N'promociones_app' AS DB_USER,
        @password AS DB_PASSWORD;

END
ELSE
BEGIN

    PRINT N'El login promociones_app ya existe.';

END;
GO

-- =====================================================
-- 2. Crear el usuario de la base de datos
-- =====================================================

USE PromocionesDB;
GO

IF USER_ID(N'promociones_app') IS NULL
BEGIN

    CREATE USER [promociones_app]
    FOR LOGIN [promociones_app]
    WITH DEFAULT_SCHEMA = dbo;

    PRINT N'Usuario promociones_app creado correctamente.';

END
ELSE
BEGIN

    PRINT N'El usuario promociones_app ya existe.';

END;
GO

-- =====================================================
-- 3. Permisos para promociones
-- =====================================================

GRANT EXECUTE ON OBJECT::dbo.usp_promocion_guardar
TO [promociones_app];

GRANT EXECUTE ON OBJECT::dbo.usp_promocion_obtener
TO [promociones_app];

GRANT EXECUTE ON OBJECT::dbo.usp_promocion_listar
TO [promociones_app];

GRANT EXECUTE ON OBJECT::dbo.usp_promocion_historial
TO [promociones_app];

-- =====================================================
-- 4. Permisos para recálculo de precios
-- =====================================================

GRANT EXECUTE ON OBJECT::dbo.usp_recalculo_iniciar
TO [promociones_app];

GRANT EXECUTE ON OBJECT::dbo.usp_recalculo_tomar_pendiente
TO [promociones_app];

GRANT EXECUTE ON OBJECT::dbo.usp_recalculo_actualizar
TO [promociones_app];

GRANT EXECUTE ON OBJECT::dbo.usp_recalculo_obtener
TO [promociones_app];

GRANT EXECUTE ON OBJECT::dbo.usp_recalculo_activo
TO [promociones_app];

GRANT EXECUTE ON OBJECT::dbo.usp_recalculo_listar
TO [promociones_app];

PRINT N'Permisos asignados correctamente.';
GO

-- =====================================================
-- 5. Verificar permisos asignados
-- =====================================================

SELECT
    u.name AS usuario,
    p.permission_name AS permiso,
    OBJECT_NAME(p.major_id) AS procedimiento
FROM sys.database_permissions AS p
INNER JOIN sys.database_principals AS u
    ON p.grantee_principal_id = u.principal_id
WHERE u.name = N'promociones_app'
  AND p.permission_name = 'EXECUTE'
ORDER BY procedimiento;
GO