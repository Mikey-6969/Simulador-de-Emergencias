# Manual de usuario — MILA

**Aplicación:** https://mila-mesa-de-ayuda.vercel.app  
**Producto:** Mesa Inteligente de Logística y Atención  
**Público:** cliente, técnico, coordinador/especialista y administrador  

Las cuentas se provisionan (no hay registro público). La contraseña demo del laboratorio se configura con el secreto `MILA_DEMO_PASSWORD` en el entorno; no se publica en este documento.

---

## 1. Inicio de sesión

1. Abre `/login`.
2. Ingresa el correo de tu rol y la contraseña asignada.
3. Tras autenticarte, la app te lleva al portal según el rol (cliente o especialista).

Si ves un error de configuración del servidor, falta `AUTH_SECRET` en el entorno de despliegue.

---

## 2. Cliente

### Registrar un caso
1. En el portal cliente elige **Registrar caso**.
2. Elige **servicio** → **zona/sede** → completa **asunto**, **descripción** y **prioridad** (botones Baja/Media/Alta/Crítica).
3. Opcional: adjunta hasta 4 imágenes.
4. Pulsa **Ver recomendaciones** y sigue el diagnóstico remoto (hasta 4 intentos).
5. Si se resolvió, confirma; si no, **Crear caso**. Quedas en el detalle con número `MILA-AAAA-#####`.

### Consultar mis casos
- **Mis casos** lista tus solicitudes con estado y prioridad.
- En el detalle ves timeline, análisis IA, visitas y cierres.
- La campana muestra notificaciones in-app.

---

## 3. Coordinador / especialista

### Bandeja y estados
- `/especialista` muestra la bandeja (estado, sede, responsable, prioridad).
- En el detalle puedes cambiar estado, revisar la IA (aceptar/modificar/rechazar), escalar con motivo, generar recomendaciones y asignar técnico.

### Visitas y agenda
- Con técnico asignado, programa la visita (fecha, dirección, notas).
- El sistema evita solapes y respeta la capacidad diaria.
- `/especialista/agenda` muestra la agenda semanal por técnico.

### Trazabilidad, reportes y automatización
- `/especialista/trazabilidad` — línea de tiempo global con filtros.
- `/especialista/reportes` — filtros, métricas de tiempos y exportación CSV.
- `/especialista/automatizacion` — logs n8n/IA/notificaciones y reintentos.
- En el detalle del caso: botones **Avisar por WhatsApp** (abre WhatsApp con el mensaje listo).

### Cierre ampliado
- Tras el cierre del técnico, `/especialista/casos/[id]/cierre` muestra el formato imprimible (PDF).

---

## 4. Técnico de campo

1. Entra a `/especialista?vista=mios` (casos asignados).
2. Abre el caso: ves descripción, cliente, IA, antecedentes y visitas.
3. **Iniciar atención** → completa el cierre (resultado, actividades, diagnóstico, solución, tiempo, evidencias fotográficas).
4. Confirma conformidad del cliente si aplica y **Registrar cierre**.

---

## 5. Administrador

- `/especialista/usuarios`: crear usuarios (correo, nombre, rol, zona, celular, contraseña) y resetear contraseñas.
- Puede cargar el catálogo demo si el entorno tiene `MILA_DEMO_PASSWORD`.
- Tiene acceso a las consolas de coordinación.

---

## 6. Integraciones (operación)

| Canal | Cómo se activa |
|---|---|
| n8n / IA orquestada | `N8N_WEBHOOK_URL`, `AI_VIA_N8N`, secretos de firma/callback |
| Correo SMTP | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` |
| WhatsApp Cloud API | `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID` (opcional; si no, usar enlace wa.me) |

Detalle en `docs/N8N_CONEXION.md`.

---

## 7. Checklist rápido de aceptación

- [ ] Login cliente / coordinador / técnico
- [ ] Crear caso con diagnóstico remoto
- [ ] Escalar → asignar → programar visita
- [ ] Técnico cierra con evidencias
- [ ] Formato de cierre imprimible
- [ ] Reportes + CSV
- [ ] Trazabilidad global
- [ ] Consola de automatización
