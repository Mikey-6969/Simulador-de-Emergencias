import { describe, expect, it } from "vitest";
import { __test } from "@/lib/ai";

const { detectCategory, localDiagnosis, inferPriority } = __test;

describe("diagnóstico local por categoría", () => {
  it("detecta teclado, cámara, líquido y congelado", () => {
    expect(
      detectCategory(
        "el teclado no escribe algunas letras",
        "algunas teclas no responden. No se derramó nada. Sin líquido ni humedad.",
        "Hardware",
      ),
    ).toBe("teclado");
    expect(detectCategory("cámara Teams", "la cámara no funciona en Teams", "Software")).toBe(
      "camara",
    );
    expect(detectCategory("se le cayó agua al portátil", "derramé agua sobre el teclado", "Hardware")).toBe(
      "liquido",
    );
    expect(detectCategory("equipo pegado", "el equipo se queda pegado y no responde", "Hardware")).toBe(
      "congelado",
    );
  });

  it("prioridad ALTA para derrame de líquido", () => {
    expect(inferPriority("agua en el portátil", "liquido")).toBe("ALTA");
    const d = localDiagnosis("agua", "se le cayó agua al portátil", "Hardware / Equipos");
    expect(d.suggestedPriority).toBe("ALTA");
    expect(d.recommendations.toLowerCase()).toMatch(/desconect|no encienda|seguridad/);
  });

  it("recomendaciones específicas por caso", () => {
    const teclado = localDiagnosis(
      "el teclado no escribe algunas letras",
      "algunas teclas no responden desde ayer",
      "Hardware / Equipos",
    );
    expect(teclado.recommendations.toLowerCase()).toMatch(/tecl/);

    const cam = localDiagnosis(
      "la cámara no funciona en Teams",
      "en la videollamada no se ve la webcam",
      "Software / Aplicaciones",
    );
    expect(cam.recommendations.toLowerCase()).toMatch(/c[aá]mara|webcam|privacidad/);

    const freeze = localDiagnosis(
      "el equipo se queda pegado",
      "se congela y no responde con varias apps abiertas",
      "Hardware / Equipos",
    );
    expect(freeze.recommendations.toLowerCase()).toMatch(/ctrl|administrador de tareas|congel/);
  });
});
