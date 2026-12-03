import { Priority, TicketStatus } from "@prisma/client";
import { formatDateTime } from "./time";

/** Tiempo estimado de respuesta (SLA) en horas según prioridad. */
export const SLA_HOURS_BY_PRIORITY: Record<Priority, number> = {
  CRITICA: 1,
  ALTA: 4,
  MEDIA: 8,
  BAJA: 24,
};

export type SlaState =
  | "EN_TIEMPO"
  | "PROXIMO"
  | "VENCIDO"
  | "CUMPLIDO"
  | "VENCIDO_CERRADO"
  | "CANCELADO";

export type SlaTone = "ok" | "warn" | "danger" | "muted";

export type SlaInfo = {
  slaHours: number;
  slaLabel: string;
  createdAt: Date;
  createdFormatted: string;
  targetAt: Date;
  targetFormatted: string;
  state: SlaState;
  tone: SlaTone;
  statusText: string;
  overdue: boolean;
};

export function formatDurationMs(ms: number): string {
  const totalMin = Math.max(1, Math.round(Math.abs(ms) / 60_000));
  if (totalMin < 60) return `${totalMin} min`;
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  if (hours < 24) return mins ? `${hours} h ${mins} min` : `${hours} h`;
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return remHours ? `${days} d ${remHours} h` : `${days} d`;
}

export function computeSla(input: {
  createdAt: Date | string | number;
  priority: Priority;
  status: TicketStatus;
  closedAt?: Date | string | number | null;
  now?: Date;
}): SlaInfo {
  const createdAt = new Date(input.createdAt);
  const slaHours = SLA_HOURS_BY_PRIORITY[input.priority] ?? SLA_HOURS_BY_PRIORITY.MEDIA;
  const slaMs = slaHours * 3_600_000;
  const targetAt = new Date(createdAt.getTime() + slaMs);
  const createdFormatted = formatDateTime(createdAt);
  const targetFormatted = formatDateTime(targetAt);
  const slaLabel = `${slaHours} h`;
  const now = input.now ?? new Date();

  if (input.status === "CANCELADA") {
    return {
      slaHours,
      slaLabel,
      createdAt,
      createdFormatted,
      targetAt,
      targetFormatted,
      state: "CANCELADO",
      tone: "muted",
      statusText: "Cancelado",
      overdue: false,
    };
  }

  if (input.status === "CERRADA") {
    const resolvedAt = input.closedAt ? new Date(input.closedAt) : now;
    const diffMs = targetAt.getTime() - resolvedAt.getTime();
    if (diffMs >= 0) {
      return {
        slaHours,
        slaLabel,
        createdAt,
        createdFormatted,
        targetAt,
        targetFormatted,
        state: "CUMPLIDO",
        tone: "ok",
        statusText: "Cerrado a tiempo",
        overdue: false,
      };
    }
    return {
      slaHours,
      slaLabel,
      createdAt,
      createdFormatted,
      targetAt,
      targetFormatted,
      state: "VENCIDO_CERRADO",
      tone: "warn",
      statusText: `Cerrado con retraso (+${formatDurationMs(-diffMs)})`,
      overdue: true,
    };
  }

  const remainingMs = targetAt.getTime() - now.getTime();
  if (remainingMs <= 0) {
    return {
      slaHours,
      slaLabel,
      createdAt,
      createdFormatted,
      targetAt,
      targetFormatted,
      state: "VENCIDO",
      tone: "danger",
      statusText: `Vencido hace ${formatDurationMs(-remainingMs)}`,
      overdue: true,
    };
  }

  const nearThreshold = Math.min(slaMs * 0.25, 60 * 60_000);
  const isNear = remainingMs <= nearThreshold;
  const duration = formatDurationMs(remainingMs);
  const prefix = /^1\s/.test(duration) ? "Falta" : "Faltan";

  return {
    slaHours,
    slaLabel,
    createdAt,
    createdFormatted,
    targetAt,
    targetFormatted,
    state: isNear ? "PROXIMO" : "EN_TIEMPO",
    tone: isNear ? "warn" : "ok",
    statusText: `${prefix} ${duration}`,
    overdue: false,
  };
}
