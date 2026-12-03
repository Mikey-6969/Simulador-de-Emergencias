import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";
import { specialistNav } from "@/lib/nav";

const sections = [
  {
    title: "Coordinador / especialista",
    items: [
      "Bandeja: estados, escalamiento con motivo, revisión de IA y asignación de técnico.",
      "Agenda semanal: programa visitas sin solapes y respeta la capacidad diaria.",
      "Trazabilidad global y reportes (CSV) con métricas de tiempos.",
      "Automatización: revisa logs n8n/IA y reintenta eventos fallidos.",
      "En el detalle del caso puedes abrir WhatsApp con el mensaje del caso ya escrito.",
    ],
  },
  {
    title: "Técnico de campo",
    items: [
      "Entra a «Asignados a mí», abre el caso y revisa antecedentes e IA.",
      "Inicia atención y registra el cierre: resultado, actividades, diagnóstico, solución y evidencias.",
      "El formato de cierre imprimible queda disponible en el caso.",
    ],
  },
  {
    title: "Cliente",
    items: [
      "Registrar caso con servicio, zona, detalle y diagnóstico remoto.",
      "Consulta Mis casos, notificaciones y el estado hasta el cierre.",
    ],
  },
];

export default async function AyudaPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "CLIENTE") redirect("/cliente/articulos");

  return (
    <AppShell
      brand="MILA"
      subtitle="Ayuda / manual operativo"
      userName={session.name}
      nav={specialistNav(session.role)}
    >
      <h1 className="mb-2 text-3xl" style={{ fontFamily: "var(--font-fraunces), serif" }}>
        Manual rápido
      </h1>
      <p className="mb-6 max-w-3xl text-sm" style={{ color: "var(--muted)" }}>
        Resumen operativo del sprint final. El manual académico completo está en{" "}
        <code>docs/MANUAL_USUARIO_MILA.md</code>. App pública:{" "}
        <Link href="https://mila-mesa-de-ayuda.vercel.app" className="underline">
          mila-mesa-de-ayuda.vercel.app
        </Link>
        .
      </p>
      <div className="grid gap-4 lg:grid-cols-3">
        {sections.map((s) => (
          <section key={s.title} className="mila-panel space-y-3 p-5">
            <h2 className="text-lg font-semibold">{s.title}</h2>
            <ul className="space-y-2 text-sm" style={{ color: "var(--muted)" }}>
              {s.items.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
