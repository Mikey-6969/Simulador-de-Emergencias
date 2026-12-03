import { describe, expect, it } from "vitest";
import { computeSla, SLA_HOURS_BY_PRIORITY } from "@/lib/sla";

describe("SLA y tiempo estimado de respuesta", () => {
  const createdAt = new Date("2026-12-03T02:14:00Z"); // 2 dic 2026, 9:14 p. m. Bogotá

  it("usa los tiempos SLA por prioridad esperados", () => {
    expect(SLA_HOURS_BY_PRIORITY).toEqual({
      CRITICA: 1,
      ALTA: 4,
      MEDIA: 8,
      BAJA: 24,
    });
  });

  it("calcula fecha objetivo y tiempo restante para caso abierto en tiempo", () => {
    const now = new Date("2026-12-03T03:14:00Z"); // +1h
    const sla = computeSla({
      createdAt,
      priority: "ALTA",
      status: "DIAGNOSTICO_REMOTO",
      now,
    });
    expect(sla.slaHours).toBe(4);
    expect(sla.createdFormatted).toBe("2 dic 2026, 9:14 p. m.");
    expect(sla.targetFormatted).toBe("3 dic 2026, 1:14 a. m.");
    expect(sla.state).toBe("EN_TIEMPO");
    expect(sla.statusText).toBe("Faltan 3 h");
    expect(sla.overdue).toBe(false);
  });

  it("marca caso abierto vencido con tiempo transcurrido", () => {
    const now = new Date("2026-12-03T05:44:00Z"); // +3h30m vs CRITICA (1h) -> 2h30m vencido
    const sla = computeSla({
      createdAt,
      priority: "CRITICA",
      status: "ASIGNADA",
      now,
    });
    expect(sla.state).toBe("VENCIDO");
    expect(sla.statusText).toBe("Vencido hace 2 h 30 min");
    expect(sla.overdue).toBe(true);
  });

  it("evalúa cierre a tiempo y cierre con retraso", () => {
    const ok = computeSla({
      createdAt,
      priority: "MEDIA",
      status: "CERRADA",
      closedAt: new Date("2026-12-03T06:14:00Z"), // +4h <= 8h
    });
    expect(ok.state).toBe("CUMPLIDO");
    expect(ok.statusText).toBe("Cerrado a tiempo");

    const late = computeSla({
      createdAt,
      priority: "CRITICA",
      status: "CERRADA",
      closedAt: new Date("2026-12-03T04:14:00Z"), // +2h > 1h
    });
    expect(late.state).toBe("VENCIDO_CERRADO");
    expect(late.statusText).toBe("Cerrado con retraso (+1 h)");
  });
});
