import {
  Button,
  StatusBadge,
  DataTable,
  BrandIcon,
} from "./index";

export default {
  title: "Mercado/Componentes",
};

export const Botones = {
  render: () => (
    <div
      style={{
        display: "flex",
        gap: 15,
        flexWrap: "wrap",
      }}
    >
      <Button>Guardar</Button>

      <Button variant="secondary">
        Cancelar
      </Button>

      <Button variant="danger">
        Desactivar
      </Button>

      <Button loading>
        Guardando
      </Button>

      <Button disabled>
        Deshabilitado
      </Button>
    </div>
  ),
};

export const Estados = {
  render: () => (
    <div
      style={{
        display: "flex",
        gap: 15,
        flexWrap: "wrap",
      }}
    >
      <StatusBadge status="ACTIVA" />
      <StatusBadge status="INACTIVA" />
      <StatusBadge status="PENDIENTE" />
      <StatusBadge status="EN_CURSO" />
      <StatusBadge status="OK" />
      <StatusBadge status="ERROR" />
    </div>
  ),
};

export const Tabla = {
  render: () => (
    <DataTable
      caption="Promociones de ejemplo"
      data={[
        {
          id: 1,
          nombre: "Oferta televisores",
          activo: true,
        },
        {
          id: 2,
          nombre: "Oferta bebidas",
          activo: false,
        },
      ]}
      rowKey={(row) => row.id}
      columns={[
        {
          key: "id",
          header: "ID",
          render: (row) => row.id,
        },
        {
          key: "nombre",
          header: "Nombre",
          render: (row) => row.nombre,
        },
        {
          key: "estado",
          header: "Estado",
          render: (row) => (
            <StatusBadge
              status={
                row.activo ? "ACTIVA" : "INACTIVA"
              }
            />
          ),
        },
      ]}
    />
  ),
};

export const Logo = {
  render: () => (
    <BrandIcon width={80} height={80} />
  ),
};