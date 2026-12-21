# Consola de promociones y recálculo de precios

Aplicación web desarrollada como parte de una prueba técnica para la gestión de promociones y el monitoreo de procesos asíncronos de recálculo de precios de una cadena de tiendas.

El sistema permite administrar reglas de descuento, consultar su historial de modificaciones, controlar conflictos de concurrencia y ejecutar un proceso simulado de recálculo de precios con seguimiento en tiempo casi real.

La solución está organizada en un monorepo con npm Workspaces, una aplicación Next.js Full Stack, un servicio independiente de procesamiento en segundo plano y una librería reutilizable de componentes.

## Arranque con la base de datos ya configurada

Para una instalación nueva, seguir primero la [sección 5](#5-instalación-y-configuración). Una vez ejecutados los siete scripts y configuradas las credenciales, iniciar los tres servicios desde la raíz del repositorio con Docker Desktop abierto.

```bash
docker compose --profile completo up -d --build
```

Comprobar [la conexión con SQL Server](http://localhost:3000/api/health) y abrir [Promociones](http://localhost:3000) o [Recálculos](http://localhost:3000/recalculos). La [sección 6](#6-ejecución-del-proyecto) explica cómo ejecutar la web y el worker con npm durante el desarrollo.

## Tabla de contenido

- [1. Funcionalidades](#1-funcionalidades)
- [2. Tecnologías utilizadas](#2-tecnologías-utilizadas)
- [3. Requisitos previos](#3-requisitos-previos)
- [4. Arquitectura del proyecto](#4-arquitectura-del-proyecto)
- [5. Instalación y configuración](#5-instalación-y-configuración)
- [6. Ejecución del proyecto](#6-ejecución-del-proyecto)
- [7. Ejecución completa con Docker](#7-ejecución-completa-con-docker)
- [8. Base de datos](#8-base-de-datos)
- [9. API REST](#9-api-rest)
- [10. Kit de componentes](#10-kit-de-componentes)
- [11. Storybook](#11-storybook)
- [12. Pruebas automatizadas](#12-pruebas-automatizadas)
- [13. Pruebas funcionales](#13-pruebas-funcionales)
- [14. Decisiones técnicas](#14-decisiones-técnicas)
- [15. Seguridad](#15-seguridad)
- [16. Accesibilidad](#16-accesibilidad)
- [17. Configuración por ambiente](#17-configuración-por-ambiente)
- [18. Comandos disponibles](#18-comandos-disponibles)
- [19. Solución de problemas](#19-solución-de-problemas)
- [20. Pendientes y mejoras para producción](#20-pendientes-y-mejoras-para-producción)
- [21. Uso de inteligencia artificial](#21-uso-de-inteligencia-artificial)

---

## 1. Funcionalidades

### Gestión de promociones

- Listado de promociones con paginación desde el servidor.
- Filtros por categoría, tipo, estado y vigencia.
- Creación y edición de promociones.
- Formularios dinámicos según el tipo de descuento.
- Validación de campos y reglas de negocio.
- Control de concurrencia mediante `ROWVERSION`.
- Historial de modificaciones.
- Registro del usuario responsable de cada cambio.

### Recálculo de precios

- Confirmación previa al inicio del proceso.
- Ejecución asíncrona mediante un worker independiente.
- Seguimiento del porcentaje de progreso.
- Visualización de productos procesados.
- Consulta del estado de la ejecución activa.
- Historial de ejecuciones anteriores.
- Prevención de ejecuciones simultáneas.
- Simulación de errores aleatorios.
- Persistencia del progreso en SQL Server.

### Funcionalidades adicionales

- Kit de componentes independiente compilado con Vite.
- Documentación visual de componentes mediante Storybook.
- Importación de archivos SVG como componentes React mediante SVGR.
- Pruebas automatizadas con Vitest.
- Dockerfile para la aplicación y el worker.
- Docker Compose para ejecutar la solución completa.
- Configuración diferenciada por ambiente.

---

## 2. Tecnologías utilizadas

### Entorno de desarrollo

| Herramienta       | Versión utilizada                    |
| ----------------- | ------------------------------------ |
| Sistema operativo | Windows 11 Pro, 64 bits              |
| Node.js           | 22.20.0                              |
| npm               | 10.9.3                               |
| Git               | 2.49.0                               |
| Docker Engine     | 29.10.2                              |
| Docker Compose    | 5.8.1                                |
| SQL Server        | 2022 Developer Edition (16.0.4335.5) |
| Virtualización    | WSL 2                                |

### Aplicación web

| Tecnología      | Versión                 | Propósito                               |
| --------------- | ----------------------- | --------------------------------------- |
| Next.js         | 16.5.3                  | Aplicación Full Stack con App Router    |
| React           | 19.3.1                  | Construcción de interfaces              |
| TypeScript      | 5.9.3                   | Tipado estático en modo estricto        |
| React Hook Form | 7.94.0                  | Gestión de formularios                  |
| Zod             | 4.6.7                   | Validación de datos                     |
| SWR             | Según package-lock.json | Consulta y actualización de información |
| CSS Modules     | Integrado con Next.js   | Estilos encapsulados                    |
| Lucide React    | Según package-lock.json | Iconografía                             |

### Backend y base de datos

| Tecnología             | Propósito                                  |
| ---------------------- | ------------------------------------------ |
| Next.js Route Handlers | Exposición de endpoints HTTP               |
| Node.js                | Ejecución del backend y del worker         |
| mssql 12.8.9           | Conexión con SQL Server                    |
| SQL Server 2022        | Persistencia de información                |
| T-SQL                  | Procedimientos almacenados y transacciones |
| Docker Compose         | Administración de contenedores             |

### Herramientas de desarrollo

| Tecnología     | Versión           | Propósito                           |
| -------------- | ----------------- | ----------------------------------- |
| Vite           | 7.3.8             | Compilación del kit de componentes  |
| Storybook      | 10.6.11           | Documentación visual de componentes |
| Vitest         | 3.2.6             | Pruebas automatizadas               |
| ESLint         | 10.17.0           | Análisis estático de código         |
| Prettier       | 3.10.3            | Formato de código                   |
| npm Workspaces | Integrado con npm | Administración del monorepo         |

Las versiones exactas de las dependencias se encuentran registradas en `package-lock.json`.

---

## 3. Requisitos previos

Para ejecutar el proyecto se recomienda contar con las siguientes herramientas.

- Node.js 22 LTS, preferiblemente la versión 22.20.0.
- npm 10 o superior.
- Git.
- Docker Desktop con soporte para contenedores Linux.
- Un cliente compatible con SQL Server.

Clientes SQL compatibles:

- SQL Server Management Studio (SSMS).
- Visual Studio Code con la extensión SQL Server (mssql).
- Otro cliente que permita ejecutar scripts T-SQL con separadores `GO`.

### Requisitos de hardware

| Recurso                 | Recomendación |
| ----------------------- | ------------- |
| Memoria RAM mínima      | 8 GB          |
| Memoria RAM recomendada | 16 GB         |
| Espacio disponible      | 10 GB         |

### Puertos utilizados

| Puerto | Servicio           |
| ------ | ------------------ |
| 1433   | SQL Server         |
| 3000   | Aplicación Next.js |
| 6006   | Storybook          |

Es necesario verificar que los puertos se encuentren disponibles antes de iniciar los servicios.

SQL Server se ejecuta dentro de un contenedor Docker, por lo que no es necesario instalar el motor de base de datos directamente en el sistema operativo.

---

## 4. Arquitectura del proyecto

La solución utiliza un monorepo administrado mediante npm Workspaces.

### Estructura de directorios

```text
consola-promociones/
│
├── apps/
│   ├── web/
│   │   ├── public/
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── api/
│   │   │   │   ├── recalculos/
│   │   │   │   └── page.tsx
│   │   │   ├── schemas/
│   │   │   └── server/
│   │   │       ├── database/
│   │   │       ├── services/
│   │   │       └── utils/
│   │   ├── .env.example
│   │   ├── next.config.ts
│   │   └── package.json
│   │
│   └── worker/
│       ├── src/
│       │   ├── database.ts
│       │   └── index.ts
│       ├── .env.example
│       └── package.json
│
├── packages/
│   └── ui-kit/
│       ├── .storybook/
│       ├── src/
│       ├── package.json
│       └── vite.config.ts
│
├── database/
│   ├── 01-create-database.sql
│   ├── 02-create-tables.sql
│   ├── 03-create-indexes.sql
│   ├── 04-promociones-procedures.sql
│   ├── 05-recalculo-procedures.sql
│   ├── 06-seed-data.sql
│   └── 07-permisos.sql
│
├── tests/
│   └── promociones.test.ts
│
├── .env.example
├── .gitignore
├── .dockerignore
├── Dockerfile
├── docker-compose.yml
├── package.json
├── package-lock.json
└── README.md
```

### Diagrama de arquitectura

```mermaid
flowchart TD
    A[Usuario] --> B[Aplicación Next.js]

    C[UI Kit] --> B

    B --> D[Route Handlers]
    D --> E[Servicios de negocio]
    E --> F[Driver mssql]

    F --> G[(SQL Server 2022)]

    H[Worker Node.js] --> G
    G --> H

    H --> I[Simulación de recálculo]
    I --> H

    J[Storybook] --> C
```

### Responsabilidades

| Componente        | Responsabilidad                                         |
| ----------------- | ------------------------------------------------------- |
| `apps/web`        | Interfaz de usuario, endpoints HTTP y lógica de negocio |
| `apps/worker`     | Procesamiento asíncrono del recálculo                   |
| `packages/ui-kit` | Componentes reutilizables de interfaz                   |
| `database`        | Modelo de datos, procedimientos, índices y permisos     |
| `tests`           | Pruebas automatizadas                                   |

La aplicación web y el worker se ejecutan como procesos independientes y utilizan SQL Server como mecanismo de persistencia y coordinación.

---

## 5. Instalación y configuración

Los siguientes pasos permiten levantar el proyecto desde cero.

Los comandos están preparados para ejecutarse desde PowerShell en Windows y desde la raíz del repositorio.

### Paso 1. Clonar el repositorio

```bash
git clone https://github.com/cbd08/consola-promociones.git
```

Ingresar al directorio del proyecto.

```bash
cd consola-promociones
```

### Paso 2. Verificar las herramientas instaladas

```bash
node --version
npm --version
git --version
docker --version
docker compose version
```

Docker Desktop debe encontrarse iniciado.

### Paso 3. Instalar las dependencias

Desde la raíz del proyecto, ejecutar:

```bash
npm ci
```

Este comando instala las dependencias del monorepo utilizando las versiones registradas en `package-lock.json`.

La instalación incluye la aplicación web, el worker y el kit de componentes.

### Paso 4. Crear los archivos de variables de entorno

El proyecto contiene tres archivos de ejemplo.

| Archivo de ejemplo         | Archivo que debe crearse |
| -------------------------- | ------------------------ |
| `.env.example`             | `.env`                   |
| `apps/web/.env.example`    | `apps/web/.env.local`    |
| `apps/worker/.env.example` | `apps/worker/.env`       |

En PowerShell, ejecutar los siguientes comandos durante la instalación inicial.

```powershell
Copy-Item .env.example .env

Copy-Item apps/web/.env.example apps/web/.env.local

Copy-Item apps/worker/.env.example apps/worker/.env
```

En Linux o macOS se pueden utilizar los comandos equivalentes.

```bash
cp .env.example .env

cp apps/web/.env.example apps/web/.env.local

cp apps/worker/.env.example apps/worker/.env
```

Los archivos que contienen credenciales se encuentran excluidos del control de versiones mediante `.gitignore`.

### Paso 5. Configurar la contraseña de SQL Server

Abrir el archivo `.env` ubicado en la raíz del proyecto y establecer una contraseña segura para el administrador de SQL Server.

```env
MSSQL_SA_PASSWORD=REEMPLAZAR_CON_UNA_CLAVE_SEGURA
```

Reemplazar el valor de ejemplo antes de continuar.

Se recomienda utilizar una contraseña única de al menos 16 caracteres que incluya letras mayúsculas, minúsculas, números y símbolos.

Esta contraseña se utilizará para la configuración inicial del motor de base de datos.

La aplicación web y el worker utilizarán posteriormente un usuario con permisos restringidos.

### Paso 6. Levantar SQL Server con Docker

Ejecutar:

```bash
docker compose up -d sqlserver
```

También se puede utilizar el comando predeterminado de Docker Compose.

```bash
docker compose up -d
```

La primera ejecución descargará la imagen oficial de SQL Server 2022.

Verificar el estado del contenedor.

```bash
docker compose ps
```

Consultar los registros de inicio.

```bash
docker compose logs -f sqlserver
```

Esperar hasta que SQL Server se encuentre disponible y aparezca un mensaje similar al siguiente.

```text
SQL Server is now ready for client connections.
```

El servicio cuenta con un healthcheck que verifica la disponibilidad del motor.

Para salir de la visualización de registros, utilizar `Ctrl + C`. El contenedor continuará ejecutándose.

### Paso 7. Conectarse a SQL Server

Abrir SQL Server Management Studio o el cliente SQL de preferencia.

Utilizar la siguiente configuración.

| Parámetro                           | Valor                                       |
| ----------------------------------- | ------------------------------------------- |
| Servidor                            | `127.0.0.1,1433`                            |
| Autenticación                       | SQL Server Authentication                   |
| Usuario                             | `sa`                                        |
| Contraseña                          | Valor configurado en `MSSQL_SA_PASSWORD`    |
| Base de datos inicial               | `master`                                    |
| Confiar en certificado del servidor | Habilitado únicamente para desarrollo local |

### Paso 8. Ejecutar los scripts de base de datos

Los scripts se encuentran en el directorio `database`.

Deben ejecutarse completos y en el siguiente orden.

| Orden | Archivo                                                                 | Descripción                              |
| ----- | ----------------------------------------------------------------------- | ---------------------------------------- |
| 01    | [01-create-database.sql](database/01-create-database.sql)               | Crea la base de datos                    |
| 02    | [02-create-tables.sql](database/02-create-tables.sql)                   | Crea las tablas y restricciones          |
| 03    | [03-create-indexes.sql](database/03-create-indexes.sql)                 | Crea los índices                         |
| 04    | [04-promociones-procedures.sql](database/04-promociones-procedures.sql) | Crea los procedimientos de promociones   |
| 05    | [05-recalculo-procedures.sql](database/05-recalculo-procedures.sql)     | Crea los procedimientos de recálculo     |
| 06    | [06-seed-data.sql](database/06-seed-data.sql)                           | Inserta los datos ficticios de prueba    |
| 07    | [07-permisos.sql](database/07-permisos.sql)                             | Crea el login, el usuario y sus permisos |

Para ejecutar cada script desde SSMS:

1. Abrir el archivo SQL.
2. Verificar que la conexión corresponda al servidor local.
3. Ejecutar el archivo completo mediante `F5`.
4. Comprobar que la ejecución finalice correctamente.
5. Continuar con el siguiente archivo.

El levantamiento del contenedor prepara el motor de SQL Server. La creación inicial del esquema y los datos se realiza mediante estos scripts.

### Paso 9. Obtener las credenciales de la aplicación

El script `07-permisos.sql` crea un usuario específico para la aplicación.

```text
promociones_app
```

Durante la primera ejecución, genera una contraseña aleatoria y devuelve un resultado con los siguientes campos.

```text
DB_USER
DB_PASSWORD
```

> **Importante:** guardar la contraseña generada antes de cerrar la ventana de resultados. La contraseña solamente se muestra cuando se crea el login por primera vez.

Si el login ya existe, el script conserva su contraseña actual.

El usuario recibe permisos de ejecución sobre los procedimientos almacenados necesarios para la aplicación.

### Paso 10. Configurar la aplicación web

Abrir el archivo:

```text
apps/web/.env.local
```

Completar las variables de entorno.

```env
APP_ENV=local

DB_SERVER=127.0.0.1
DB_PORT=1433
DB_DATABASE=PromocionesDB

DB_USER=promociones_app
DB_PASSWORD=REEMPLAZAR_CON_LA_CLAVE_DEL_SCRIPT_07

DB_ENCRYPT=true
DB_TRUST_CERTIFICATE=true

AUDIT_USER=admin.demo
```

Reemplazar `DB_PASSWORD` por la contraseña obtenida durante la ejecución del script `07-permisos.sql`.

La variable `AUDIT_USER` representa al usuario fijo encargado de realizar las operaciones de auditoría, de acuerdo con el alcance de la prueba técnica.

### Paso 11. Configurar el worker

Abrir el archivo:

```text
apps/worker/.env
```

Completar las variables de entorno.

```env
APP_ENV=local

DB_SERVER=127.0.0.1
DB_PORT=1433
DB_DATABASE=PromocionesDB

DB_USER=promociones_app
DB_PASSWORD=REEMPLAZAR_CON_LA_CLAVE_DEL_SCRIPT_07

DB_ENCRYPT=true
DB_TRUST_CERTIFICATE=true

WORKER_DURATION_SECONDS=60
WORKER_FAILURE_RATE=0.2
WORKER_TOTAL_PRODUCTS=50000
WORKER_POLL_INTERVAL_MS=2000
```

El worker utiliza las mismas credenciales de aplicación que el backend.

### Variables de configuración del worker

| Variable                  | Valor inicial | Descripción                                                  |
| ------------------------- | ------------: | ------------------------------------------------------------ |
| `WORKER_DURATION_SECONDS` |            60 | Duración aproximada de una ejecución exitosa                 |
| `WORKER_FAILURE_RATE`     |           0.2 | Probabilidad de fallo del 20 % por ejecución                 |
| `WORKER_TOTAL_PRODUCTS`   |         50000 | Cantidad simulada de productos                               |
| `WORKER_POLL_INTERVAL_MS` |          2000 | Intervalo de consulta de trabajos pendientes en milisegundos |

### Paso 12. Verificar la base de datos

Desde SSMS, ejecutar la siguiente consulta con el usuario administrador.

```sql
USE PromocionesDB;
GO

SELECT COUNT(*) AS total_promociones
FROM dbo.promocion;

SELECT COUNT(*) AS total_historial
FROM dbo.promocion_historial;

SELECT COUNT(*) AS total_ejecuciones
FROM dbo.recalculo_ejecucion;
```

En una base de datos recién creada, después de ejecutar los datos de prueba, se esperan los siguientes registros.

| Tabla                 | Registros |
| --------------------- | --------: |
| `promocion`           |        20 |
| `promocion_historial` |        23 |
| `recalculo_ejecucion` |         5 |

También se puede verificar la versión del motor mediante la siguiente consulta.

```sql
SELECT @@VERSION;
```

---

## 6. Ejecución del proyecto

Una vez preparada la base de datos y configuradas las variables de entorno, se pueden iniciar los servicios.

### Terminal 1. Aplicación web

Desde la raíz del proyecto, ejecutar:

```bash
npm run dev
```

Antes de iniciar Next.js, el comando compila automáticamente el kit de componentes mediante el script `predev`.

La aplicación estará disponible en:

[http://localhost:3000](http://localhost:3000)

### Terminal 2. Worker

Abrir una segunda terminal en la raíz del proyecto y ejecutar:

```bash
npm run dev:worker
```

Si la conexión es correcta, se visualizará un mensaje similar al siguiente.

```text
Worker conectado a SQL Server
Esperando ejecuciones pendientes...
```

El worker debe permanecer en ejecución para procesar los recálculos solicitados desde la aplicación.

### Verificación de conexión

Abrir el siguiente endpoint desde el navegador.

[http://localhost:3000/api/health](http://localhost:3000/api/health)

Respuesta esperada:

```json
{
  "success": true,
  "message": "Conexión con SQL Server exitosa",
  "database": true
}
```

### Rutas principales

| Pantalla               | URL                                                                  |
| ---------------------- | -------------------------------------------------------------------- |
| Gestión de promociones | [http://localhost:3000](http://localhost:3000)                       |
| Recálculo de precios   | [http://localhost:3000/recalculos](http://localhost:3000/recalculos) |
| Estado de la conexión  | [http://localhost:3000/api/health](http://localhost:3000/api/health) |

---

## 7. Ejecución completa con Docker

El proyecto incluye un `Dockerfile` con compilación multietapa y un archivo `docker-compose.yml` con los servicios necesarios.

### Servicios disponibles

| Servicio    | Descripción                                     |
| ----------- | ----------------------------------------------- |
| `sqlserver` | Motor SQL Server 2022 Developer                 |
| `web`       | Aplicación Next.js compilada en modo standalone |
| `worker`    | Servicio de procesamiento asíncrono             |

El perfil `completo` permite ejecutar los tres servicios conjuntamente.

### Primera ejecución

Antes de utilizar este perfil, completar la configuración inicial de la base de datos y las variables de entorno descritas en la sección 5.

Si la aplicación web o el worker se encuentran ejecutándose localmente mediante npm, detenerlos antes de iniciar los contenedores.

Ejecutar:

```bash
docker compose --profile completo up -d --build
```

Este comando construye las imágenes de la aplicación y del worker e inicia los servicios necesarios.

Dentro de la red de Docker Compose, la conexión a la base de datos utiliza el nombre del servicio `sqlserver`.

Docker Compose sobrescribe automáticamente el valor de `DB_SERVER` para los servicios que se ejecutan dentro de los contenedores.

### Verificar los contenedores

```bash
docker compose --profile completo ps
```

### Consultar los registros

```bash
docker compose --profile completo logs -f web worker
```

### Acceder a la aplicación

[http://localhost:3000](http://localhost:3000)

### Detener los servicios

```bash
docker compose --profile completo down
```

La información de SQL Server se conserva mediante un volumen persistente denominado `sqlserver_data`.

> Evitar el uso de `docker compose down -v` si se desea conservar la información almacenada en la base de datos.

---

## 8. Base de datos

La base de datos se denomina `PromocionesDB` y utiliza SQL Server 2022.

### Modelo de datos

```mermaid
erDiagram

    promocion ||--o{ promocion_historial : registra

    promocion {
        int id PK
        string codigo
        string nombre
        string categoria
        string tipo
        string parametros
        date vigente_desde
        date vigente_hasta
        boolean activo
        rowversion version
        string actualizado_por
        datetime actualizado_en
    }

    promocion_historial {
        int id PK
        int promocion_id FK
        string valores_anteriores
        string valores_nuevos
        string usuario
        datetime fecha
        string operacion
    }

    recalculo_ejecucion {
        int id PK
        string estado
        int progreso
        string iniciado_por
        datetime inicio
        datetime fin
        int productos_procesados
        string mensaje
    }
```

### Tabla `promocion`

Almacena las reglas de descuento, sus parámetros, fechas de vigencia, estado y datos de actualización.

Los parámetros específicos de cada tipo de promoción se almacenan en formato JSON.

Esta decisión permite manejar estructuras diferentes sin agregar columnas que solamente serían utilizadas por determinados tipos de descuento.

### Tipos de promociones

| Tipo              | Parámetros              | Validaciones principales                            |
| ----------------- | ----------------------- | --------------------------------------------------- |
| `PORCENTAJE`      | `porcentaje`, `tope`    | Porcentaje entre 1 y 90. Tope opcional positivo     |
| `MONTO_FIJO`      | `monto`, `compraMinima` | Monto positivo y compra mínima mayor o igual a cero |
| `DOS_POR_UNO`     | `producto`              | Producto obligatorio                                |
| `PRECIO_ESPECIAL` | `precio`                | Precio mayor que cero                               |

La fecha final de una promoción debe ser mayor o igual a su fecha de inicio.

#### Ejemplo de porcentaje

```json
{
  "porcentaje": 20,
  "tope": 50000
}
```

#### Ejemplo de monto fijo

```json
{
  "monto": 15000,
  "compraMinima": 80000
}
```

#### Ejemplo de dos por uno

```json
{
  "producto": "Café tradicional 500 g"
}
```

#### Ejemplo de precio especial

```json
{
  "precio": 19900
}
```

### Tabla `promocion_historial`

Registra las modificaciones realizadas sobre cada promoción.

Permite consultar:

- Operación realizada.
- Usuario responsable.
- Fecha de la operación.
- Valores anteriores.
- Valores nuevos.

El registro del historial se realiza dentro de la misma transacción que modifica la promoción.

De esta manera, si ocurre un error durante el registro de la auditoría, la modificación completa puede revertirse.

### Tabla `recalculo_ejecucion`

Almacena la información de cada proceso de recálculo solicitado.

Permite consultar el progreso, el estado, la cantidad de productos procesados, las fechas de ejecución y el mensaje asociado al resultado.

### Estados de ejecución

| Estado      | Descripción                                       |
| ----------- | ------------------------------------------------- |
| `PENDIENTE` | Solicitud registrada y pendiente de procesamiento |
| `EN_CURSO`  | Ejecución tomada por el worker                    |
| `OK`        | Procesamiento finalizado correctamente            |
| `ERROR`     | Procesamiento finalizado con errores              |

```mermaid
stateDiagram-v2
    [*] --> PENDIENTE
    PENDIENTE --> EN_CURSO
    EN_CURSO --> OK
    EN_CURSO --> ERROR
    OK --> [*]
    ERROR --> [*]
```

### Procedimientos almacenados

#### Promociones

| Procedimiento             | Responsabilidad                                         |
| ------------------------- | ------------------------------------------------------- |
| `usp_promocion_guardar`   | Crear o actualizar promociones y registrar su historial |
| `usp_promocion_obtener`   | Consultar una promoción por identificador               |
| `usp_promocion_listar`    | Aplicar filtros y paginación                            |
| `usp_promocion_historial` | Consultar el historial de una promoción                 |

#### Recálculo de precios

| Procedimiento                   | Responsabilidad                                |
| ------------------------------- | ---------------------------------------------- |
| `usp_recalculo_iniciar`         | Registrar una nueva ejecución                  |
| `usp_recalculo_tomar_pendiente` | Tomar una ejecución pendiente de forma atómica |
| `usp_recalculo_actualizar`      | Actualizar el progreso y el estado             |
| `usp_recalculo_obtener`         | Consultar una ejecución determinada            |
| `usp_recalculo_activo`          | Consultar la ejecución activa                  |
| `usp_recalculo_listar`          | Consultar el historial de ejecuciones          |

### Índices

Se utilizan índices para apoyar las consultas de promociones, el acceso al historial y la búsqueda de ejecuciones.

Destaca el índice único filtrado:

```sql
UX_recalculo_ejecucion_activa
```

Este índice utiliza la condición `fin IS NULL` para impedir que existan múltiples ejecuciones abiertas simultáneamente.

La restricción se mantiene en la base de datos incluso si dos solicitudes llegan al servidor al mismo tiempo.

### Datos de prueba

Todos los datos incluidos en el script `06-seed-data.sql` son ficticios.

Se incluyen diferentes tipos de promociones, estados, periodos de vigencia, modificaciones históricas y ejecuciones anteriores.

Las fechas de prueba se generan tomando como referencia la fecha actual en UTC para facilitar la evaluación en distintos momentos.

---

## 9. API REST

La API se implementa mediante Route Handlers de Next.js utilizando el runtime de Node.js.

URL base de desarrollo:

```text
http://localhost:3000/api
```

### Endpoints disponibles

| Método | Endpoint                          | Descripción                       |
| ------ | --------------------------------- | --------------------------------- |
| GET    | `/api/health`                     | Verificar conexión con SQL Server |
| GET    | `/api/promociones`                | Listar promociones                |
| GET    | `/api/promociones/{id}`           | Consultar una promoción           |
| POST   | `/api/promociones`                | Crear una promoción               |
| PUT    | `/api/promociones/{id}`           | Actualizar una promoción          |
| GET    | `/api/promociones/{id}/historial` | Consultar el historial            |
| GET    | `/api/recalculos`                 | Listar las ejecuciones            |
| POST   | `/api/recalculos`                 | Iniciar un recálculo              |
| GET    | `/api/recalculos/activo`          | Consultar la ejecución activa     |
| GET    | `/api/recalculos/{id}`            | Consultar una ejecución           |

### Listar promociones

```http
GET /api/promociones?pagina=1&tamano_pagina=10
```

### Filtros disponibles

| Parámetro       | Valores                             |
| --------------- | ----------------------------------- |
| `categoria`     | Nombre de la categoría              |
| `tipo`          | Tipo de promoción                   |
| `activo`        | `true`, `false`                     |
| `vigencia`      | `VIGENTE`, `VENCIDA`, `PROXIMA`     |
| `pagina`        | Número de página desde 1            |
| `tamano_pagina` | Cantidad de registros entre 1 y 100 |

Ejemplo de consulta con filtros:

```http
GET /api/promociones?tipo=PORCENTAJE&activo=true&vigencia=VIGENTE&pagina=1&tamano_pagina=10
```

### Crear una promoción

```http
POST /api/promociones
Content-Type: application/json
```

```json
{
  "codigo": "PROMO-DEMO-001",
  "nombre": "Descuento especial de bebidas",
  "categoria": "Bebidas",
  "tipo": "PORCENTAJE",
  "parametros": {
    "porcentaje": 20,
    "tope": 50000
  },
  "vigente_desde": "2027-01-01",
  "vigente_hasta": "2027-12-31",
  "activo": true
}
```

El código de la promoción debe ser único.

### Actualizar una promoción

```http
PUT /api/promociones/1
Content-Type: application/json
```

```json
{
  "version": "0x0000000000000001",
  "promocion": {
    "codigo": "PROMO-DEMO-001",
    "nombre": "Descuento actualizado de bebidas",
    "categoria": "Bebidas",
    "tipo": "PORCENTAJE",
    "parametros": {
      "porcentaje": 25,
      "tope": 50000
    },
    "vigente_desde": "2027-01-01",
    "vigente_hasta": "2027-12-31",
    "activo": true
  }
}
```

El identificador y la versión utilizados en este ejemplo son ilustrativos. Para realizar una actualización se deben obtener los valores actuales mediante el endpoint de consulta de la promoción.

### Iniciar un recálculo

```http
POST /api/recalculos
Content-Type: application/json
```

```json
{
  "confirmar": true
}
```

El servidor devuelve HTTP `202 Accepted` junto con la información de la ejecución registrada.

El procesamiento continúa en segundo plano mediante el worker.

### Códigos de respuesta HTTP

| Código | Descripción                                                    |
| ------ | -------------------------------------------------------------- |
| `200`  | Consulta o actualización exitosa                               |
| `201`  | Recurso creado                                                 |
| `202`  | Solicitud aceptada para procesamiento asíncrono                |
| `400`  | Datos inválidos o incumplimiento de reglas de negocio          |
| `404`  | Recurso inexistente                                            |
| `409`  | Conflicto de concurrencia, código duplicado o ejecución activa |
| `500`  | Error interno del servidor                                     |
| `503`  | Base de datos no disponible                                    |

### Manejo de conflictos

Los errores de negocio relevantes cuentan con códigos identificables por la interfaz.

| Código                      | Descripción                                  |
| --------------------------- | -------------------------------------------- |
| `VERSION_CONFLICT`          | La promoción fue modificada por otro usuario |
| `DUPLICATE_CODE`            | El código de promoción ya existe             |
| `RECALCULATION_IN_PROGRESS` | Existe un recálculo pendiente o en curso     |

---

## 10. Kit de componentes

El proyecto incluye una librería independiente de componentes reutilizables ubicada en:

```text
packages/ui-kit
```

Nombre del paquete:

```text
@promociones/ui-kit
```

### Componentes incluidos

| Componente     | Responsabilidad                  |
| -------------- | -------------------------------- |
| `Button`       | Botones reutilizables            |
| `StatusBadge`  | Representación visual de estados |
| `DataTable<T>` | Tabla genérica tipada            |
| `BrandIcon`    | Identidad visual mediante SVG    |

### Compilación

Desde la raíz del proyecto, ejecutar:

```bash
npm run build:kit
```

Vite se utiliza en modo librería para generar los archivos distribuibles.

Entre los archivos generados se encuentran:

```text
packages/ui-kit/dist/
├── index.js
├── index.d.ts
└── styles.css
```

### Consumo desde la aplicación

La aplicación utiliza el kit mediante el nombre del paquete registrado en npm Workspaces.

```tsx
import { Button, StatusBadge, DataTable } from "@promociones/ui-kit";
```

Los estilos se consumen mediante la exportación correspondiente.

```tsx
import "@promociones/ui-kit/styles.css";
```

El paquete define sus puntos de entrada mediante `exports` y declara React y React DOM como `peerDependencies`.

Esto permite compartir las dependencias de React con la aplicación consumidora y mantener una separación entre el código de la aplicación y el código de la librería.

### SVG mediante SVGR

La configuración de Vite incluye `vite-plugin-svgr`, que permite importar archivos SVG como componentes React.

Esta funcionalidad se utiliza en el componente `BrandIcon`.

---

## 11. Storybook

Storybook permite visualizar y revisar los componentes del UI Kit de forma aislada.

Su configuración se encuentra en:

```text
packages/ui-kit/.storybook
```

Las historias de los componentes se encuentran en:

```text
packages/ui-kit/src/Components.stories.tsx
```

### Iniciar Storybook

Desde la raíz del proyecto, ejecutar:

```bash
npm run storybook
```

Abrir en el navegador:

[http://localhost:6006](http://localhost:6006)

### Historias disponibles

Dentro de la sección `Mercado/Componentes` se encuentran las siguientes historias.

| Historia | Contenido                        |
| -------- | -------------------------------- |
| Botones  | Variantes de botones             |
| Estados  | Representación visual de estados |
| Tabla    | Ejemplo de tabla genérica        |
| Logo     | Visualización del componente SVG |

### Generar la versión estática

```bash
npm run build:storybook
```

Los archivos resultantes se generan en:

```text
packages/ui-kit/storybook-static
```

Storybook funciona de manera independiente de SQL Server y del worker.

---

## 12. Pruebas automatizadas

El proyecto utiliza Vitest para comprobar las principales reglas de validación.

### Ejecutar las pruebas

```bash
npm test
```

### Ubicación

```text
tests/promociones.test.ts
```

### Casos incluidos

Actualmente se incluyen 24 casos de prueba.

#### Validaciones de promociones

- Creación de una promoción válida.
- Rechazo de porcentajes superiores a 90.
- Rechazo de porcentajes inferiores a 1.
- Aceptación del porcentaje máximo permitido.
- Rechazo de fechas invertidas.
- Aceptación de fechas iguales.
- Rechazo de nombres vacíos.
- Validación del producto obligatorio en promociones dos por uno.
- Rechazo de precios negativos.
- Validación de promociones de monto fijo.

#### Control de concurrencia

- Aceptación de una versión hexadecimal válida.
- Rechazo de versiones con formato incorrecto.

#### Paginación

- Rechazo de números de página inferiores a 1.
- Rechazo de tamaños de página superiores a 100.

#### Recálculo

- Rechazo de solicitudes sin confirmación válida.
- Aceptación de solicitudes confirmadas.

También se verifican la versión obligatoria al editar, los campos de auditoría reservados al servidor, los límites de tope y compra mínima, la correspondencia entre tipo y parámetros, el filtro de inactivas, los estados válidos y la confirmación booleana.

Vitest verifica los esquemas de validación sin conectarse a SQL Server. Las pruebas de integración se realizaron por separado en un entorno temporal. Los escenarios de la sección 13 permiten repetir la comprobación manualmente.

### Verificar el tipado

```bash
npm run typecheck
```

### Ejecutar ESLint

```bash
npm run lint
```

### Verificar el formato del código

```bash
npm run format:check
```

### Compilar el proyecto

```bash
npm run build
```

La compilación general incluye el kit de componentes, el worker y la aplicación web.

---

## 13. Pruebas funcionales

Para una demostración breve, crear una promoción, editarla en dos pestañas y revisar el historial. Después, iniciar un recálculo y recargar la página mientras avanza. Estos pasos crean registros de prueba. Usar un código nuevo en cada demostración.

### Verificación realizada antes de la entrega

- Se ejecutaron los siete scripts en una instancia aislada de SQL Server 2022. La carga inicial produjo 20 promociones, 23 registros de auditoría y 5 ejecuciones.
- Se probaron los cuatro tipos de promoción mediante la API. Ante dos ediciones con la misma versión, solo se guardó una y la otra devolvió HTTP 409.
- Con dos solicitudes simultáneas de recálculo, una devolvió HTTP 202 y la otra HTTP 409.
- En Chrome se comprobó la validación del formulario, la recarga tras un conflicto, el historial y la recuperación del progreso al actualizar la página.
- Para verificar ambos desenlaces se usaron 6 segundos de duración y probabilidades de fallo de 0 y 1 en el worker temporal. La configuración de desarrollo conserva 60 segundos y una probabilidad de 0.2.

### Escenario 1. Crear una promoción

1. Ingresar a la pantalla de promociones.
2. Seleccionar la opción para crear una promoción.
3. Completar los campos obligatorios.
4. Seleccionar el tipo `PORCENTAJE`.
5. Ingresar un porcentaje de 20.
6. Establecer un periodo de vigencia válido.
7. Guardar la información.

**Resultado esperado:** la promoción se registra y puede consultarse desde el listado.

### Escenario 2. Validar reglas de negocio

1. Abrir el formulario de creación.
2. Seleccionar una promoción de porcentaje.
3. Ingresar un porcentaje superior a 90.
4. Intentar guardar.
5. Repetir la prueba utilizando una fecha final anterior a la inicial.

**Resultado esperado:** se muestran los errores de validación y se evita guardar información inválida.

### Escenario 3. Verificar la concurrencia

1. Abrir la aplicación en dos pestañas diferentes.
2. Abrir la misma promoción en modo edición en ambas pestañas.
3. Modificar y guardar la promoción desde la primera pestaña.
4. Intentar guardar una modificación desde la segunda pestaña sin recargar los datos.

**Resultado esperado:** la segunda operación recibe un conflicto HTTP 409 y la aplicación informa que la promoción fue modificada previamente.

Los cambios realizados desde la primera pestaña se conservan.

### Escenario 4. Consultar la auditoría

1. Crear o editar una promoción.
2. Abrir su historial.
3. Consultar los valores registrados.

**Resultado esperado:** se visualizan los cambios, la fecha, la operación y el usuario responsable.

### Escenario 5. Ejecutar un recálculo

1. Verificar que el worker se encuentre en ejecución.
2. Ingresar a la pantalla de recálculos.
3. Solicitar un nuevo recálculo.
4. Confirmar la operación.
5. Observar la actualización del progreso.
6. Esperar el resultado final.

**Resultado esperado:** se registra una ejecución y se visualiza su avance hasta alcanzar un estado `OK` o `ERROR`.

### Escenario 6. Evitar ejecuciones simultáneas

1. Iniciar un recálculo.
2. Abrir una segunda pestaña o utilizar un cliente HTTP.
3. Intentar iniciar otra ejecución mientras la primera continúa activa.

**Resultado esperado:** la interfaz impide una nueva ejecución y el backend rechaza cualquier solicitud concurrente con HTTP 409.

### Escenario 7. Verificar la persistencia del proceso

1. Iniciar un recálculo.
2. Recargar la página durante su ejecución.
3. Consultar nuevamente la pantalla de recálculos.

**Resultado esperado:** la aplicación recupera el estado almacenado en SQL Server y continúa mostrando el progreso.

### Escenario 8. Simular un error controlado

Para comprobar el comportamiento ante fallos, modificar temporalmente la variable del worker.

```env
WORKER_FAILURE_RATE=1
```

Reiniciar el worker e iniciar una nueva ejecución.

**Resultado esperado:** el proceso finaliza con estado `ERROR` y registra el mensaje correspondiente.

Para comprobar una ejecución exitosa de forma determinista, utilizar:

```env
WORKER_FAILURE_RATE=0
```

Al finalizar las pruebas, restaurar la configuración original y reiniciar el worker.

```env
WORKER_FAILURE_RATE=0.2
```

---

## 14. Decisiones técnicas

### 14.1. Next.js Full Stack

Se utilizó Next.js con App Router para implementar la interfaz de usuario y los endpoints del backend dentro del mismo proyecto.

Esta decisión permite compartir tipos, esquemas de validación y configuraciones, además de simplificar la ejecución local y el despliegue.

La lógica de negocio se encuentra separada de los componentes visuales mediante servicios y módulos de acceso a datos.

### 14.2. Monorepo con npm Workspaces

Se eligió npm Workspaces para administrar los distintos módulos del proyecto desde una única raíz.

Sus principales ventajas para este caso son:

- Administración centralizada de dependencias.
- Reutilización del kit de componentes.
- Comandos de desarrollo unificados.
- Separación de responsabilidades.
- Facilidad para compilar los paquetes de manera independiente.

### 14.3. Procedimientos almacenados

Las operaciones principales de negocio se implementaron mediante procedimientos almacenados en SQL Server.

Esto permite centralizar las operaciones transaccionales, aplicar reglas de integridad y restringir los permisos del usuario de aplicación.

La comunicación entre Node.js y SQL Server se realiza mediante el paquete `mssql` utilizando parámetros tipados.

### 14.4. Control de concurrencia optimista

Cada promoción cuenta con una columna `ROWVERSION` administrada automáticamente por SQL Server.

Cuando el usuario consulta una promoción, recibe su versión actual.

Durante la actualización, la aplicación envía esa versión al procedimiento almacenado para comprobar que el registro conserve la versión esperada.

```mermaid
sequenceDiagram
    participant A as Usuario A
    participant B as Usuario B
    participant DB as SQL Server

    A->>DB: Consultar promoción
    DB-->>A: Versión 1

    B->>DB: Consultar promoción
    DB-->>B: Versión 1

    A->>DB: Actualizar con versión 1
    DB-->>A: Actualización correcta, versión 2

    B->>DB: Actualizar con versión 1
    DB-->>B: Conflicto de versión
```

Si la versión recibida ya cambió, se rechaza la actualización y se devuelve un conflicto HTTP 409.

Esta estrategia permite que varios usuarios consulten y editen información sin mantener una transacción abierta durante el tiempo que permanecen utilizando el formulario.

### 14.5. Auditoría transaccional

La creación o modificación de una promoción y su correspondiente registro de auditoría se realizan dentro de la misma transacción.

El procedimiento almacenado obtiene los valores necesarios, registra la modificación y guarda la información histórica.

Si una de las operaciones falla, se revierte la transacción.

Esto permite mantener la consistencia entre el estado actual de las promociones y su historial.

### 14.6. Procesamiento asíncrono mediante un worker

El recálculo de precios se desarrolló como un servicio independiente de Node.js debido a su duración y a la necesidad de continuar el procesamiento después de responder la solicitud HTTP.

El flujo general es el siguiente.

```mermaid
sequenceDiagram
    participant U as Usuario
    participant API as Next.js API
    participant DB as SQL Server
    participant W as Worker

    U->>API: Solicitar recálculo
    API->>DB: Registrar ejecución PENDIENTE
    DB-->>API: Identificador de ejecución
    API-->>U: HTTP 202 Accepted

    W->>DB: Tomar ejecución pendiente
    DB-->>W: Ejecución EN_CURSO

    loop Durante el procesamiento
        W->>DB: Actualizar progreso
        U->>API: Consultar estado
        API->>DB: Obtener ejecución
        DB-->>API: Estado y progreso
        API-->>U: Información actualizada
    end

    W->>DB: Registrar resultado OK o ERROR
```

El worker consulta periódicamente las ejecuciones pendientes y utiliza un procedimiento almacenado para tomar el trabajo de forma atómica.

El proceso simulado utiliza una duración aproximada de 60 segundos y una probabilidad de fallo del 20 % por ejecución.

La decisión aleatoria de fallo se realiza una sola vez por ejecución.

### 14.7. SQL Server como mecanismo de coordinación

Para el alcance de esta prueba se utilizó SQL Server para registrar y coordinar las ejecuciones pendientes.

El procedimiento encargado de tomar una ejecución realiza una actualización atómica mediante `UPDATE` y `OUTPUT`.

Esta solución permite mantener el estado persistido y reduce la cantidad de infraestructura necesaria para ejecutar el proyecto localmente.

### 14.8. Prevención de recálculos simultáneos

La prevención se realiza en diferentes niveles:

1. La interfaz controla la disponibilidad de la acción.
2. El backend gestiona las respuestas de conflicto.
3. Un índice único filtrado en SQL Server impide insertar una segunda ejecución abierta.
4. El procedimiento captura la infracción de unicidad y devuelve el error de negocio 51002.

La base de datos mantiene la restricción ante solicitudes concurrentes, incluso cuando provienen de diferentes clientes.

### 14.9. Monitoreo mediante polling

Se utilizó SWR para realizar consultas periódicas al backend y actualizar la información del proceso.

Durante una ejecución activa, la interfaz consulta el estado con mayor frecuencia.

Esta estrategia resulta adecuada para un proceso de aproximadamente un minuto de duración y permite recuperar el estado al recargar la página.

Para una mayor cantidad de usuarios concurrentes se podría evaluar una implementación mediante Server-Sent Events (SSE).

### 14.10. React Hook Form y Zod

React Hook Form se utiliza para administrar el estado de los formularios.

Zod permite definir esquemas de validación tipados y estructuras específicas para cada tipo de promoción.

Las validaciones relevantes también se ejecutan en el servidor para proteger la integridad de los datos recibidos.

### 14.11. Kit de componentes independiente

El kit se desarrolló como un paquete independiente para favorecer la reutilización y mantener una separación clara entre los componentes visuales y la lógica de negocio.

Vite permite generar una distribución consumible por otras aplicaciones y TypeScript proporciona las declaraciones de tipos correspondientes.

### 14.12. Despliegue standalone

La aplicación configura Next.js con:

```ts
output: "standalone";
```

Esta opción permite generar una distribución preparada para ejecutarse con Node.js y facilita la construcción de imágenes Docker mediante compilación multietapa.

---

## 15. Seguridad

Se implementaron las siguientes medidas de seguridad para el alcance de la prueba.

### Variables de entorno

Las credenciales se obtienen desde variables de entorno y permanecen fuera del repositorio.

Se incluyen archivos `.env.example` para documentar la configuración necesaria.

Las credenciales de conexión a SQL Server permanecen en los procesos del servidor y del worker.

### Principio de mínimo privilegio

Se creó el usuario `promociones_app` con permisos específicos para ejecutar los procedimientos almacenados requeridos.

La aplicación utiliza este usuario para sus operaciones habituales.

El usuario `sa` se utiliza únicamente para las tareas de administración y configuración inicial de la base de datos.

### Consultas parametrizadas

Los valores recibidos por la API se envían a SQL Server mediante parámetros tipados del paquete `mssql`.

Esto evita construir instrucciones SQL mediante concatenación de datos proporcionados por el usuario.

### Validación de entradas

Se validan, entre otros aspectos:

- Tipos de datos.
- Longitudes máximas.
- Identificadores.
- Fechas.
- Porcentajes.
- Valores monetarios.
- Parámetros de paginación.
- Versiones de registros.
- Confirmación del recálculo.

### Protección de módulos del servidor

La aplicación utiliza `server-only` en los módulos correspondientes para evitar su incorporación accidental al código ejecutado en el navegador.

### Configuración TLS

En el ambiente local se permite confiar en el certificado del contenedor de SQL Server.

En los ambientes de QA y producción se exige una conexión cifrada con validación del certificado.

### Usuario de auditoría

De acuerdo con el alcance de la prueba, se utiliza un usuario fijo definido mediante una variable de entorno.

```env
AUDIT_USER=admin.demo
```

La aplicación no requiere autenticación para su ejecución local.

---

## 16. Accesibilidad

La interfaz considera prácticas básicas de accesibilidad.

- Etiquetas asociadas a los campos de los formularios.
- Controles interactivos accesibles mediante teclado.
- Uso de elementos HTML semánticos.
- Mensajes de validación visibles.
- Estados identificados mediante texto y elementos visuales.
- Anuncios de actualizaciones del proceso mediante `aria-live`.
- Indicadores de progreso.
- Estados de carga y acciones deshabilitadas durante operaciones.

Como mejora futura se contempla una evaluación automatizada de accesibilidad y pruebas con lectores de pantalla.

---

## 17. Configuración por ambiente

La configuración de la aplicación se controla mediante la variable `APP_ENV`.

Los ambientes contemplados son:

```text
local
qa
production
```

### Configuración general

| Variable               | Local             | QA                   | Producción           |
| ---------------------- | ----------------- | -------------------- | -------------------- |
| `APP_ENV`              | `local`           | `qa`                 | `production`         |
| `DB_SERVER`            | Servidor local    | Servidor QA          | Servidor productivo  |
| `DB_ENCRYPT`           | `true`            | `true`               | `true`               |
| `DB_TRUST_CERTIFICATE` | `true`            | `false`              | `false`              |
| `DB_PASSWORD`          | Variable local    | Secreto del ambiente | Secreto del ambiente |
| `AUDIT_USER`           | Usuario de prueba | Usuario configurado  | Usuario configurado  |

Los archivos de configuración son validados mediante Zod.

Para QA y producción se deben proporcionar las variables correspondientes mediante el mecanismo de despliegue utilizado en cada ambiente.

El proyecto se entrega preparado para ejecutar la configuración local. Los ambientes remotos de QA y producción no forman parte de esta instalación.

---

## 18. Comandos disponibles

Todos los comandos se ejecutan desde la raíz del repositorio.

| Comando                   | Descripción                                   |
| ------------------------- | --------------------------------------------- |
| `npm ci`                  | Instalar dependencias                         |
| `npm run dev`             | Compilar el kit e iniciar la aplicación web   |
| `npm run dev:worker`      | Iniciar el worker                             |
| `npm run build`           | Compilar el proyecto completo                 |
| `npm run build:kit`       | Compilar el kit de componentes                |
| `npm run build:worker`    | Compilar el worker                            |
| `npm run typecheck`       | Verificar el tipado de los proyectos          |
| `npm run lint`            | Ejecutar ESLint sobre la aplicación web       |
| `npm run format`          | Aplicar formato mediante Prettier             |
| `npm run format:check`    | Verificar el formato del código               |
| `npm test`                | Ejecutar las pruebas automatizadas            |
| `npm run storybook`       | Iniciar Storybook                             |
| `npm run build:storybook` | Generar la distribución estática de Storybook |

### Comandos Docker

| Comando                                                | Descripción                                |
| ------------------------------------------------------ | ------------------------------------------ |
| `docker compose up -d`                                 | Levantar SQL Server                        |
| `docker compose ps`                                    | Consultar el estado de los servicios       |
| `docker compose logs -f sqlserver`                     | Consultar los registros de SQL Server      |
| `docker compose --profile completo up -d --build`      | Construir e iniciar la solución completa   |
| `docker compose --profile completo ps`                 | Consultar todos los contenedores           |
| `docker compose --profile completo logs -f web worker` | Consultar registros de aplicación y worker |
| `docker compose --profile completo down`               | Detener la solución completa               |

---

## 19. Solución de problemas

### SQL Server no inicia

Revisar los registros del contenedor.

```bash
docker compose logs --tail 50 sqlserver
```

Verificar que:

- Docker Desktop se encuentre iniciado.
- El puerto 1433 esté disponible.
- La contraseña de administrador cumpla con la política de complejidad de SQL Server.
- Exista memoria suficiente para ejecutar el contenedor.

Si se reutiliza un volumen existente, la contraseña del administrador corresponde a la configurada originalmente durante la inicialización del motor.

### No es posible conectarse desde SSMS

Utilizar la dirección IPv4 del servidor.

```text
127.0.0.1,1433
```

Comprobar que el método de autenticación seleccionado sea SQL Server Authentication.

Para el contenedor local, habilitar la opción de confiar en el certificado del servidor.

### Error de inicio de sesión de promociones_app

Verificar que:

1. El script `07-permisos.sql` se haya ejecutado correctamente.
2. La contraseña sea la generada durante la creación del login.
3. La aplicación web y el worker tengan configuradas las mismas credenciales.
4. Los procesos se hayan reiniciado después de modificar las variables de entorno.

Si se perdió la contraseña generada, se debe restablecer desde una cuenta administradora de SQL Server y actualizar ambos archivos de configuración.

### La aplicación no encuentra el UI Kit

Ejecutar desde la raíz:

```bash
npm ci
npm run build:kit
npm run dev
```

### El recálculo permanece en estado PENDIENTE

Verificar que el worker se encuentre iniciado.

```bash
npm run dev:worker
```

Si se utilizan contenedores, consultar sus registros.

```bash
docker compose --profile completo logs -f worker
```

### Un recálculo finaliza con ERROR

El worker se encuentra configurado para simular fallos en aproximadamente el 20 % de las ejecuciones.

Revisar el mensaje asociado a la ejecución para diferenciar un error simulado de un problema de conexión o procesamiento.

Para realizar una prueba sin fallos aleatorios, configurar temporalmente:

```env
WORKER_FAILURE_RATE=0
```

Reiniciar el worker después de modificar la configuración.

### Los cambios en las variables de entorno no se reflejan

Reiniciar los procesos de desarrollo.

Si se está utilizando Docker Compose, recrear los servicios afectados mediante:

```bash
docker compose --profile completo up -d --force-recreate web worker
```

---

## 20. Pendientes y mejoras para producción

### Priorización

Durante el desarrollo se priorizaron las funcionalidades centrales del ejercicio:

1. Integridad y consistencia de la información en SQL Server.
2. Gestión de promociones y validación de reglas de negocio.
3. Control de concurrencia y auditoría.
4. Procesamiento asíncrono y prevención de ejecuciones simultáneas.
5. Monitoreo del recálculo.
6. Reutilización de componentes.
7. Automatización de pruebas y preparación del despliegue.

También se incorporaron los puntos adicionales relacionados con Storybook, Vitest, SVGR y Docker.

### Pendientes y limitaciones actuales

| Pendiente                                                             | Motivo                                                                                     |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Incorporar pruebas de integración con SQL Server al repositorio       | Para ejecutarlas automáticamente se necesita una instancia aislada con datos reproducibles |
| Incorporar pruebas de extremo a extremo con Playwright al repositorio | La verificación en Chrome se realizó con un entorno temporal de pruebas                    |
| Inicialización automática del esquema SQL                             | Se mantuvieron scripts numerados para facilitar su ejecución y revisión individual         |
| Recuperación automática de ejecuciones interrumpidas abruptamente     | Requiere mecanismos adicionales de detección de trabajos abandonados                       |
| Evaluación completa de accesibilidad                                  | Se requiere validar la interfaz con herramientas especializadas y lectores de pantalla     |
| Integración y despliegue continuo                                     | El alcance se centró en la ejecución local reproducible                                    |
| Despliegue efectivo de QA y producción                                | Se implementó la configuración por ambiente sin provisionar infraestructura externa        |

### Mejoras propuestas para producción

#### Autenticación y autorización

Incorporaría un sistema de autenticación con gestión de roles y permisos.

Esto permitiría identificar al usuario real responsable de cada modificación y controlar las operaciones disponibles según su perfil.

#### Procesamiento asíncrono

Para escenarios con un volumen mayor de trabajos evaluaría una cola de mensajes especializada.

También incorporaría:

- Reintentos controlados.
- Identificadores de idempotencia.
- Registro periódico de actividad del worker.
- Detección de ejecuciones abandonadas.
- Recuperación ante interrupciones inesperadas.
- Políticas de tiempo máximo de procesamiento.

Actualmente, una interrupción abrupta que impida al worker registrar el resultado podría dejar una ejecución en estado `EN_CURSO`.

#### Integración con el proceso real

El worker implementa una simulación del sistema externo solicitado en el ejercicio.

En producción se reemplazaría esta simulación por una integración con el servicio real de recálculo, conservando el seguimiento del progreso y el registro de resultados.

#### Actualizaciones en tiempo real

Evaluaría Server-Sent Events para enviar actualizaciones desde el servidor y reducir la cantidad de consultas periódicas cuando exista un mayor número de usuarios concurrentes.

#### Observabilidad

Incorporaría registros estructurados, métricas y alertas para monitorear:

- Duración de las ejecuciones.
- Porcentaje de errores.
- Disponibilidad de SQL Server.
- Rendimiento de los endpoints.
- Estado del worker.
- Ejecuciones bloqueadas.

#### Gestión de secretos

Utilizaría un servicio especializado para almacenar y rotar credenciales, junto con certificados válidos y usuarios independientes para cada servicio.

#### Base de datos

Implementaría migraciones versionadas, políticas de respaldo, restauración, revisión de planes de ejecución y estrategias de mantenimiento del historial de auditoría.

#### Integración continua

Configuraría un pipeline que ejecute automáticamente:

1. Instalación de dependencias.
2. Análisis estático de código.
3. Verificación de tipos.
4. Pruebas unitarias.
5. Pruebas de integración.
6. Compilación del proyecto.
7. Construcción y validación de imágenes Docker.

---

## 21. Uso de inteligencia artificial

Durante el desarrollo de esta prueba técnica utilicé herramientas de inteligencia artificial generativa, principalmente ChatGPT y Codex, como apoyo para el análisis de requerimientos, la implementación, la resolución de problemas y la documentación del proyecto.

Las principales áreas en las que utilicé estas herramientas fueron las siguientes.

### Análisis y arquitectura

- Interpretación de los requerimientos funcionales y técnicos.
- Evaluación de alternativas para la arquitectura Full Stack.
- Organización del monorepo mediante npm Workspaces.
- Diseño de la separación de responsabilidades entre la aplicación web y el worker.

### Base de datos

- Diseño y revisión del modelo relacional en SQL Server.
- Generación de propuestas de scripts de creación de tablas e índices.
- Elaboración de procedimientos almacenados.
- Implementación de transacciones y auditoría.
- Aplicación del control de concurrencia mediante `ROWVERSION`.
- Diseño de restricciones para evitar ejecuciones simultáneas.
- Configuración de usuarios y permisos de ejecución.
- Generación de datos ficticios de prueba.

### Desarrollo de la aplicación

- Generación y adaptación de código para los endpoints de Next.js.
- Configuración de la conexión con SQL Server.
- Implementación de esquemas de validación con Zod.
- Desarrollo de formularios y componentes de interfaz.
- Implementación del procesamiento asíncrono mediante Node.js.
- Resolución de errores de compilación y tipado de TypeScript.

### Kit de componentes y Storybook

- Configuración de Vite en modo librería.
- Revisión de las exportaciones y dependencias del paquete.
- Configuración de Storybook para documentar los componentes.
- Elaboración de historias para representar diferentes estados visuales.
- Integración de archivos SVG mediante SVGR.

### Pruebas y documentación

- Preparación de casos de prueba para los endpoints.
- Elaboración de pruebas automatizadas con Vitest.
- Análisis de errores de configuración y ejecución.
- Apoyo en la configuración de Docker y Docker Compose.
- Redacción y organización de la documentación técnica.
- Revisión final con Codex, corrección de la importación de la fuente y pruebas de integración en una instancia temporal de SQL Server y Chrome.

El uso de estas herramientas incluyó explicaciones técnicas, propuestas de solución y generación de fragmentos y archivos de código.

La integración de las propuestas en el proyecto se realizó de manera progresiva, considerando los requerimientos del ejercicio y la necesidad de comprender las decisiones adoptadas para su posterior sustentación.

---

## Consideraciones finales

La solución fue desarrollada con fines de evaluación técnica utilizando información ficticia.

El recálculo de precios corresponde a una simulación del proceso externo descrito en el ejercicio.

El proyecto está preparado para ejecutarse localmente mediante Docker y Node.js, con los scripts SQL, archivos de configuración de ejemplo y comandos necesarios para reproducir el entorno de desarrollo.
