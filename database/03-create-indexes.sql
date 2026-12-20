USE PromocionesDB;
GO

IF NOT EXISTS
(
    SELECT 1
    FROM sys.indexes
    WHERE name = 'UX_recalculo_ejecucion_activa'
      AND object_id = OBJECT_ID('dbo.recalculo_ejecucion')
)
BEGIN

    CREATE UNIQUE INDEX UX_recalculo_ejecucion_activa
    ON dbo.recalculo_ejecucion (fin)
    WHERE fin IS NULL;

    PRINT N'Índice de ejecución única creado correctamente.';

END;
GO