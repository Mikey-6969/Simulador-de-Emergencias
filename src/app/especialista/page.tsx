import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppShell } from "@/components/AppShell";
import { specialistNav } from "@/lib/nav";
import { PriorityChip, StatusChip } from "@/components/StatusChip";
import { SlaListCell } from "@/components/SlaInfo";
import { zoneLabel } from "@/lib/labels";
import { formatDateTime } from "@/lib/time";

export default async function EspecialistaPage({
  searchParams,
}: {
  searchParams: Promise<{ vista?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "CLIENTE") redirect("/cliente");

  const { vista } = await searchParams;
  const mine = vista === "mios" || session.role === "TECNICO";

  const tickets = await prisma.ticket.findMany({
    where: mine ? { assigneeId: session.id } : {},
    orderBy: { updatedAt: "desc" },
    include: {
      customer: { select: { name: true } },
      assignee: { select: { name: true } },
    },
  });

  const open = tickets.filter((t) => !["CERRADA", "CANCELADA"].includes(t.status)).length;
  const escaladas = tickets.filter((t) => t.status === "ESCALADA").length;
  const asignadas = tickets.filter((t) => t.status === "ASIGNADA").length;

  return (
    <AppShell
      brand="Portal Especialista"
      subtitle="Bandeja y asignación"
      userName={session.name}
      nav={specialistNav(session.role)}
      actions={
        <>
          <Link href="/especialista/nuevo" className="mila-btn mila-btn-primary">
            + Crear caso
          </Link>
        </>
      }
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl" style={{ fontFamily: "var(--font-fraunces), serif" }}>
            {mine ? "Asignados a mí" : "Bandeja de casos"}
          </h1>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Vista tipo ASMS: fecha de creación, respuesta estimada (SLA), estado, sede, responsable y prioridad.
          </p>
        </div>
      </div>

      <section className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="mila-panel p-4">
          <div className="text-sm" style={{ color: "var(--muted)" }}>Abiertos</div>
          <div className="text-3xl font-semibold">{open}</div>
        </div>
        <div className="mila-panel p-4">
          <div className="text-sm" style={{ color: "var(--muted)" }}>Escalados</div>
          <div className="text-3xl font-semibold">{escaladas}</div>
        </div>
        <div className="mila-panel p-4">
          <div className="text-sm" style={{ color: "var(--muted)" }}>Asignados</div>
          <div className="text-3xl font-semibold">{asignadas}</div>
        </div>
      </section>

      <section className="mila-panel overflow-x-auto">
        <div className="min-w-[1060px]">
          <div
            className="grid grid-cols-[1.05fr_1.35fr_0.95fr_0.95fr_0.85fr_0.8fr_0.75fr_1.25fr] gap-2 border-b border-[var(--line)] px-4 py-3 text-[11px] uppercase tracking-[0.12em]"
            style={{ color: "var(--muted)" }}
          >
            <span>Caso / creado</span>
            <span>Asunto</span>
            <span>Cliente</span>
            <span>Sede / servicio</span>
            <span>Responsable</span>
            <span>Estado</span>
            <span>Prioridad</span>
            <span>Respuesta estimada</span>
          </div>
          <div className="divide-y divide-[var(--line)]">
            {tickets.length === 0 ? (
              <p className="p-5" style={{ color: "var(--muted)" }}>
                No hay casos en esta vista.
              </p>
            ) : (
              tickets.map((t) => (
                <Link
                  key={t.id}
                  href={`/especialista/casos/${t.id}`}
                  className="grid grid-cols-[1.05fr_1.35fr_0.95fr_0.95fr_0.85fr_0.8fr_0.75fr_1.25fr] items-center gap-2 px-4 py-3 text-sm transition hover:bg-white/5"
                >
                  <div>
                    <strong className="block">{t.number}</strong>
                    <span className="text-xs" style={{ color: "var(--muted)" }}>
                      {formatDateTime(t.createdAt)}
                    </span>
                  </div>
                  <span className="truncate">{t.title}</span>
                  <span style={{ color: "var(--muted)" }}>{t.customer.name}</span>
                  <span style={{ color: "var(--muted)" }}>
                    {zoneLabel[t.customerZone]} · {t.serviceType}
                  </span>
                  <span style={{ color: "var(--muted)" }}>{t.assignee?.name || "—"}</span>
                  <StatusChip status={t.status} />
                  <PriorityChip priority={t.priority} />
                  <SlaListCell
                    createdAt={t.createdAt}
                    priority={t.priority}
                    status={t.status}
                    closedAt={t.closedAt}
                  />
                </Link>
              ))
            )}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
