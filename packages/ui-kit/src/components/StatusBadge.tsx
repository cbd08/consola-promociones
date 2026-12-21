export type Status =
  | "ACTIVA"
  | "INACTIVA"
  | "PENDIENTE"
  | "EN_CURSO"
  | "OK"
  | "ERROR"
  | "VIGENTE"
  | "VENCIDA"
  | "PROXIMA";

interface StatusBadgeProps {
  status: Status;
}

const labels: Record<Status, string> = {
  ACTIVA: "Activa",
  INACTIVA: "Inactiva",
  PENDIENTE: "Pendiente",
  EN_CURSO: "En curso",
  OK: "Completado",
  ERROR: "Error",
  VIGENTE: "Vigente",
  VENCIDA: "Vencida",
  PROXIMA: "Próxima",
};

export function StatusBadge({
  status,
}: StatusBadgeProps) {
  return (
    <span
      className={`ui-badge ui-badge-${status.toLowerCase()}`}
    >
      <span
        className="ui-badge-dot"
        aria-hidden="true"
      />

      {labels[status]}
    </span>
  );
}