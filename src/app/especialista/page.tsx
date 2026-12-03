import Link from "next/link";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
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
  const assignedOnly = vista === "mios" || session.role === "TECNICO";
  const filter =
    vista === "cancelados"
      ? ("cancelados" as const)
      : vista === "cerrados"
        ? ("cerrados" as const)
        : vista === "todos"
          ? ("todos" as const)
          : ("abiertos" as const);

  const where: Prisma.TicketWhereInput = {
    ...(assignedOnly ? { assigneeId: session.id } : {}),
    ...(filter === "cancelados"
      ? { status: "CANCELADA" }
      : filter === "cerrados"
        ? { status: { in: ["CERRADA", "CANCELADA"] } }
        : filter === "todos"
          ? {}
          : { status: { notIn: ["CERRADA", "CANCELADA"] } }),
  };

  const tickets = await prisma.ticket.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    include: {
      customer: { select: { name: true } },
      assignee: { select: { name: true } },
    },
  });

  const open = await prisma.ticket.count({
    where: {
      ...(session.role === "TECNICO" ? { assigneeId: session.id } : {}),
      status: { notIn: ["CERRADA", "CANCELADA"] },
    },
  });
  const escaladas = tickets.filter((t) => t.status === "ESCALADA").length;
  const asignadas = tickets.filter((t) => t.status === "ASIGNADA").length;
  const title =
    filter === "cancelados"
      ? "Casos cancelados"
      : filter === "cerrados"
        ? "Cerrados / cancelados"
        : filter === "todos"
          ? "Todos los casos"
          : vista === "mios" || session.role === "TECNICO"
            ? "Asignados a mí"
            : "Bandeja de casos";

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
            {title}
          </h1>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Fecha de creación, respuesta estimada (SLA), estado, sede, responsable y prioridad. Los
            cancelados/solucionados no aparecen en abiertos.
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <Link
              href="/especialista"
              className={`mila-chip ${filter === "abiertos" && vista !== "mios" && session.role !== "TECNICO" ? "border-[rgba(47,211,193,0.55)]" : ""}`}
            >
              Abiertos
            </Link>
            <Link
              href="/especialista?vista=mios"
              className={`mila-chip ${vista === "mios" || (session.role === "TECNICO" && filter === "abiertos" && !vista) ? "border-[rgba(47,211,193,0.55)]" : ""}`}
            >
              Asignados a mí
            </Link>
            <Link
              href="/especialista?vista=cerrados"
              className={`mila-chip ${filter === "cerrados" ? "border-[rgba(47,211,193,0.55)]" : ""}`}
            >
              Cerrados / cancelados
            </Link>
            <Link
              href="/especialista?vista=cancelados"
              className={`mila-chip ${filter === "cancelados" ? "border-[rgba(47,211,193,0.55)]" : ""}`}
            >
              Solo cancelados
            </Link>
            <Link
              href="/especialista?vista=todos"
              className={`mila-chip ${filter === "todos" ? "border-[rgba(47,211,193,0.55)]" : ""}`}
            >
              Todos
            </Link>
          </div>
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
                    <strong className="block underline-offset-2 hover:underline">{t.number}</strong>
                    <span className="text-xs" style={{ color: "var(--muted)" }}>
                      Creado: {formatDateTime(t.createdAt)}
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
