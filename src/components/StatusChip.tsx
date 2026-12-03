import { TicketStatus, Priority } from "@prisma/client";
import { priorityLabel, statusLabel } from "@/lib/labels";

export function StatusChip({ status }: { status: TicketStatus }) {
  const tone =
    status === "CANCELADA"
      ? "border-[rgba(160,170,180,0.55)] bg-[rgba(120,130,140,0.22)] text-[#d5dde4]"
      : status === "CERRADA"
        ? "border-[rgba(98,210,138,0.5)] bg-[rgba(98,210,138,0.14)] text-[#9beab4]"
        : status === "ESCALADA" || status === "VISITA_PROGRAMADA"
          ? "border-[rgba(240,163,94,0.45)] text-[#ffd2a8]"
          : status === "EN_ATENCION" || status === "ASIGNADA"
            ? "border-[rgba(47,211,193,0.45)] text-[#8ef0e4]"
            : "";
  return <span className={`mila-chip ${tone}`}>{statusLabel[status]}</span>;
}

export function PriorityChip({ priority }: { priority: Priority }) {
  const tone =
    priority === "CRITICA"
      ? "border-[rgba(255,107,107,0.45)] text-[#ffb4b4]"
      : priority === "ALTA"
        ? "border-[rgba(240,163,94,0.45)] text-[#ffd2a8]"
        : "";
  return <span className={`mila-chip ${tone}`}>{priorityLabel[priority]}</span>;
}
