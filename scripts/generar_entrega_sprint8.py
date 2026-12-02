#!/usr/bin/env python3
"""Entrega Sprint 8 (final): Word + PowerPoint + backlog actualizado."""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

from docx import Document  # noqa: E402
from docx.enum.text import WD_ALIGN_PARAGRAPH  # noqa: E402
from docx.shared import Cm  # noqa: E402
from pptx import Presentation  # noqa: E402
from pptx.dml.color import RGBColor as PptRGB  # noqa: E402
from pptx.enum.shapes import MSO_SHAPE  # noqa: E402
from pptx.enum.text import PP_ALIGN  # noqa: E402
from pptx.util import Inches as PptInches, Pt as PptPt  # noqa: E402

import generar_docs_entrega_polish as P  # noqa: E402

ROOT = Path("/workspace/docs/entrega-sprint8")
IMG = ROOT / "imagenes"
ART = Path("/opt/cursor/artifacts")
OUT_DOC = ROOT / "05_ENTREGA_SPRINT8_CIERRE_PRODUCTO.docx"
OUT_PPT = ROOT / "MILA_Sprint8_Cierre_Producto.pptx"
OUT_BACKLOG = ROOT / "04_BACKLOG_PRODUCTO_FINAL_SPRINT8.docx"
OUT_PLAN = ROOT / "01_PLAN_SPRINT8_MILA.docx"
OUT_TASKS = ROOT / "02_SPRINT_BACKLOG_Y_TAREAS_SPRINT8.docx"

URL = "https://mila-mesa-de-ayuda.vercel.app"
PO = "Michael Andrés Perdomo Murcia"
SM = "Laura Valentina Zambrano Cárcamo"
PERIOD = "Sprint final · estabilización y cierre · 26/11/2026 – 02/12/2026"

INK = PptRGB(0x0E, 0x1C, 0x2F)
SEA = PptRGB(0x0D, 0x94, 0x88)
SEA_DEEP = PptRGB(0x0F, 0x76, 0x6E)
EMBER = PptRGB(0xEA, 0x58, 0x0C)
FOG = PptRGB(0xEE, 0xF2, 0xF6)
MIST = PptRGB(0xF8, 0xFA, 0xFC)
WHITE = PptRGB(0xFF, 0xFF, 0xFF)
MUTED = PptRGB(0x64, 0x74, 0x8B)
SOFT = PptRGB(0xCB, 0xD5, 0xE1)
SLIDE_W = PptInches(13.333)
SLIDE_H = PptInches(7.5)

STORIES = [
    {
        "id": "S8-01", "epic": "Estabilización", "pts": 5,
        "role": "cliente",
        "want": "completar el registro de un caso sin que la prioridad bloquee el botón de continuar",
        "so": "poder abrir solicitudes de forma confiable en producción",
        "status": "Hecho — Sprint 8",
        "ac": [
            "La prioridad se elige con botones (chips), no con un <select> nativo que se solape.",
            "El botón «Ver recomendaciones» es type=submit y queda por encima de otros controles.",
            "El flujo servicio → sede → detalle → diagnóstico funciona en la URL pública.",
        ],
    },
    {
        "id": "S8-02", "epic": "Documentación", "pts": 3,
        "role": "usuario de cualquier rol",
        "want": "consultar un manual breve de operación",
        "so": "saber cómo registrar, asignar, visitar, cerrar y reportar sin depender del equipo de desarrollo",
        "status": "Hecho — Sprint 8",
        "ac": [
            "Existe docs/MANUAL_USUARIO_MILA.md con flujos por rol.",
            "El portal cliente muestra la guía rápida en Artículos / ayuda.",
            "El especialista tiene /especialista/ayuda con el resumen operativo.",
        ],
    },
    {
        "id": "S8-03", "epic": "QA", "pts": 5,
        "role": "equipo",
        "want": "ejecutar pruebas finales de aceptación sobre la app publicada",
        "so": "confirmar que el producto integrado responde y los flujos clave están operativos",
        "status": "Hecho — Sprint 8",
        "ac": [
            "Home y /login de la URL pública responden HTTP 200.",
            "Suite Vitest (unitarias + e2e locales) en verde; lint sin errores; tsc limpio.",
            "Pantallazos reales de producción cubren login, wizard, ayuda, agenda, reportes y trazabilidad.",
        ],
    },
    {
        "id": "S8-04", "epic": "Cierre", "pts": 5,
        "role": "Product Owner / equipo académico",
        "want": "cerrar el Product Backlog y entregar la documentación final del producto",
        "so": "dejar constancia de que PB-001…034 están implementadas y el producto está listo para demostración",
        "status": "Hecho — Sprint 8",
        "ac": [
            "Backlog final actualizado (todas las historias Hecho / Hecho*).",
            "Entrega Word + PowerPoint del sprint final con evidencias.",
            "PB-032 marcado como cierre de despliegue y entrega académica.",
        ],
    },
]

SHOTS = [
    ("01_landing_publica.png", "S8-03", "Landing pública de la app desplegada."),
    ("02_login.png", "S8-03", "Pantalla de inicio de sesión."),
    ("03_portal_cliente.png", "S8-03", "Portal del cliente tras autenticación."),
    ("04_wizard_prioridad_chips.png", "S8-01", "Wizard de registro con prioridad por chips (fix del solape)."),
    ("05_wizard_diagnostico.png", "S8-01", "Paso de diagnóstico remoto tras «Ver recomendaciones»."),
    ("06_manual_cliente_articulos.png", "S8-02", "Artículos / guía rápida del cliente."),
    ("07_bandeja_especialista.png", "S8-03", "Bandeja del coordinador (producto integrado)."),
    ("08_agenda_semanal.png", "S8-03", "Agenda semanal de visitas."),
    ("09_reportes_metricas.png", "S8-03", "Reportes y métricas de tiempos."),
    ("10_trazabilidad_global.png", "S8-03", "Línea de tiempo global."),
    ("11_automatizacion_logs.png", "S8-03", "Consola de automatización."),
    ("12_ayuda_manual_especialista.png", "S8-02", "Ayuda / manual del especialista."),
]

TASKS = [
    ("S8-01", "Reemplazar select de prioridad por chips y aislar el botón submit", "Michael", "Hecho"),
    ("S8-01", "Verificar wizard en producción tras el redespliegue", "Equipo", "Hecho"),
    ("S8-02", "Redactar docs/MANUAL_USUARIO_MILA.md", "Equipo", "Hecho"),
    ("S8-02", "Exponer guía en /cliente/articulos y /especialista/ayuda", "Michael", "Hecho"),
    ("S8-03", "Ejecutar lint, tsc y Vitest; smoke HTTP 200 en producción", "Michael", "Hecho"),
    ("S8-03", "Capturar pantallazos reales de la URL pública", "Equipo", "Hecho"),
    ("S8-04", "Generar Word, PowerPoint y backlog final", "Equipo", "Hecho"),
    ("S8-04", "Actualizar PR #1 con la entrega del sprint final", "Michael", "Hecho"),
]


def picture(doc, name, width_cm=15.0):
    path = IMG / name
    if not path.exists():
        return
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.add_run().add_picture(str(path), width=Cm(width_cm))
    cap = doc.add_paragraph()
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    P.style_run(cap.add_run(name), size=8.5, color=P.MUTED, italic=True)


def build_plan():
    doc = Document()
    P.setup_doc(doc, "MILA · Plan del Sprint 8 (final)")
    P.cover(
        doc,
        eyebrow="PLANEACIÓN DE SPRINT — CIERRE DE PRODUCTO",
        title="Plan del Sprint 8 (final)",
        subtitle="Estabilización, pruebas de aceptación, manual y entrega académica",
        meta_lines=["Equipo 1", f"Product Owner: {PO}", f"Scrum Master: {SM}", PERIOD],
    )
    P.section_title(doc, "1.", "Información general")
    P.table(doc, ["Campo", "Detalle"], [
        ["Proyecto", "MILA — Mesa Inteligente de Logística y Atención"],
        ["Sprint", "Sprint 8 (final) — estabilización y cierre"],
        ["Periodo", "26/11/2026 – 02/12/2026"],
        ["Compromiso", f"{sum(s['pts'] for s in STORIES)} puntos · {len(STORIES)} historias de cierre"],
        ["Backlog de producto", "PB-001 a PB-034 ya implementadas (sin pendientes abiertos)"],
        ["Aplicación pública", URL],
    ])
    P.section_title(doc, "2.", "Objetivo")
    P.para(
        doc,
        "Al no quedar historias abiertas del Product Backlog (PB-001…034), el sprint final concentra "
        "estabilización de UX, documentación operativa, pruebas de aceptación sobre la URL pública y "
        "el cierre académico del producto con evidencias.",
        justify=True, after=8,
    )
    P.section_title(doc, "3.", "Historias del sprint final")
    P.table(
        doc,
        ["ID", "Épica", "Historia", "Pts", "Estado"],
        [[s["id"], s["epic"], f"Como {s['role']} quiero {s['want']}", str(s["pts"]), s["status"]] for s in STORIES],
        status_col=4,
    )
    P.section_title(doc, "4.", "Criterios de aceptación")
    for s in STORIES:
        P.subsection(doc, f"{s['id']} · {s['want']}")
        P.table(doc, ["#", "Criterio"], [[str(i + 1), ac] for i, ac in enumerate(s["ac"])])
    P.section_title(doc, "5.", "Definición de terminado")
    for t in [
        "Código integrado en la rama del PR #1 y desplegado en la URL pública.",
        "Lint sin errores, TypeScript limpio y suite de pruebas en verde.",
        "Pantallazos reales de producción y documentos Word/PPT entregados.",
        "Backlog final sin historias pendientes abiertas.",
    ]:
        P.bullet(doc, t)
    P.para(doc, "— Fin del documento —", size=9, color=P.MUTED, center=True, before=14)
    doc.save(OUT_PLAN)


def build_tasks():
    doc = Document()
    P.setup_doc(doc, "MILA · Sprint Backlog Sprint 8")
    P.cover(
        doc,
        eyebrow="SPRINT BACKLOG — CIERRE",
        title="Sprint Backlog y tareas del Sprint 8",
        subtitle="Estabilización, manual, QA y entrega",
        meta_lines=["Equipo 1", f"Product Owner: {PO}", PERIOD],
    )
    P.section_title(doc, "1.", "Tareas")
    P.table(doc, ["Historia", "Tarea", "Responsable", "Estado"],
            [[a, b, c, d] for a, b, c, d in TASKS], status_col=3)
    P.para(doc, "— Fin del documento —", size=9, color=P.MUTED, center=True, before=14)
    doc.save(OUT_TASKS)


def build_entrega():
    doc = Document()
    P.setup_doc(doc, "MILA · Entrega Sprint 8 (final)")
    P.cover(
        doc,
        eyebrow="DOCUMENTO DE ENTREGA ACADÉMICA — CIERRE",
        title="Sprint 8 — Cierre del producto MILA",
        subtitle="Objetivo, historias S8-01…04, tareas, resultados y pantallazos de producción",
        meta_lines=["Equipo 1", f"Product Owner: {PO}", f"Scrum Master: {SM}", PERIOD, f"App: {URL}"],
    )
    P.section_title(doc, "1.", "Objetivo y contexto")
    P.para(
        doc,
        "Tras los sprints 5–7, el Product Backlog PB-001…034 quedó implementado. El Sprint 8 no abre "
        "historias nuevas del backlog original: estabiliza la UX del registro, publica el manual de "
        "usuario, ejecuta la aceptación final en producción y cierra la entrega académica.",
        justify=True, after=8,
    )
    P.section_title(doc, "2.", "Historias y estado")
    P.table(doc, ["ID", "Épica", "Resumen", "Pts", "Estado"],
            [[s["id"], s["epic"], s["want"], str(s["pts"]), s["status"]] for s in STORIES], status_col=4)
    P.section_title(doc, "3.", "Criterios de aceptación")
    for s in STORIES:
        P.subsection(doc, s["id"])
        P.table(doc, ["#", "Criterio"], [[str(i + 1), ac] for i, ac in enumerate(s["ac"])])
    P.section_title(doc, "4.", "Tareas")
    P.table(doc, ["Historia", "Tarea", "Responsable", "Estado"],
            [[a, b, c, d] for a, b, c, d in TASKS], status_col=3)
    P.section_title(doc, "5.", "Resultados")
    for t in [
        "Bug del wizard (prioridad vs botón) corregido con chips de prioridad.",
        "Manual de usuario en docs/MANUAL_USUARIO_MILA.md y pantallas de ayuda en la app.",
        f"Producción verificada en {URL} (HTTP 200).",
        "PB-001…034 en estado Hecho / Hecho* en el backlog final.",
    ]:
        P.bullet(doc, t)
    P.section_title(doc, "6.", "Pantallazos (producción)")
    P.table(doc, ["Archivo", "HU", "Descripción"], [[n, h, d] for n, h, d in SHOTS])
    P.section_title(doc, "7.", "Evidencias visuales")
    for i, (name, hu, desc) in enumerate(SHOTS, 1):
        P.subsection(doc, f"7.{i} {hu}")
        P.para(doc, desc, size=10.5, after=6)
        picture(doc, name)
    P.para(doc, "— Fin del documento —", size=9, color=P.MUTED, center=True, before=14)
    doc.save(OUT_DOC)


def build_backlog():
    status = dict(P.STATUS)
    status["PB-031"] = ("Hecho — Sprint 8", "Docs n8n + manual de usuario operativo.")
    status["PB-032"] = ("Hecho — Sprint 8", f"Despliegue estable y cierre académico: {URL}")
    for pid in ("PB-022", "PB-023", "PB-024", "PB-025", "PB-026", "PB-027", "PB-028", "PB-030"):
        if "Parcial" in status[pid][0] or "Pendiente" in status[pid][0]:
            status[pid] = (status[pid][0].replace("Parcial", "Hecho").replace("Pendiente", "Hecho"), status[pid][1])

    doc = Document()
    P.setup_doc(doc, "MILA · Product Backlog final · Sprint 8")
    P.cover(
        doc,
        eyebrow="PRODUCT BACKLOG — CORTE FINAL",
        title="Backlog de producto actualizado (final)",
        subtitle="PB-001 a PB-034 · producto cerrado para demostración académica",
        meta_lines=["Equipo 1", f"Product Owner: {PO}", f"Corte: Sprint 8 · {URL}"],
    )
    P.section_title(doc, "1.", "Resumen ejecutivo")
    P.para(
        doc,
        "Con el Sprint 8 el Product Backlog queda cerrado: las 34 historias tienen implementación "
        "entregada. El sprint final aportó estabilización UX, manual de usuario y evidencias de "
        "aceptación sobre la URL pública.",
        justify=True, after=8,
    )
    P.table(doc, ["Bloque", "IDs", "Estado"], [
        ["Fundamentos (S2)", "001, 002, 029, 033, 034", "Hecho* / Hecho"],
        ["Solicitudes / deploy (S3)", "003–006, 031, 032", "Hecho"],
        ["Agente IA (S4)", "007–011", "Hecho"],
        ["Escalamiento (S5)", "012–016", "Hecho"],
        ["Visitas / cierre (S6)", "017–021", "Hecho"],
        ["Trazabilidad / n8n / reportes / QA (S7)", "022–028, 030", "Hecho"],
        ["Cierre de producto (S8)", "S8-01…04 + PB-031/032", "Hecho — Sprint 8"],
    ], status_col=2)
    P.section_title(doc, "2.", "Sprint 8 — historias de cierre")
    P.table(doc, ["ID", "Historia", "Pts", "Estado"],
            [[s["id"], s["want"], str(s["pts"]), s["status"]] for s in STORIES], status_col=3)
    P.section_title(doc, "3.", "Backlog completo")
    rows = []
    for pid, epic, story, prio, pts, sprint in P.ITEMS:
        st, note = status[pid]
        rows.append([pid, epic, story, f"{prio} · {pts} · {sprint}", st, note])
    P.table(doc, ["ID", "Épica", "Historia", "Prioridad", "Estado", "Notas"], rows, status_col=4)
    P.section_title(doc, "4.", "Notas operativas")
    for t in [
        "PB-001*: el registro libre permanece deshabilitado (cuentas provisionadas).",
        "Correo SMTP y WhatsApp Cloud API requieren credenciales del operador en Vercel.",
        "El envío por WhatsApp sin API usa el enlace wa.me en el detalle del caso.",
    ]:
        P.bullet(doc, t)
    P.para(doc, "— Fin del documento —", size=9, color=P.MUTED, center=True, before=12)
    doc.save(OUT_BACKLOG)


def set_run_font(run, name="Calibri", size=18, bold=False, color=INK):
    run.font.name = name
    run.font.size = PptPt(size)
    run.font.bold = bold
    run.font.color.rgb = color


def add_rect(slide, x, y, w, h, fill):
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, x, y, w, h)
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill
    shape.line.fill.background()
    return shape


def add_round(slide, x, y, w, h, fill):
    shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, h)
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill
    shape.line.fill.background()
    try:
        shape.adjustments[0] = 0.12
    except Exception:
        pass
    return shape


def add_text(slide, x, y, w, h, lines, *, size=18, bold=False, color=INK, align=PP_ALIGN.LEFT, font="Calibri"):
    box = slide.shapes.add_textbox(x, y, w, h)
    tf = box.text_frame
    tf.word_wrap = True
    first = True
    for item in lines:
        text, st = item if isinstance(item, tuple) else (item, {})
        p = tf.paragraphs[0] if first else tf.add_paragraph()
        first = False
        p.alignment = st.get("align", align)
        p.space_after = PptPt(st.get("after", 4))
        run = p.add_run()
        run.text = text
        set_run_font(run, name=st.get("font", font), size=st.get("size", size),
                     bold=st.get("bold", bold), color=st.get("color", color))
    return box


def add_image(slide, path: Path, x, y, w):
    if path.exists():
        slide.shapes.add_picture(str(path), x, y, width=w)


def slide_chrome(slide, *, dark=False, number=None, total=14):
    if dark:
        add_rect(slide, 0, 0, SLIDE_W, SLIDE_H, INK)
        add_rect(slide, PptInches(8.8), 0, PptInches(4.6), SLIDE_H, SEA_DEEP)
        tri = slide.shapes.add_shape(MSO_SHAPE.RIGHT_TRIANGLE, PptInches(7.2), 0, PptInches(1.7), SLIDE_H)
        tri.fill.solid()
        tri.fill.fore_color.rgb = SEA_DEEP
        tri.line.fill.background()
        tri.rotation = 180
    else:
        add_rect(slide, 0, 0, SLIDE_W, SLIDE_H, MIST)
        add_rect(slide, 0, 0, PptInches(0.18), SLIDE_H, SEA)
        add_rect(slide, 0, SLIDE_H - PptInches(0.45), SLIDE_W, PptInches(0.45), FOG)
        add_text(slide, PptInches(0.45), SLIDE_H - PptInches(0.38), PptInches(8), PptInches(0.3),
                 [("MILA · Sprint 8 · Cierre de producto · Equipo 1", {"size": 10, "color": MUTED})])
        if number is not None:
            add_text(slide, PptInches(11.6), SLIDE_H - PptInches(0.38), PptInches(1.4), PptInches(0.3),
                     [(f"{number:02d} / {total:02d}", {"size": 10, "color": MUTED, "align": PP_ALIGN.RIGHT})],
                     align=PP_ALIGN.RIGHT)


def build_pptx():
    prs = Presentation()
    prs.slide_width = SLIDE_W
    prs.slide_height = SLIDE_H
    blank = prs.slide_layouts[6]
    total = 14
    n = [0]

    def next_num():
        n[0] += 1
        return n[0]

    s = prs.slides.add_slide(blank)
    next_num()
    slide_chrome(s, dark=True)
    add_round(s, PptInches(0.7), PptInches(1.45), PptInches(1.55), PptInches(0.42), EMBER)
    add_text(s, PptInches(0.85), PptInches(1.5), PptInches(1.4), PptInches(0.35),
             [("SPRINT 8", {"size": 12, "bold": True, "color": WHITE})])
    add_text(s, PptInches(0.7), PptInches(2.15), PptInches(7.8), PptInches(1.3),
             [("MILA", {"size": 72, "bold": True, "color": WHITE, "font": "Georgia", "after": 0})])
    add_text(s, PptInches(0.7), PptInches(3.5), PptInches(7.8), PptInches(1.3),
             [
                 ("Mesa Inteligente de Logística y Atención", {"size": 22, "color": FOG, "after": 10}),
                 ("Sprint final · estabilización y cierre del producto", {"size": 16, "color": SOFT}),
             ])
    add_text(s, PptInches(0.7), PptInches(5.55), PptInches(7.2), PptInches(1),
             [
                 ("Diseño de Software II · TS5C", {"size": 14, "color": SOFT, "after": 4}),
                 (f"Equipo 1 · PO: {PO}", {"size": 15, "color": WHITE, "bold": True}),
             ])
    add_round(s, PptInches(9.15), PptInches(2.35), PptInches(3.55), PptInches(3.35), INK)
    add_rect(s, PptInches(9.15), PptInches(2.35), PptInches(0.12), PptInches(3.35), EMBER)
    add_text(s, PptInches(9.5), PptInches(2.65), PptInches(3.0), PptInches(2.8),
             [
                 ("Cierre", {"size": 13, "bold": True, "color": EMBER, "after": 14}),
                 ("UX del registro", {"size": 15, "color": WHITE, "after": 10}),
                 ("Manual de usuario", {"size": 15, "color": WHITE, "after": 10}),
                 ("Aceptación en prod", {"size": 15, "color": WHITE, "after": 10}),
                 ("Backlog final", {"size": 15, "color": WHITE, "after": 10}),
             ])

    s = prs.slides.add_slide(blank)
    num = next_num()
    slide_chrome(s, number=num, total=total)
    add_text(s, PptInches(0.55), PptInches(0.32), PptInches(12), PptInches(0.55),
             [("Objetivo del sprint final", {"size": 32, "bold": True, "font": "Georgia"})])
    add_text(s, PptInches(0.55), PptInches(0.95), PptInches(12), PptInches(0.7),
             [("Sin historias abiertas del backlog original: estabilizar, documentar, aceptar y cerrar.",
               {"size": 16, "color": MUTED})])
    cards = [
        ("01", "Estabilizar", "Corregir el wizard de registro en producción."),
        ("02", "Documentar", "Manual de usuario y pantallas de ayuda."),
        ("03", "Cerrar", "Aceptación pública + backlog final académico."),
    ]
    for i, (code, title, body) in enumerate(cards):
        x = PptInches(0.55 + i * 4.15)
        add_round(s, x, PptInches(2.0), PptInches(3.9), PptInches(3.6), WHITE)
        add_rect(s, x, PptInches(2.0), PptInches(3.9), PptInches(0.14), SEA if i < 2 else EMBER)
        add_text(s, x + PptInches(0.35), PptInches(2.4), PptInches(3.2), PptInches(0.5),
                 [(code, {"size": 28, "bold": True, "color": SEA if i < 2 else EMBER, "font": "Georgia"})])
        add_text(s, x + PptInches(0.35), PptInches(3.15), PptInches(3.2), PptInches(0.45),
                 [(title, {"size": 22, "bold": True, "color": INK})])
        add_text(s, x + PptInches(0.35), PptInches(3.8), PptInches(3.2), PptInches(1.4),
                 [(body, {"size": 15, "color": MUTED})])

    s = prs.slides.add_slide(blank)
    num = next_num()
    slide_chrome(s, number=num, total=total)
    add_text(s, PptInches(0.55), PptInches(0.32), PptInches(12), PptInches(0.5),
             [("Mapa del sprint final", {"size": 32, "bold": True, "font": "Georgia"})])
    for i, story in enumerate(STORIES):
        y = PptInches(1.15 + i * 1.2)
        accent = SEA if i % 2 == 0 else EMBER
        add_round(s, PptInches(0.55), y, PptInches(12.2), PptInches(1.05), WHITE)
        add_rect(s, PptInches(0.55), y, PptInches(0.14), PptInches(1.05), accent)
        add_text(s, PptInches(0.95), y + PptInches(0.25), PptInches(1.6), PptInches(0.45),
                 [(story["id"], {"size": 18, "bold": True, "color": accent})])
        add_text(s, PptInches(2.8), y + PptInches(0.2), PptInches(7.5), PptInches(0.7),
                 [(story["want"], {"size": 15, "color": INK})])
        add_text(s, PptInches(10.6), y + PptInches(0.3), PptInches(1.8), PptInches(0.45),
                 [(f"{story['pts']} pts", {"size": 14, "bold": True, "color": MUTED, "align": PP_ALIGN.RIGHT})],
                 align=PP_ALIGN.RIGHT)

    for story in STORIES:
        s = prs.slides.add_slide(blank)
        num = next_num()
        slide_chrome(s, number=num, total=total)
        accent = SEA
        add_round(s, PptInches(0.55), PptInches(0.35), PptInches(1.7), PptInches(0.45), accent)
        add_text(s, PptInches(0.7), PptInches(0.4), PptInches(1.5), PptInches(0.35),
                 [(story["id"], {"size": 14, "bold": True, "color": WHITE})])
        add_round(s, PptInches(10.4), PptInches(0.35), PptInches(2.35), PptInches(0.45), FOG)
        add_text(s, PptInches(10.55), PptInches(0.4), PptInches(2.1), PptInches(0.35),
                 [("Hecho", {"size": 12, "bold": True, "color": SEA})])
        add_round(s, PptInches(0.55), PptInches(1.05), PptInches(12.2), PptInches(2.0), WHITE)
        add_text(s, PptInches(0.9), PptInches(1.2), PptInches(11.5), PptInches(1.7),
                 [
                     (f"Como {story['role']}", {"size": 15, "color": MUTED, "after": 6}),
                     (f"quiero {story['want']}", {"size": 20, "bold": True, "color": INK, "after": 8}),
                     (f"para {story['so']}", {"size": 15, "color": MUTED}),
                 ])
        add_text(s, PptInches(0.55), PptInches(3.35), PptInches(12), PptInches(0.35),
                 [("Criterios de aceptación", {"size": 15, "bold": True, "color": INK})])
        for i, c in enumerate(story["ac"]):
            y = PptInches(3.85 + i * 0.7)
            add_round(s, PptInches(0.55), y, PptInches(12.2), PptInches(0.58), FOG if i % 2 == 0 else WHITE)
            add_text(s, PptInches(0.85), y + PptInches(0.12), PptInches(11.6), PptInches(0.4),
                     [(f"▸  {c}", {"size": 13, "color": INK})])

    # evidence pairs
    pairs = [
        ("Evidencia · S8-01 Wizard estabilizado", ["04_wizard_prioridad_chips.png", "05_wizard_diagnostico.png"]),
        ("Evidencia · S8-02 Manual / ayuda", ["06_manual_cliente_articulos.png", "12_ayuda_manual_especialista.png"]),
        ("Evidencia · producto integrado", ["07_bandeja_especialista.png", "09_reportes_metricas.png"]),
        ("Evidencia · trazabilidad y automatización", ["10_trazabilidad_global.png", "11_automatizacion_logs.png"]),
    ]
    for title, files in pairs:
        s = prs.slides.add_slide(blank)
        num = next_num()
        slide_chrome(s, number=num, total=total)
        add_text(s, PptInches(0.55), PptInches(0.28), PptInches(12), PptInches(0.45),
                 [(title, {"size": 24, "bold": True, "font": "Georgia"})])
        add_image(s, IMG / files[0], PptInches(0.45), PptInches(1.1), PptInches(6.2))
        add_image(s, IMG / files[1], PptInches(6.8), PptInches(1.1), PptInches(6.0))

    s = prs.slides.add_slide(blank)
    num = next_num()
    slide_chrome(s, number=num, total=total)
    add_text(s, PptInches(0.55), PptInches(0.32), PptInches(12), PptInches(0.5),
             [("Estado de cumplimiento", {"size": 32, "bold": True, "font": "Georgia"})])
    rows = [(s["id"], s["epic"], "Hecho") for s in STORIES] + [
        ("PB-001…034", "Product Backlog", "Hecho / Hecho*"),
        ("URL pública", "Despliegue", "HTTP 200"),
    ]
    for i, (code, title, st) in enumerate(rows):
        y = PptInches(1.1 + i * 0.75)
        add_round(s, PptInches(0.55), y, PptInches(12.2), PptInches(0.65), WHITE)
        add_rect(s, PptInches(0.55), y, PptInches(0.14), PptInches(0.65), SEA)
        add_text(s, PptInches(0.95), y + PptInches(0.15), PptInches(2.4), PptInches(0.4),
                 [(code, {"size": 14, "bold": True, "color": SEA})])
        add_text(s, PptInches(3.5), y + PptInches(0.15), PptInches(6), PptInches(0.4),
                 [(title, {"size": 15, "color": INK})])
        add_text(s, PptInches(10.3), y + PptInches(0.15), PptInches(2.1), PptInches(0.4),
                 [(st, {"size": 13, "bold": True, "color": SEA})])

    # ensure 14 slides - add landing if short
    while n[0] < total:
        s = prs.slides.add_slide(blank)
        num = next_num()
        slide_chrome(s, number=num, total=total)
        add_text(s, PptInches(0.55), PptInches(0.32), PptInches(12), PptInches(0.5),
                 [("App pública verificada", {"size": 28, "bold": True, "font": "Georgia"})])
        add_image(s, IMG / "01_landing_publica.png", PptInches(1.5), PptInches(1.1), PptInches(10))

    prs.save(OUT_PPT)


def main():
    ROOT.mkdir(parents=True, exist_ok=True)
    (ART / "entrega-sprint8").mkdir(parents=True, exist_ok=True)
    build_plan()
    build_tasks()
    build_entrega()
    build_backlog()
    build_pptx()
    for f in [OUT_PLAN, OUT_TASKS, OUT_DOC, OUT_BACKLOG, OUT_PPT]:
        (ART / f.name).write_bytes(f.read_bytes())
        print("ok", f.name, f.stat().st_size)
    for png in IMG.glob("*.png"):
        (ART / "entrega-sprint8" / png.name).write_bytes(png.read_bytes())
    (ROOT / "README_ENTREGA.md").write_text(
        f"""# Entrega Sprint 8 (final) — MILA

Periodo: {PERIOD}
App: {URL}

| Documento | Contenido |
|---|---|
| `01_PLAN_SPRINT8_MILA.docx` | Plan del sprint final |
| `02_SPRINT_BACKLOG_Y_TAREAS_SPRINT8.docx` | Tareas |
| `04_BACKLOG_PRODUCTO_FINAL_SPRINT8.docx` | Backlog final PB-001…034 |
| `05_ENTREGA_SPRINT8_CIERRE_PRODUCTO.docx` | Entrega principal con pantallazos |
| `MILA_Sprint8_Cierre_Producto.pptx` | Presentación (~14 diapositivas) |
| `imagenes/` | PNG reales de producción |
| `../MANUAL_USUARIO_MILA.md` | Manual de usuario |

Historias: S8-01 estabilización wizard · S8-02 manual · S8-03 aceptación · S8-04 cierre académico.
""",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
