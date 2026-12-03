import { Priority, TicketStatus } from "@prisma/client";
import { priorityLabel } from "@/lib/labels";
import { computeSla, type SlaInfo, type SlaTone } from "@/lib/sla";

const TONE_CLASS: Record<SlaTone, string> = {
  ok: "border-[rgba(98,210,138,0.45)] text-[#9beab4]",
  warn: "border-[rgba(240,163,94,0.5)] text-[#ffd2a8]",
  danger: "border-[rgba(255,107,107,0.55)] text-[#ffb4b4]",
  muted: "",
};

export function SlaStatusChip({ sla }: { sla: SlaInfo }) {
  return <span className={`mila-chip text-xs ${TONE_CLASS[sla.tone]}`}>{sla.statusText}</span>;
}

export function SlaListCell({
  createdAt,
  priority,
  status,
  closedAt,
}: {
  createdAt: Date | string;
  priority: Priority;
  status: TicketStatus;
  closedAt?: Date | string | null;
}) {
  const sla = computeSla({ createdAt, priority, status, closedAt });
  return (
    <div className="space-y-1">
      <div className="text-xs" style={{ color: "var(--muted)" }}>
        Antes de: <span className="text-[var(--text)]">{sla.targetFormatted}</span>
      </div>
      <SlaStatusChip sla={sla} />
    </div>
  );
}

export function SlaHeaderSummary({
  createdAt,
  priority,
  status,
  closedAt,
}: {
  createdAt: Date | string;
  priority: Priority;
  status: TicketStatus;
  closedAt?: Date | string | null;
}) {
  const sla = computeSla({ createdAt, priority, status, closedAt });
  return (
    <div
      className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm"
      data-testid="case-sla-header"
      style={{ color: "var(--muted)" }}
    >
      <span>
        Creado: <span className="text-[var(--text)]">{sla.createdFormatted}</span>
      </span>
      <span aria-hidden>·</span>
      <span>
        Respuesta estimada antes de:{" "}
        <span className="text-[var(--text)]">{sla.targetFormatted}</span>
      </span>
      <SlaStatusChip sla={sla} />
    </div>
  );
}

export function SlaDetailCard({
  createdAt,
  priority,
  status,
  closedAt,
}: {
  createdAt: Date | string;
  priority: Priority;
  status: TicketStatus;
  closedAt?: Date | string | null;
}) {
  const sla = computeSla({ createdAt, priority, status, closedAt });
  return (
    <div
      className="rounded-2xl border border-[var(--line)] bg-black/15 p-4 text-sm"
      data-testid="case-sla-detail"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs uppercase tracking-[0.12em]" style={{ color: "var(--muted)" }}>
            Tiempo estimado de respuesta · SLA {priorityLabel[priority]} ({sla.slaLabel})
          </div>
          <div className="mt-1 font-medium">
            Respuesta estimada antes de: <strong>{sla.targetFormatted}</strong>
          </div>
        </div>
        <SlaStatusChip sla={sla} />
      </div>
      <div className="mt-2 text-xs" style={{ color: "var(--muted)" }}>
        Fecha de creación: <span className="text-[var(--text)]">{sla.createdFormatted}</span> (hora
        Bogotá)
      </div>
    </div>
  );
}
