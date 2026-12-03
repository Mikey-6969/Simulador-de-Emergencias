"use client";

import { useMemo, useState } from "react";
import { Role, TicketStatus } from "@prisma/client";
import { statusLabel } from "@/lib/labels";
import { formatDateTime } from "@/lib/time";

type Assignment = {
  id: string;
  status: string;
  score: number | null;
  rationale: string | null;
  technicianProfileId: string;
  technicianName: string;
};

type Tech = {
  id: string;
  name: string;
  zones: string[];
  skills: string[];
};

type Visit = {
  id: string;
  windowMinutes: number;
  scheduledAt: string;
  status: string;
  address: string | null;
  notes: string | null;
  technicianName: string;
};

type AiAnalysis = {
  id: string;
  decision: string;
  suggestedPriority: string | null;
  confidence: number;
};

const statuses: TicketStatus[] = [
  "DIAGNOSTICO_REMOTO",
  "PENDIENTE_ESCALAMIENTO",
  "ESCALADA",
  "ASIGNADA",
  "VISITA_PROGRAMADA",
  "EN_ATENCION",
  "CERRADA",
  "CANCELADA",
];

function defaultVisitLocal() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(10, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function SpecialistActions({
  ticketId,
  status,
  role,
  assignments,
  technicians,
  visits,
  assignedProfileId,
  latestAi,
}: {
  ticketId: string;
  status: TicketStatus;
  role: Role;
  assignments: Assignment[];
  technicians: Tech[];
  visits: Visit[];
  assignedProfileId: string | null;
  latestAi: AiAnalysis | null;
}) {
  const canManage = role === "COORDINADOR" || role === "ADMIN";
  const isTech = role === "TECNICO" || role === "ADMIN";
  const [reason, setReason] = useState(
    "Diagnóstico remoto agotado; se requiere visita presencial.",
  );
  const [selectedTech, setSelectedTech] = useState(technicians[0]?.id || "");
  const [visitTech, setVisitTech] = useState(assignedProfileId || technicians[0]?.id || "");
  const [visitAt, setVisitAt] = useState(defaultVisitLocal());
  const [visitAddress, setVisitAddress] = useState("");
  const [visitNotes, setVisitNotes] = useState("");
  const [aiNotes, setAiNotes] = useState("");
  const [outcome, setOutcome] = useState("RESUELTO");
  const [activities, setActivities] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [solution, setSolution] = useState("");
  const [timeSpent, setTimeSpent] = useState("");
  const [partsUsed, setPartsUsed] = useState("");
  const [recommendations, setRecommendations] = useState("");
  const [receivedBy, setReceivedBy] = useState("");
  const [customerConfirmed, setCustomerConfirmed] = useState(false);
  const [reschedule, setReschedule] = useState<Record<string, string>>({});
  const [evidence, setEvidence] = useState<Array<{ fileName: string; dataUrl: string }>>([]);
  const [cancelReason, setCancelReason] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const assignedRec = useMemo(
    () => assignments.find((a) => a.status === "ASIGNADA") || null,
    [assignments],
  );

  async function onPickEvidence(files: FileList | null) {
    if (!files?.length) return;
    const next = [...evidence];
    let budget = 3_000_000 - next.reduce((n, e) => n + Math.floor(e.dataUrl.length * 0.75), 0);
    for (const file of Array.from(files).slice(0, 4 - next.length)) {
      if (!file.type.startsWith("image/") || file.size > 2_000_000 || file.size > budget) continue;
      budget -= file.size;
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("read failed"));
        reader.readAsDataURL(file);
      });
      next.push({ fileName: file.name, dataUrl });
    }
    setEvidence(next.slice(0, 4));
  }

  async function run(path: string, body?: object, method = "POST") {
    setLoading(true);
    setMessage("");
    const res = await fetch(path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setMessage(data.error || "Error");
      return;
    }
    window.location.reload();
  }

  return (
    <div className="mila-panel space-y-4 p-6">
      <h3 className="font-semibold">Acciones del caso</h3>

      {canManage ? (
        <>
          <label className="block space-y-1 text-sm">
            <span>Cambiar estado</span>
            <select
              className="mila-select"
              defaultValue={status}
              onChange={(e) => {
                const next = e.target.value as TicketStatus;
                if (next === "CANCELADA") {
                  const reason =
                    cancelReason.trim() ||
                    window.prompt("Motivo de cancelación (opcional):") ||
                    "";
                  if (reason) setCancelReason(reason);
                  run(`/api/tickets/${ticketId}/status`, {
                    status: next,
                    reason: reason || undefined,
                  });
                  return;
                }
                run(`/api/tickets/${ticketId}/status`, { status: next });
              }}
              disabled={loading || status === "CANCELADA"}
            >
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {statusLabel[s]}
                </option>
              ))}
            </select>
          </label>
          {status !== "CANCELADA" && status !== "CERRADA" ? (
            <label className="block space-y-1 text-sm">
              <span>Motivo de cancelación (si aplica)</span>
              <input
                className="mila-input"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Ej. duplicado, resuelto por el cliente, error de registro…"
              />
            </label>
          ) : null}

          {latestAi ? (
            <div className="space-y-2 rounded-2xl border border-[var(--line)] p-3">
              <p className="text-sm font-medium">Revisión del análisis IA</p>
              <p className="text-xs" style={{ color: "var(--muted)" }}>
                Decisión actual: {latestAi.decision} · confianza{" "}
                {(latestAi.confidence * 100).toFixed(0)}%
                {latestAi.suggestedPriority
                  ? ` · prioridad sugerida ${latestAi.suggestedPriority}`
                  : ""}
              </p>
              <textarea
                className="mila-textarea"
                placeholder="Notas del revisor (opcional)"
                value={aiNotes}
                onChange={(e) => setAiNotes(e.target.value)}
              />
              <div className="flex flex-wrap gap-2">
                <button
                  className="mila-btn mila-btn-primary"
                  disabled={loading}
                  onClick={() =>
                    run(`/api/ai/${latestAi.id}/review`, {
                      decision: "ACEPTADO",
                      notes: aiNotes || undefined,
                      applyPriority: true,
                    })
                  }
                >
                  Aceptar
                </button>
                <button
                  className="mila-btn mila-btn-ghost"
                  disabled={loading}
                  onClick={() =>
                    run(`/api/ai/${latestAi.id}/review`, {
                      decision: "MODIFICADO",
                      notes: aiNotes || "Ajuste manual del coordinador",
                    })
                  }
                >
                  Modificar
                </button>
                <button
                  className="mila-btn mila-btn-accent"
                  disabled={loading}
                  onClick={() =>
                    run(`/api/ai/${latestAi.id}/review`, {
                      decision: "RECHAZADO",
                      notes: aiNotes || "Análisis rechazado",
                    })
                  }
                >
                  Rechazar
                </button>
              </div>
            </div>
          ) : null}

          <div className="space-y-2 rounded-2xl border border-[var(--line)] p-3">
            <p className="text-sm font-medium">Escalar</p>
            <textarea
              className="mila-textarea"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <button
              className="mila-btn mila-btn-accent"
              disabled={loading}
              onClick={() => run(`/api/tickets/${ticketId}/escalate`, { reason })}
            >
              Escalar caso
            </button>
          </div>

          <div className="space-y-2 rounded-2xl border border-[var(--line)] p-3">
            <p className="text-sm font-medium">Recomendación y asignación</p>
            <button
              className="mila-btn mila-btn-ghost"
              disabled={loading}
              onClick={() => run(`/api/tickets/${ticketId}/recommend`)}
            >
              Generar recomendaciones
            </button>

            <ul className="space-y-2 text-sm">
              {assignments.map((a) => (
                <li
                  key={a.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-black/20 px-3 py-2"
                >
                  <div>
                    <div className="font-medium">
                      {a.technicianName} · {a.status}
                    </div>
                    <div style={{ color: "var(--muted)" }}>
                      Score {a.score ?? "-"} · {a.rationale}
                    </div>
                  </div>
                  {a.status !== "ASIGNADA" ? (
                    <button
                      className="mila-btn mila-btn-primary"
                      disabled={loading}
                      onClick={() =>
                        run(`/api/tickets/${ticketId}/assign`, {
                          technicianProfileId: a.technicianProfileId,
                        })
                      }
                    >
                      Asignar
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>

            <label className="block space-y-1 text-sm">
              <span>Asignar manualmente</span>
              <select
                className="mila-select"
                value={selectedTech}
                onChange={(e) => setSelectedTech(e.target.value)}
              >
                {technicians.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} · {t.zones.join(", ")}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="mila-btn mila-btn-primary"
              disabled={loading || !selectedTech}
              onClick={() =>
                run(`/api/tickets/${ticketId}/assign`, {
                  technicianProfileId: selectedTech,
                })
              }
            >
              Confirmar asignación
            </button>
          </div>

          <div className="space-y-2 rounded-2xl border border-[var(--line)] p-3">
            <p className="text-sm font-medium">Programar visita (PB-017)</p>
            <p className="text-xs" style={{ color: "var(--muted)" }}>
              Evita solapes y respeta capacidad diaria del técnico asignado.
              {assignedRec ? ` Asignado: ${assignedRec.technicianName}.` : " Primero asigna un técnico."}
            </p>
            <label className="block space-y-1 text-sm">
              <span>Fecha y hora</span>
              <input
                type="datetime-local"
                className="mila-input"
                value={visitAt}
                onChange={(e) => setVisitAt(e.target.value)}
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span>Técnico</span>
              <select
                className="mila-select"
                value={visitTech}
                onChange={(e) => setVisitTech(e.target.value)}
              >
                {technicians.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
            <input
              className="mila-input"
              placeholder="Dirección / sede (opcional)"
              value={visitAddress}
              onChange={(e) => setVisitAddress(e.target.value)}
            />
            <textarea
              className="mila-textarea"
              placeholder="Notas para el técnico"
              value={visitNotes}
              onChange={(e) => setVisitNotes(e.target.value)}
            />
            <button
              className="mila-btn mila-btn-primary"
              disabled={loading || !visitTech || !visitAt}
              onClick={() =>
                run(`/api/tickets/${ticketId}/visits`, {
                  technicianProfileId: visitTech,
                  scheduledAt: new Date(visitAt).toISOString(),
                  address: visitAddress || undefined,
                  notes: visitNotes || undefined,
                })
              }
            >
              Confirmar visita
            </button>
          </div>
        </>
      ) : null}

      {isTech && !canManage ? (
        <div className="space-y-3 rounded-2xl border border-[var(--line)] p-3">
          <p className="text-sm font-medium">Atención en campo</p>
          <p className="text-xs" style={{ color: "var(--muted)" }}>
            Consulta antecedentes arriba, inicia atención y registra el cierre (PB-018…020).
          </p>
          {["ASIGNADA", "VISITA_PROGRAMADA"].includes(status) ? (
            <button
              className="mila-btn mila-btn-primary"
              disabled={loading}
              onClick={() => run(`/api/tickets/${ticketId}/attention`)}
            >
              Iniciar atención
            </button>
          ) : null}

          {["ASIGNADA", "VISITA_PROGRAMADA", "EN_ATENCION"].includes(status) ? (
            <div className="space-y-2">
              <label className="block space-y-1 text-sm">
                <span>Resultado</span>
                <select
                  className="mila-select"
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value)}
                >
                  <option value="RESUELTO">Resuelto</option>
                  <option value="PENDIENTE">Pendiente</option>
                  <option value="NUEVA_VISITA">Requiere nueva visita</option>
                  <option value="ESCALADO">Requiere escalamiento</option>
                </select>
              </label>
              <textarea
                className="mila-textarea"
                placeholder="Actividades realizadas"
                value={activities}
                onChange={(e) => setActivities(e.target.value)}
              />
              <textarea
                className="mila-textarea"
                placeholder="Diagnóstico en campo"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
              />
              <textarea
                className="mila-textarea"
                placeholder="Solución aplicada"
                value={solution}
                onChange={(e) => setSolution(e.target.value)}
              />
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  className="mila-input"
                  type="number"
                  min={1}
                  placeholder="Tiempo empleado (min)"
                  value={timeSpent}
                  onChange={(e) => setTimeSpent(e.target.value)}
                />
                <input
                  className="mila-input"
                  placeholder="Recibido por (cliente)"
                  value={receivedBy}
                  onChange={(e) => setReceivedBy(e.target.value)}
                />
              </div>
              <textarea
                className="mila-textarea"
                placeholder="Repuestos / materiales utilizados (opcional)"
                value={partsUsed}
                onChange={(e) => setPartsUsed(e.target.value)}
              />
              <textarea
                className="mila-textarea"
                placeholder="Recomendaciones de seguimiento (opcional)"
                value={recommendations}
                onChange={(e) => setRecommendations(e.target.value)}
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={customerConfirmed}
                  onChange={(e) => setCustomerConfirmed(e.target.checked)}
                />
                El cliente confirma conformidad con el servicio
              </label>
              <label className="block space-y-1 text-sm">
                <span>Evidencias fotográficas del cierre (opcional, máx. 4)</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="mila-input"
                  onChange={(e) => onPickEvidence(e.target.files)}
                />
              </label>
              {evidence.length ? (
                <p className="text-xs" style={{ color: "var(--muted)" }}>
                  {evidence.length} imagen(es) lista(s): {evidence.map((e) => e.fileName).join(", ")}
                </p>
              ) : null}
              <button
                className="mila-btn mila-btn-accent"
                disabled={loading}
                onClick={() =>
                  run(`/api/tickets/${ticketId}/close`, {
                    outcome,
                    activities,
                    diagnosis,
                    solution,
                    timeSpentMinutes: timeSpent ? Number(timeSpent) : undefined,
                    partsUsed: partsUsed || undefined,
                    recommendations: recommendations || undefined,
                    receivedBy: receivedBy || undefined,
                    customerConfirmed,
                    images: evidence,
                  })
                }
              >
                Registrar cierre
              </button>
            </div>
          ) : (
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              Este caso ya no admite acciones de campo ({status}).
            </p>
          )}
        </div>
      ) : null}

      {visits.length ? (
        <div className="space-y-2 rounded-2xl border border-[var(--line)] p-3">
          <p className="text-sm font-medium">Visitas</p>
          <ul className="space-y-2 text-sm">
            {visits.map((v) => (
              <li key={v.id} className="rounded-xl bg-black/20 px-3 py-2">
                <div className="font-medium">
                  {formatDateTime(v.scheduledAt)} · {v.status}
                </div>
                <div style={{ color: "var(--muted)" }}>
                  {v.technicianName}
                  {v.address ? ` · ${v.address}` : ""}
                  {v.notes ? ` · ${v.notes}` : ""}
                </div>
                {canManage && ["PROGRAMADA", "EN_CURSO"].includes(v.status) ? (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <input
                      type="datetime-local"
                      className="mila-input max-w-[210px]"
                      value={reschedule[v.id] || ""}
                      onChange={(e) =>
                        setReschedule((prev) => ({ ...prev, [v.id]: e.target.value }))
                      }
                    />
                    <button
                      className="mila-btn mila-btn-ghost"
                      disabled={loading || !reschedule[v.id]}
                      onClick={() =>
                        run(
                          `/api/visits/${v.id}`,
                          {
                            action: "reschedule",
                            scheduledAt: new Date(reschedule[v.id]).toISOString(),
                          },
                          "PATCH",
                        )
                      }
                    >
                      Reprogramar
                    </button>
                    <button
                      className="mila-btn mila-btn-ghost"
                      disabled={loading}
                      onClick={() =>
                        run(`/api/visits/${v.id}`, { action: "cancel" }, "PATCH")
                      }
                    >
                      Cancelar visita
                    </button>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {message ? <p className="text-sm text-[#ffb4b4]">{message}</p> : null}
    </div>
  );
}
