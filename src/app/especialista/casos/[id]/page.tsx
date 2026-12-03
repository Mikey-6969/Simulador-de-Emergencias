import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { canAccessTicket } from "@/lib/tickets";
import { LogoutButton } from "@/components/LogoutButton";
import { CaseOutcomeBanner } from "@/components/CaseOutcomeBanner";
import { PriorityChip, StatusChip } from "@/components/StatusChip";
import { SlaDetailCard, SlaHeaderSummary } from "@/components/SlaInfo";
import { zoneLabel } from "@/lib/labels";
import { loadCaseInfo } from "@/lib/notify";
import { formatDateTime } from "@/lib/time";
import {
  normalizePhone,
  renderWhatsApp,
  statusLeadSentence,
  whatsappClickToChatUrl,
} from "@/lib/channels";
import { SpecialistActions } from "./SpecialistActions";

type Props = { params: Promise<{ id: string }> };

export default async function EspecialistaCasoPage({ params }: Props) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "CLIENTE") redirect("/cliente");

  const { id } = await params;
  const ticket = await prisma.ticket.findUnique({
    where: { id },
    include: {
      customer: true,
      assignee: true,
      aiAnalyses: { orderBy: { createdAt: "desc" } },
      escalations: { include: { creator: true }, orderBy: { createdAt: "desc" } },
      assignments: {
        include: { technician: { include: { user: true } } },
        orderBy: [{ score: "desc" }, { createdAt: "desc" }],
      },
      visits: {
        include: { technician: { include: { user: true } } },
        orderBy: { scheduledAt: "asc" },
      },
      closures: { orderBy: { createdAt: "desc" }, take: 3 },
      attachments: {
        where: { closureId: { not: null } },
        select: { id: true, fileName: true, closureId: true },
        orderBy: { createdAt: "asc" },
      },
      timeline: { include: { actor: true }, orderBy: { createdAt: "asc" } },
    },
  });
  if (!ticket) notFound();
  if (!canAccessTicket(session.role, session.id, ticket)) redirect("/especialista");

  const technicians = await prisma.technicianProfile.findMany({
    where: { available: true },
    include: { user: true },
  });
  const assignedProfile =
    technicians.find((t) => t.userId === ticket.assigneeId) ||
    ticket.assignments.find((a) => a.status === "ASIGNADA")?.technician ||
    null;
  const latestAi = ticket.aiAnalyses[0] || null;
  const history = await prisma.ticket.findMany({
    where: { customerId: ticket.customerId, id: { not: ticket.id } },
    orderBy: { createdAt: "desc" },
    take: 5,
    select: {
      id: true,
      number: true,
      title: true,
      status: true,
      createdAt: true,
      closures: { orderBy: { createdAt: "desc" }, take: 1, select: { solution: true, outcome: true } },
    },
  });

  const caso = await loadCaseInfo(ticket.id);
  const outcomeEvent = [...ticket.timeline]
    .reverse()
    .find(
      (ev) =>
        ev.type === "CANCELLED" ||
        (ev.type === "STATUS" &&
          (String((ev.meta as { status?: string } | null)?.status ?? "").includes(
            ticket.status,
          ) ||
            /cancelad|solucionad|cerrad/i.test(ev.message))),
    );
  const outcomeReason =
    ticket.status === "CANCELADA"
      ? ((outcomeEvent?.meta as { reason?: string } | null)?.reason ||
          (outcomeEvent?.message.match(/:\s*(.+)$/)?.[1] ?? null))
      : null;
  // Técnicos solo pueden avisar al cliente; admin/coordinador ven ambos botones.
  const canNotifyTechnician = session.role !== "TECNICO";
  const clientLead = statusLeadSentence({ number: ticket.number, status: ticket.status });
  const waTargets = [
    {
      key: "cliente",
      label: "Avisar al cliente",
      name: ticket.customer.name,
      phone: normalizePhone(ticket.customer.phone),
      title:
        ticket.status === "CANCELADA"
          ? "Caso cancelado"
          : ticket.status === "CERRADA"
            ? "Caso solucionado"
            : "Estado de tu caso",
      body: clientLead,
    },
    ...(canNotifyTechnician && ticket.assignee
      ? [
          {
            key: "tecnico",
            label: "Avisar al técnico",
            name: ticket.assignee.name,
            phone: normalizePhone(ticket.assignee.phone),
            title: "Caso asignado",
            body: `se te asignó el caso ${ticket.number}.`,
          },
        ]
      : []),
  ].map((t) => ({
    ...t,
    href: t.phone
      ? whatsappClickToChatUrl(
          t.phone,
          renderWhatsApp({ recipientName: t.name, title: t.title, body: t.body, caso }),
        )
      : null,
  }));

  return (
    <main className="mila-shell py-8">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <Link href="/especialista" className="text-sm" style={{ color: "var(--muted)" }}>
            ← Bandeja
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

      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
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
          <div className="grid gap-2 text-sm md:grid-cols-2">
            <p>Cliente: {ticket.customer.name}</p>
            <p>Servicio: {ticket.serviceType}</p>
            <p>Correo: {ticket.customer.email}</p>
            <p>Técnico: {ticket.assignee?.name || "Sin asignar"}</p>
            <p>Fecha de creación: {formatDateTime(ticket.createdAt)}</p>
          </div>

          <div className="rounded-2xl border border-[var(--line)] p-4 text-sm">
            <h3 className="mb-2 font-semibold">Notificar por WhatsApp</h3>
            <p className="mb-3 text-xs" style={{ color: "var(--muted)" }}>
              Abre WhatsApp con el mensaje del caso ya escrito; solo falta pulsar enviar.
            </p>
            <div className="flex flex-wrap gap-2">
              {waTargets.map((t) =>
                t.href ? (
                  <a
                    key={t.key}
                    href={t.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mila-btn mila-btn-primary"
                  >
                    {t.label} · {t.name}
                  </a>
                ) : (
                  <span key={t.key} className="mila-chip">
                    {t.label}: sin celular registrado
                  </span>
                ),
              )}
            </div>
          </div>

          {latestAi ? (
            <div className="rounded-2xl border border-[var(--line)] p-4 text-sm">
              <h3 className="mb-2 font-semibold">Último análisis IA</h3>
              <p className="mb-1 text-xs" style={{ color: "var(--muted)" }}>
                Decisión: {latestAi.decision}
                {latestAi.reviewerNotes ? ` · ${latestAi.reviewerNotes}` : ""}
              </p>
              <p>{latestAi.problemSummary}</p>
              <pre className="mt-2 whitespace-pre-wrap opacity-90">
                {latestAi.recommendations}
              </pre>
            </div>
          ) : null}

          {ticket.escalations[0] ? (
            <div className="rounded-2xl border border-[rgba(240,163,94,0.35)] p-4 text-sm">
              <h3 className="mb-2 font-semibold">Escalamiento</h3>
              <p>{ticket.escalations[0].reason}</p>
              <p style={{ color: "var(--muted)" }}>
                Por {ticket.escalations[0].creator.name}
              </p>
            </div>
          ) : null}

          {history.length ? (
            <div className="rounded-2xl border border-[var(--line)] p-4 text-sm">
              <h3 className="mb-2 font-semibold">Antecedentes del cliente</h3>
              <ul className="space-y-2">
                {history.map((h) => (
                  <li key={h.id}>
                    <Link href={`/especialista/casos/${h.id}`} className="font-medium underline">
                      {h.number}
                    </Link>{" "}
                    · {h.title} · {h.status}
                    {h.closures[0] ? (
                      <span style={{ color: "var(--muted)" }}> — {h.closures[0].solution.slice(0, 90)}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {ticket.closures[0] ? (
            <div className="rounded-2xl border border-[var(--line)] p-4 text-sm">
              <h3 className="mb-2 font-semibold">Último cierre</h3>
              <p>Resultado: {ticket.closures[0].outcome}</p>
              <p className="mt-2" style={{ color: "var(--muted)" }}>
                {ticket.closures[0].diagnosis}
              </p>
              <p className="mt-1">{ticket.closures[0].solution}</p>
              <dl className="mt-3 grid gap-1 text-xs" style={{ color: "var(--muted)" }}>
                {ticket.closures[0].timeSpentMinutes ? (
                  <div>Tiempo empleado: {ticket.closures[0].timeSpentMinutes} min</div>
                ) : null}
                {ticket.closures[0].partsUsed ? (
                  <div>Repuestos: {ticket.closures[0].partsUsed}</div>
                ) : null}
                {ticket.closures[0].recommendations ? (
                  <div>Recomendaciones: {ticket.closures[0].recommendations}</div>
                ) : null}
                {ticket.closures[0].receivedBy ? (
                  <div>
                    Recibido por: {ticket.closures[0].receivedBy}
                    {ticket.closures[0].customerConfirmed ? " (conforme)" : ""}
                  </div>
                ) : null}
              </dl>
              <Link
                href={`/especialista/casos/${ticket.id}/cierre`}
                className="mila-btn mila-btn-ghost mt-3 inline-block"
              >
                Ver formato de cierre
              </Link>
              {ticket.attachments.filter((a) => a.closureId === ticket.closures[0].id).length ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {ticket.attachments
                    .filter((a) => a.closureId === ticket.closures[0].id)
                    .map((a) => (
                      <a
                        key={a.id}
                        href={`/api/attachments/${a.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="mila-chip"
                      >
                        Evidencia: {a.fileName}
                      </a>
                    ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </section>

        <section className="space-y-6">
          <SpecialistActions
            ticketId={ticket.id}
            status={ticket.status}
            role={session.role}
            assignments={ticket.assignments.map((a) => ({
              id: a.id,
              status: a.status,
              score: a.score,
              rationale: a.rationale,
              technicianProfileId: a.technicianProfileId,
              technicianName: a.technician.user.name,
            }))}
            technicians={technicians.map((t) => ({
              id: t.id,
              name: t.user.name,
              zones: t.zones as string[],
              skills: t.skills as string[],
            }))}
            visits={ticket.visits.map((v) => ({
              id: v.id,
              windowMinutes: v.windowMinutes,
              scheduledAt: v.scheduledAt.toISOString(),
              status: v.status,
              address: v.address,
              notes: v.notes,
              technicianName: v.technician.user.name,
            }))}
            assignedProfileId={assignedProfile?.id || null}
            latestAi={
              latestAi
                ? {
                    id: latestAi.id,
                    decision: latestAi.decision,
                    suggestedPriority: latestAi.suggestedPriority,
                    confidence: latestAi.confidence,
                  }
                : null
            }
          />

          <div className="mila-panel p-6">
            <h3 className="mb-3 font-semibold">Timeline</h3>
            <ul className="space-y-3 text-sm">
              {ticket.timeline.map((ev) => (
                <li key={ev.id} className="border-l border-[var(--line)] pl-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-medium">
                      {ev.type}
                      {ev.actor ? ` · ${ev.actor.name}` : ""}
                    </span>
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
