USE master;
GO

IF DB_ID(N'PromocionesDB') IS NULL
BEGIN
    CREATE DATABASE PromocionesDB;

    PRINT N'Base de datos PromocionesDB creada correctamente.';
END
ELSE
BEGIN
    PRINT N'La base de datos PromocionesDB ya existe.';
END;
GO

USE PromocionesDB;
GO

SELECT DB_NAME() AS BaseDeDatosActual;
GO