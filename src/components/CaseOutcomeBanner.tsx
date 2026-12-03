import { TicketStatus } from "@prisma/client";
import { formatDateTime } from "@/lib/time";

export type CaseOutcomeBannerProps = {
  status: TicketStatus;
  closedAt?: Date | string | null;
  actorName?: string | null;
  reason?: string | null;
};

export function CaseOutcomeBanner({ status, closedAt, actorName, reason }: CaseOutcomeBannerProps) {
  if (status !== "CANCELADA" && status !== "CERRADA") return null;

  const when = closedAt ? formatDateTime(closedAt) : null;
  const by = actorName?.trim() || null;
  const cancelled = status === "CANCELADA";

  const headline = cancelled ? "Este caso fue cancelado" : "Caso solucionado";
  const detailParts = [
    when ? (cancelled ? `el ${when}` : `el ${when}`) : null,
    by ? `por ${by}` : null,
  ].filter(Boolean);

  return (
    <div
      className={`rounded-2xl border px-4 py-3 text-sm ${
        cancelled
          ? "border-[rgba(160,170,180,0.5)] bg-[rgba(120,130,140,0.18)]"
          : "border-[rgba(98,210,138,0.45)] bg-[rgba(98,210,138,0.12)]"
      }`}
      role="status"
    >
      <div className="font-semibold">
        {headline}
        {detailParts.length ? ` ${detailParts.join(" ")}` : ""}.
      </div>
      {cancelled && reason ? (
        <p className="mt-1" style={{ color: "var(--muted)" }}>
          Motivo: {reason}
        </p>
      ) : null}
      {!cancelled ? (
        <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
          El caso quedó cerrado y ya no aparece en la bandeja de abiertos.
        </p>
      ) : (
        <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
          El caso ya no aparece en la bandeja de abiertos.
        </p>
      )}
    </div>
  );
}
