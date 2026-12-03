import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { canAccessTicket } from "@/lib/tickets";
import { LogoutButton } from "@/components/LogoutButton";
import { CaseOutcomeBanner } from "@/components/CaseOutcomeBanner";
import { PriorityChip, StatusChip } from "@/components/StatusChip";
import { SlaDetailCard, SlaHeaderSummary } from "@/components/SlaInfo";
import { zoneLabel } from "@/lib/labels";
import { formatDateTime } from "@/lib/time";
import { EscalateButton } from "./EscalateButton";

type Props = { params: Promise<{ id: string }> };

export default async function ClienteCasoPage({ params }: Props) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { id } = await params;

  const ticket = await prisma.ticket.findUnique({
    where: { id },
    include: {
      aiAnalyses: { orderBy: { createdAt: "desc" }, take: 1 },
      timeline: { orderBy: { createdAt: "asc" }, include: { actor: { select: { name: true } } } },
      attachments: { orderBy: { createdAt: "desc" } },
      assignee: { select: { name: true } },
    },
  });
  if (!ticket) notFound();
  if (!canAccessTicket(session.role, session.id, ticket)) redirect("/cliente");

  const ai = ticket.aiAnalyses[0];
  const outcomeEvent = [...ticket.timeline]
    .reverse()
    .find(
      (ev) =>
        ev.type === "CANCELLED" ||
        (ev.type === "STATUS" && /cancelad|solucionad|cerrad|CANCELADA|CERRADA/i.test(ev.message)),
    );
  const outcomeReason =
    ticket.status === "CANCELADA"
      ? ((outcomeEvent?.meta as { reason?: string } | null)?.reason ||
          (outcomeEvent?.message.match(/:\s*(.+)$/)?.[1] ?? null))
      : null;

  return (
    <main className="mila-shell py-8">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <Link href="/cliente/mis-casos" className="text-sm" style={{ color: "var(--muted)" }}>
            ← Mis casos
          </Link>
          <h1 className="mt-2 text-3xl" style={{ fontFamily: "var(--font-fraunces), serif" }}>
            {ticket.number}
          </h1>
          <SlaHeaderSummary
            createdAt={ticket.createdAt}
            priority={ticket.priority}
            status={ticket.status}
            closedAt={ticket.closedAt}
          />
        </div>
        <LogoutButton />
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="mila-panel space-y-4 p-6">
          <div className="flex flex-wrap gap-2">
            <StatusChip status={ticket.status} />
            <PriorityChip priority={ticket.priority} />
            <span className="mila-chip">{zoneLabel[ticket.customerZone]}</span>
          </div>
          <CaseOutcomeBanner
            status={ticket.status}
            closedAt={ticket.closedAt ?? outcomeEvent?.createdAt}
            actorName={outcomeEvent?.actor?.name}
            reason={outcomeReason}
          />
          <SlaDetailCard
            createdAt={ticket.createdAt}
            priority={ticket.priority}
            status={ticket.status}
            closedAt={ticket.closedAt}
          />
          <h2 className="text-2xl font-semibold">{ticket.title}</h2>
          <p style={{ color: "var(--muted)" }}>{ticket.description}</p>
          <div className="space-y-1 text-sm">
            <p>Fecha de creación: {formatDateTime(ticket.createdAt)}</p>
            <p>Servicio: {ticket.serviceType}</p>
            {ticket.assignee ? <p>Técnico: {ticket.assignee.name}</p> : null}
          </div>
          {ticket.attachments.length ? (
            <div className="space-y-2">
              <h3 className="font-semibold">Evidencias</h3>
              <div className="flex flex-wrap gap-2">
                {ticket.attachments.map((file) => (
                  <a
                    key={file.id}
                    href={`/api/attachments/${file.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block overflow-hidden rounded-xl border border-[var(--line)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/api/attachments/${file.id}`}
                      alt={file.fileName}
                      className="h-24 w-24 object-cover"
                    />
                  </a>
                ))}
              </div>
            </div>
          ) : null}
          {["DIAGNOSTICO_REMOTO", "PENDIENTE_ESCALAMIENTO"].includes(ticket.status) ? (
            <EscalateButton ticketId={ticket.id} />
          ) : null}
        </section>

        <section className="space-y-6">
          <div className="mila-panel p-6">
            <h3 className="mb-3 text-lg font-semibold">Agente IA</h3>
            {ai ? (
              <div className="space-y-2 text-sm" style={{ color: "var(--muted)" }}>
                <p>
                  <strong className="text-[var(--text)]">Resumen:</strong> {ai.problemSummary}
                </p>
                <p>
                  <strong className="text-[var(--text)]">Ambigüedades:</strong> {ai.ambiguities}
                </p>
                <pre className="whitespace-pre-wrap rounded-xl bg-black/20 p-3 text-[var(--text)]">
                  {ai.recommendations}
                </pre>
                <p>Confianza: {(ai.confidence * 100).toFixed(0)}%</p>
              </div>
            ) : (
              <p style={{ color: "var(--muted)" }}>Sin análisis aún.</p>
            )}
          </div>

          <div className="mila-panel p-6">
            <h3 className="mb-3 text-lg font-semibold">Línea de tiempo</h3>
            <ul className="space-y-3 text-sm">
              {ticket.timeline.map((ev) => (
                <li key={ev.id} className="border-l border-[var(--line)] pl-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-medium">{ev.type}</span>
                    <time className="text-xs" style={{ color: "var(--muted)" }}>
                      {formatDateTime(ev.createdAt)}
                    </time>
                  </div>
                  <div style={{ color: "var(--muted)" }}>{ev.message}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </main>
  );
}
