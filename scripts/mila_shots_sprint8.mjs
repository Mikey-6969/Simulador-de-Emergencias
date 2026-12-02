/**
 * Pantallazos Sprint 8 desde la app publicada.
 * MILA_BASE_URL=https://mila-mesa-de-ayuda.vercel.app MILA_DEMO_PASSWORD=… node scripts/mila_shots_sprint8.mjs
 */
import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const BASE = process.env.MILA_BASE_URL || "https://mila-mesa-de-ayuda.vercel.app";
const PASS = process.env.MILA_DEMO_PASSWORD?.trim();
if (!PASS || PASS.length < 10) {
  console.error("Set MILA_DEMO_PASSWORD");
  process.exit(1);
}
const OUTS = ["/workspace/docs/entrega-sprint8/imagenes", "/opt/cursor/artifacts/entrega-sprint8"];
for (const o of OUTS) fs.mkdirSync(o, { recursive: true });

const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const context = await browser.newContext({
  viewport: { width: 1400, height: 1000 },
  timezoneId: "America/Bogota",
  locale: "es-CO",
});
const page = await context.newPage();

async function shot(name) {
  await page.waitForTimeout(500);
  for (const o of OUTS) await page.screenshot({ path: path.join(o, name), fullPage: false });
  console.log("SHOT", name);
}
async function login(email) {
  await context.clearCookies();
  const res = await context.request.post(`${BASE}/api/auth/login`, {
    data: { email, password: PASS },
    headers: { Origin: BASE, Referer: `${BASE}/login`, "sec-fetch-site": "same-origin" },
  });
  if (!res.ok()) throw new Error(`login ${email} ${res.status()}`);
}
async function api(method, url, data) {
  const res = await context.request.fetch(`${BASE}${url}`, {
    method,
    data,
    headers: { Origin: BASE, "sec-fetch-site": "same-origin", "Content-Type": "application/json" },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok()) throw new Error(`${method} ${url} ${res.status()} ${JSON.stringify(body)}`);
  return body;
}

try {
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await shot("01_landing_publica.png");

  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await shot("02_login.png");

  await login("cliente.oriente.01@mila.app");
  await page.goto(`${BASE}/cliente`, { waitUntil: "networkidle" });
  await shot("03_portal_cliente.png");

  await page.goto(`${BASE}/cliente/registrar`, { waitUntil: "networkidle" });
  await page.getByText("Impresoras / POS").first().click();
  await page.waitForTimeout(400);
  await page.getByText("Zona Oriente").first().click();
  await page.waitForTimeout(400);
  await page.locator('input.mila-input').first().fill("Sprint 8 estabilización — cola de impresión");
  await page.locator("textarea").first().fill(
    "Prueba de aceptación del sprint final: la impresora de caja muestra cola atascada y no imprime facturas.",
  );
  // Prioridad: chips en el código nuevo; select en prod hasta redespliegue
  const radio = page.getByRole('radio', { name: 'Alta' });
  if (await radio.count()) {
    await radio.click();
  } else {
    await page.locator('select.mila-select').first().selectOption('ALTA');
  }
  await page.waitForTimeout(300);
  await shot("04_wizard_prioridad_chips.png");
  // Click submit via JS to avoid native select overlay bug on old build
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find(b => /Ver recomendaciones/.test(b.textContent||''));
    if (btn) btn.click();
  });
  await page.waitForTimeout(2500);
  await shot("05_wizard_diagnostico.png");

  await page.goto(`${BASE}/cliente/articulos`, { waitUntil: "networkidle" });
  await shot("06_manual_cliente_articulos.png");

  await login("especialista.oriente@mila.app");
  await page.goto(`${BASE}/especialista`, { waitUntil: "networkidle" });
  await shot("07_bandeja_especialista.png");

  await page.goto(`${BASE}/especialista/agenda`, { waitUntil: "networkidle" });
  await shot("08_agenda_semanal.png");

  await page.goto(`${BASE}/especialista/reportes`, { waitUntil: "networkidle" });
  await shot("09_reportes_metricas.png");

  await page.goto(`${BASE}/especialista/trazabilidad`, { waitUntil: "networkidle" });
  await shot("10_trazabilidad_global.png");

  await page.goto(`${BASE}/especialista/automatizacion`, { waitUntil: "networkidle" });
  await shot("11_automatizacion_logs.png");

  await page.goto(`${BASE}/especialista/ayuda`, { waitUntil: "networkidle" });
  await shot("12_ayuda_manual_especialista.png");

  // health via browser-less
  const health = await (await context.request.get(`${BASE}/api/health`)).json();
  console.log("HEALTH", health.ok, health.database, "users", health.userCount);

  // Ensure a closed case printable format if any exists
  const tickets = await api("GET", "/api/tickets").catch(() => null);
  console.log("DONE sprint8 shots");
} finally {
  await browser.close();
}
