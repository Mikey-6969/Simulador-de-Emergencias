import { Priority } from "@prisma/client";

export type AiResult = {
  problemSummary: string;
  ambiguities: string;
  recommendations: string;
  suggestedPriority: Priority;
  confidence: number;
  rawResponse: string;
};

type Category =
  | "teclado"
  | "mouse"
  | "camara"
  | "audio"
  | "pantalla"
  | "liquido"
  | "congelado"
  | "no_enciende"
  | "impresora"
  | "red"
  | "office"
  | "correo"
  | "seguridad"
  | "acceso"
  | "generico";

type Playbook = {
  summary: (service: string, title: string) => string;
  recommendations: string[];
  priority?: Priority;
  confidence: number;
};

const PLAYBOOKS: Record<Exclude<Category, "generico">, Playbook> = {
  teclado: {
    summary: (_s, title) =>
      `Posible falla de teclado: ${title}. Conviene probar teclas afectadas, limpiar y descartar fallo de software o hardware.`,
    recommendations: [
      "1. Pruebe las teclas que fallan en el Bloc de notas y en otro programa para confirmar si el problema es general.",
      "2. Desconecte y vuelva a conectar el teclado (si es USB/Bluetooth). En portátil, reinicie el equipo.",
      "3. Limpie con aire comprimido o paño seco las teclas atascadas; no use líquidos.",
      "4. En Windows: Configuración → Hora e idioma → Escritura / Idioma, y verifique el idioma de entrada.",
      "5. Pruebe un teclado externo USB. Si funciona, el teclado interno probablemente requiere revisión técnica.",
      "6. Si solo fallan teclas concretas tras un golpe o líquido, no fuerce las teclas y solicite visita/taller.",
    ],
    confidence: 0.86,
  },
  mouse: {
    summary: (_s, title) =>
      `Posible falla de mouse/touchpad: ${title}. Revisar conexión, superficie, drivers y bloqueo del touchpad.`,
    recommendations: [
      "1. Cambie de puerto USB o cambie la pila/batería del mouse inalámbrico; acerque el receptor.",
      "2. En portátil, compruebe que el touchpad no esté desactivado (tecla Fn + icono de touchpad).",
      "3. Limpie el sensor óptico y pruebe sobre otra superficie opaca.",
      "4. En Windows: Configuración → Bluetooth y dispositivos → Mouse, y pruebe velocidad/botones.",
      "5. Si un mouse USB externo funciona y el touchpad no, documente y escale a revisión de hardware.",
    ],
    confidence: 0.84,
  },
  camara: {
    summary: (_s, title) =>
      `Posible falla de cámara/webcam: ${title}. Verificar privacidad, permisos de apps y drivers antes de reemplazar hardware.`,
    recommendations: [
      "1. Compruebe que no haya un obturador físico/tapa sobre la cámara y limpie el lente con paño suave.",
      "2. En Windows: Configuración → Privacidad y seguridad → Cámara → permita el acceso a la cámara.",
      "3. Cierre otras apps que puedan estar usando la cámara (Teams, Zoom, navegador) y vuelva a abrir solo una.",
      "4. En Teams/Zoom, seleccione explícitamente la cámara correcta en Configuración → Dispositivos.",
      "5. En Administrador de dispositivos, busque «Cámaras», actualice o desinstale el driver y reinicie.",
      "6. Pruebe la cámara en la app «Cámara» de Windows. Si no hay imagen en ninguna app, escale a revisión técnica.",
    ],
    confidence: 0.85,
  },
  audio: {
    summary: (_s, title) =>
      `Posible falla de micrófono/audio: ${title}. Revisar mute, dispositivo predeterminado y permisos de la aplicación.`,
    recommendations: [
      "1. Verifique que el micrófono/altavoz no esté en mute físico ni silenciado en la barra de volumen.",
      "2. En Windows: Configuración → Sistema → Sonido → elija el dispositivo de entrada/salida correcto.",
      "3. En Teams/Zoom, seleccione el mismo micrófono y haga una prueba de llamada.",
      "4. Permita el micrófono en Privacidad → Micrófono para la app que usa.",
      "5. Pruebe auriculares USB/Bluetooth. Si funcionan y el micrófono interno no, documente para revisión.",
    ],
    confidence: 0.84,
  },
  pantalla: {
    summary: (_s, title) =>
      `Posible falla de pantalla/imagen: ${title}. Descartar brillo, cable, modo proyección y tarjeta gráfica.`,
    recommendations: [
      "1. Suba el brillo (teclas Fn) y desactive el ahorro de energía / modo noche temporalmente.",
      "2. Si usa monitor externo, pruebe otro cable HDMI/DP y otro puerto; force proyección con Win+P.",
      "3. Reinicie el equipo. Si la imagen no aparece, escuche si enciende y pruebe con monitor externo.",
      "4. Actualice o reinstale el driver de pantalla en Administrador de dispositivos → Adaptadores de pantalla.",
      "5. Manchas, líneas o pantalla negra tras golpe requieren revisión física; no intente abrir el panel.",
    ],
    confidence: 0.83,
  },
  liquido: {
    summary: (_s, title) =>
      `Incidente por líquido/agua en el equipo: ${title}. Priorice seguridad eléctrica y evite encender hasta revisión técnica.`,
    priority: "ALTA",
    recommendations: [
      "1. SEGURIDAD: apague el equipo de inmediato si está encendido. No intente usarlo «para probar».",
      "2. Desconecte el cargador/corriente y retire periféricos USB.",
      "3. Si el portátil permite retirar la batería sin herramientas, retírela. Si es batería interna, no la fuerce.",
      "4. Incline el equipo con el teclado hacia abajo para drenar; no lo sacuda con fuerza ni lo seque con calor (horno, secador caliente).",
      "5. Seque el exterior con paño absorbente. No vierta arroz dentro ni aplique líquidos limpiadores.",
      "6. No encienda el equipo al menos hasta revisión técnica presencial; el encendido prematuro puede cortocircuitar la placa.",
      "7. Lleve el equipo a servicio técnico lo antes posible e indique qué líquido cayó y hace cuánto tiempo.",
    ],
    confidence: 0.92,
  },
  congelado: {
    summary: (_s, title) =>
      `Equipo lento, congelado o «pegado»: ${title}. Liberar recursos, revisar procesos y descartar sobrecalentamiento o disco lleno.`,
    recommendations: [
      "1. Espere 30–60 s. Si no responde, use Ctrl+Shift+Esc → Cerrar tarea de la app que no responde.",
      "2. Si sigue congelado: Ctrl+Alt+Supr → Cerrar sesión, o mantenga el botón de encendido 8–10 s para apagado forzoso.",
      "3. Al reiniciar, cierre programas innecesarios y revise espacio en disco (mín. 10–15% libre).",
      "4. En el Administrador de tareas, ordene por CPU/Memoria y anote procesos al 100%.",
      "5. Verifique que las rejillas de ventilación no estén tapadas; limpie polvo superficial.",
      "6. Si el congelamiento es frecuente al abrir Office/navegador, anote el momento exacto y solicite revisión (posible disco/RAM/malware).",
    ],
    confidence: 0.85,
  },
  no_enciende: {
    summary: (_s, title) =>
      `Equipo no enciende o no carga: ${title}. Verificar alimentación, LED de carga y respuesta al botón de encendido.`,
    priority: "ALTA",
    recommendations: [
      "1. Confirme que el cargador esté bien conectado a la toma y al equipo; pruebe otra toma eléctrica.",
      "2. Observe LEDs de carga. Si no hay luz, pruebe otro cargador compatible si está disponible.",
      "3. Mantenga el botón de encendido 15–20 s (descarga residual) y vuelva a intentar encender con cargador conectado.",
      "4. Si hay sonido/ventilador pero pantalla negra, pruebe monitor externo (Win+P al oído).",
      "5. No abra el equipo. Si no hay ninguna señal de vida tras lo anterior, escale a visita/taller (posible fuente, batería o placa).",
    ],
    confidence: 0.87,
  },
  impresora: {
    summary: (_s, title) =>
      `Posible falla de impresora/POS: ${title}. Revisar energía, cola de impresión, cableado y drivers.`,
    recommendations: [
      "1. Verifique que la impresora esté encendida, sin errores en panel y con papel/toner.",
      "2. En Windows: Configuración → Bluetooth y dispositivos → Impresoras → abra la cola y cancele trabajos atascados.",
      "3. Reinicie la impresora y el equipo; reconecte USB o confirme que está en la misma red Wi‑Fi.",
      "4. Establezca la impresora como predeterminada e imprima una página de prueba.",
      "5. Reinstale el driver del fabricante si la prueba falla. Anote el código de error del panel para escalamiento.",
    ],
    confidence: 0.85,
  },
  red: {
    summary: (_s, title) =>
      `Posible falla de red/internet/Wi‑Fi: ${title}. Validar enlace local, reinicio de modem/router y DNS antes de escalar.`,
    recommendations: [
      "1. Verifique el ícono de red: ¿Wi‑Fi conectado sin Internet, cable desconectado o IP limitada?",
      "2. Pruebe abrir https://example.com y haga ping a 8.8.8.8 si sabe hacerlo; anote el resultado.",
      "3. Reinicie modem/router (30 s apagado) y el equipo; pruebe otro dispositivo en la misma red.",
      "4. Olvide la red Wi‑Fi y vuelva a conectarse; pruebe cable Ethernet si es posible.",
      "5. Si solo un equipo falla, reinicie el adaptador de red en Administrador de dispositivos. Si toda la sede falla, escale como incidente de conectividad.",
    ],
    confidence: 0.84,
  },
  office: {
    summary: (_s, title) =>
      `Posible falla de Office/software/licencias: ${title}. Reparar instalación, validar licencia y descartar complemento conflictivo.`,
    recommendations: [
      "1. Cierre Office por completo (Administrador de tareas) y vuelva a abrir el archivo/app.",
      "2. Inicie Word/Excel en modo seguro (winword /safe) para descartar complementos.",
      "3. Cuenta de Microsoft 365: confirme que la licencia esté activa (Archivo → Cuenta).",
      "4. Reparación rápida: Configuración → Aplicaciones → Microsoft 365 → Modificar → Reparación rápida.",
      "5. Si pide activación o muestra error de licencia, capture la pantalla y escale (no comparta contraseñas por chat).",
    ],
    confidence: 0.84,
  },
  correo: {
    summary: (_s, title) =>
      `Posible falla de correo: ${title}. Revisar conexión, credenciales, cuota y configuración del cliente.`,
    recommendations: [
      "1. Pruebe el correo en el navegador (Outlook Web / Gmail) para separar problema de cliente vs. cuenta.",
      "2. Verifique espacio/cuota y que la carpeta Bandeja de entrada se sincronice.",
      "3. En Outlook de escritorio: Enviar/recibir → ver errores; quite y vuelva a agregar la cuenta si es necesario.",
      "4. Confirme usuario/contraseña actualizados; si hay MFA, complete el desafío.",
      "5. Si el correo llega a otros pero no a usted (o viceversa), anote remitente/hora y escale a administración de correo.",
    ],
    confidence: 0.83,
  },
  seguridad: {
    summary: (_s, title) =>
      `Posible incidente de seguridad/malware: ${title}. Aísle el equipo, no abra enlaces y documente evidencias.`,
    priority: "CRITICA",
    recommendations: [
      "1. Desconecte de la red (Wi‑Fi/cable) si hay sospecha activa de ransomware o robo de sesión.",
      "2. No pague rescates ni abra más archivos adjuntos/enlaces sospechosos.",
      "3. Capture fotos de mensajes de amenaza/extensión y anote la hora exacta.",
      "4. Ejecute un análisis completo con el antivirus corporativo si el equipo aún es usable.",
      "5. Escale de inmediato a coordinación/seguridad; no reinicie en bucle si pide pago por archivos cifrados.",
    ],
    confidence: 0.9,
  },
  acceso: {
    summary: (_s, title) =>
      `Problema de acceso/contraseña/bloqueo de cuenta: ${title}. Validar usuario, bloqueo y restablecimiento seguro.`,
    recommendations: [
      "1. Confirme usuario correcto (correo corporativo) y que el teclado no tenga Bloq Mayús activado.",
      "2. Espere 10–15 minutos si hay bloqueo por intentos fallidos; no siga probando contraseñas al azar.",
      "3. Use el flujo oficial de «Olvidé mi contraseña» o solicite reset al administrador (no envíe contraseñas por WhatsApp/correo).",
      "4. Si es MFA, pruebe el método alternativo registrado o solicite re-enrolamiento al administrador.",
      "5. Documente el mensaje de error exacto y la hora del último acceso exitoso.",
    ],
    confidence: 0.84,
  },
};

function detectCategory(title: string, description: string, serviceType: string): Category {
  const t = `${title} ${description} ${serviceType}`.toLowerCase();

  // Ignore negated spill phrases ("no se derramó", "sin líquido ni humedad", etc.)
  const spillText = t
    .replace(/\bno\s+se\s+derram\w*/gi, " ")
    .replace(
      /\bsin\s+(agua|l[ií]quido|derrame|humedad)(\s+ni\s+(agua|l[ií]quido|derrame|humedad))?\b/gi,
      " ",
    )
    .replace(/\bno\s+(hubo|hay)\s+(agua|l[ií]quido|derrame|humedad)\b/gi, " ")
    .replace(/\bni\s+(agua|l[ií]quido|derrame|humedad)\b/gi, " ");
  if (
    /(agua|l[ií]quido|derram|moj[oó]|cafe|café|bebida|se le cay[oó].*agua|tir[oó].*agua)/.test(
      spillText,
    )
  ) {
    return "liquido";
  }
  if (/(ransomware|virus|malware|phishing|hacke|secuestro.*archivo|cifrados?)/.test(t)) {
    return "seguridad";
  }
  if (
    /(teclado|teclas?|keyboard|no escribe|no tipea|letras?\s+(no|fall)|algunas letras)/.test(t)
  ) {
    return "teclado";
  }
  if (/(mouse|rat[oó]n|touchpad|pad\s+t[aá]ctil|cursor no|puntero)/.test(t)) return "mouse";
  if (/(c[aá]mara|camara|webcam|video.?llamada.*c[aá]m|teams.*c[aá]m|zoom.*c[aá]m)/.test(t)) {
    return "camara";
  }
  if (/(micr[oó]fono|microphone|audio|auricular|no me escuch|altavoz|sonido)/.test(t)) {
    return "audio";
  }
  if (/(pantalla|monitor|display|sin imagen|pantalla negra|brillo|hdmi)/.test(t)) return "pantalla";
  if (
    /(se queda pegad|congel|traba|trab[oó]|no responde|lento|freeze|colg|se pega|sin responder)/.test(
      t,
    )
  ) {
    return "congelado";
  }
  if (
    /(no enciende|no carga|bater[ií]a|cargador|sin energ[ií]a|muerto|no prende|apagado total)/.test(
      t,
    )
  ) {
    return "no_enciende";
  }
  if (/(impresora|printer|toner|cola de impresi[oó]n|pos\b|ticket.*imprim)/.test(t)) {
    return "impresora";
  }
  if (
    /(wifi|wi-?fi|internet|red|router|modem|m[oó]dem|sin conexi[oó]n|ethernet|dns|navegaci[oó]n)/.test(
      t,
    )
  ) {
    return "red";
  }
  if (
    /(outlook|correo|email|gmail|buz[oó]n|no llega.*correo|no env[ií]a.*correo)/.test(t)
  ) {
    return "correo";
  }
  if (
    /(office|word|excel|powerpoint|licencia|microsoft 365|teams.*no abre|software|aplicaci[oó]n)/.test(
      t,
    )
  ) {
    return "office";
  }
  if (/(contrase[nñ]a|password|acceso|login|usuario bloquead|mfa|autenticaci[oó]n|permiso)/.test(t)) {
    return "acceso";
  }
  return "generico";
}

function inferPriority(text: string, category: Category): Priority {
  if (category === "liquido") return "ALTA";
  if (category === "seguridad") return "CRITICA";
  if (category === "no_enciende") return "ALTA";
  const t = text.toLowerCase();
  if (/(caído|critico|crítica|incendio|ransomware|producción|no enciende)/.test(t)) {
    return "CRITICA";
  }
  if (/(urgente|bloquea|no puedo trabajar|falla total|impresora fiscal)/.test(t)) {
    return "ALTA";
  }
  if (/(lento|intermitente|a veces|molestia)/.test(t)) return "MEDIA";
  return "BAJA";
}

function ambiguitiesFor(description: string): string {
  const ambiguities: string[] = [];
  if (description.trim().split(/\s+/).length < 8) {
    ambiguities.push(
      "La descripción es breve; faltan síntomas concretos, mensajes de error y pasos ya intentados.",
    );
  }
  if (!/(error|mensaje|pantalla|código|hora|desde|cuando)/i.test(description)) {
    ambiguities.push("No se indica mensaje de error, momento de inicio ni frecuencia del problema.");
  }
  return ambiguities.join(" ") || "Sin ambigüedades graves detectadas.";
}

function localDiagnosis(title: string, description: string, serviceType: string): AiResult {
  const category = detectCategory(title, description, serviceType);
  const blob = `${title}. ${description}. Servicio: ${serviceType}`;

  if (category === "generico") {
    const recommendations = [
      "1. Reinicie el equipo o servicio afectado y verifique si el problema persiste.",
      "2. Anote el mensaje de error exacto (foto), la hora de inicio y si afecta a un solo usuario o a varios.",
      "3. Pruebe el mismo procedimiento en otro usuario/equipo cercano si aplica, para aislar el alcance.",
      "4. Si no hay workaround en 15 minutos y el impacto es alto, solicite escalamiento a visita.",
    ].join("\n");
    return {
      problemSummary: `Posible incidente de ${serviceType.toLowerCase()}: ${title}. Se recomienda diagnóstico remoto guiado antes de visita presencial.`,
      ambiguities: ambiguitiesFor(description),
      recommendations,
      suggestedPriority: inferPriority(blob, category),
      confidence: 0.55,
      rawResponse: JSON.stringify({ engine: "mila-local", category, title, serviceType }),
    };
  }

  const book = PLAYBOOKS[category];
  return {
    problemSummary: book.summary(serviceType, title),
    ambiguities: ambiguitiesFor(description),
    recommendations: book.recommendations.join("\n"),
    suggestedPriority: book.priority ?? inferPriority(blob, category),
    confidence: book.confidence,
    rawResponse: JSON.stringify({ engine: "mila-local", category, title, serviceType }),
  };
}

function redactForExternalAi(text: string) {
  return text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]")
    .replace(/\+?\d[\d\s().-]{7,}\d/g, "[tel]")
    .replace(/\b(?:cc|cedula|cédula|nit)\s*[:#-]?\s*\d[\d.\s-]{4,}\b/gi, "[id]")
    .slice(0, 2000);
}

function buildPrompt(title: string, description: string, serviceType: string) {
  return `Eres el agente de diagnóstico remoto de MILA (mesa de ayuda técnica en Bogotá).
Analiza ÚNICAMENTE esta solicitud y responde SOLO JSON válido con keys:
problemSummary (1-2 frases en español),
ambiguities (texto en español),
recommendations (string con pasos numerados 1..N, concretos y específicos al problema descrito; si hay líquido/agua: primero seguridad: apagar, desconectar, no encender, secar, llevar a técnico),
suggestedPriority (BAJA|MEDIA|ALTA|CRITICA),
confidence (0-1).
No inventes datos personales. No des pasos genéricos de red si el caso es teclado, cámara, etc.
Título: ${title}
Servicio: ${serviceType}
Descripción: ${description}`;
}

function parseModelJson(content: string, fallbackPriority: Priority): AiResult {
  const parsed = JSON.parse(content.replace(/```json|```/g, "").trim());
  return {
    problemSummary: String(parsed.problemSummary ?? ""),
    ambiguities: String(parsed.ambiguities ?? ""),
    recommendations: String(parsed.recommendations ?? ""),
    suggestedPriority: (parsed.suggestedPriority as Priority) || fallbackPriority,
    confidence: Number(parsed.confidence ?? 0.7),
    rawResponse: content,
  };
}

async function analyzeWithOpenAI(
  key: string,
  title: string,
  description: string,
  serviceType: string,
): Promise<AiResult | null> {
  const prompt = buildPrompt(title, description, serviceType);
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        { role: "system", content: "Responde únicamente JSON válido en español." },
        { role: "user", content: prompt },
      ],
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) return null;
  const data = await res.json();
  const content = data.choices?.[0]?.message?.content ?? "";
  if (!content) return null;
  return parseModelJson(content, inferPriority(description, detectCategory(title, description, serviceType)));
}

async function analyzeWithGemini(
  key: string,
  title: string,
  description: string,
  serviceType: string,
): Promise<AiResult | null> {
  const prompt = buildPrompt(title, description, serviceType);
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-1.5-flash";
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2 },
      }),
      signal: AbortSignal.timeout(20000),
    },
  );
  if (!res.ok) return null;
  const data = await res.json();
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  if (!content) return null;
  return parseModelJson(content, inferPriority(description, detectCategory(title, description, serviceType)));
}

export async function analyzeTicket(input: {
  title: string;
  description: string;
  serviceType: string;
}): Promise<AiResult> {
  const title = redactForExternalAi(input.title);
  const description = redactForExternalAi(input.description);
  const serviceType = redactForExternalAi(input.serviceType);
  const openai = process.env.OPENAI_API_KEY?.trim();
  const gemini = process.env.GEMINI_API_KEY?.trim();

  try {
    if (openai) {
      const result = await analyzeWithOpenAI(openai, title, description, serviceType);
      if (result?.recommendations?.trim() && result.problemSummary?.trim()) return result;
    }
    if (gemini) {
      const result = await analyzeWithGemini(gemini, title, description, serviceType);
      if (result?.recommendations?.trim() && result.problemSummary?.trim()) return result;
    }
  } catch {
    // fall through to local
  }

  return localDiagnosis(input.title, input.description, input.serviceType);
}

/** Exposed for unit tests */
export const __test = { detectCategory, localDiagnosis, inferPriority };
