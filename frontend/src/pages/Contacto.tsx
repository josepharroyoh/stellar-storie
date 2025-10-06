import React, { useEffect, useMemo, useRef, useState } from "react";

const FORMSPREE_URL = "https://formspree.io/f/xrbylajy";

export default function Contacto() {
  // ----- state -----
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [status, setStatus] = useState<null | "idle" | "sending" | "ok" | "error">(null);
  const [touched, setTouched] = useState<{ name?: boolean; email?: boolean; msg?: boolean }>({});
  const honeyRef = useRef<HTMLInputElement | null>(null);

  // ----- validation -----
  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Tu nombre es obligatorio.";
    if (!email.trim()) e.email = "Tu email es obligatorio.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email)) e.email = "Email no válido.";
    if (!msg.trim()) e.msg = "Cuéntanos tu mensaje.";
    else if (msg.length < 10) e.msg = "Añade un poco más de detalle (≥ 10 caracteres).";
    return e;
  }, [name, email, msg]);

  const hasErrors = Object.keys(errors).length > 0;

  // Oculta el toast de éxito tras 1.5 s
  useEffect(() => {
    if (status === "ok") {
      const id = setTimeout(() => setStatus(null), 1500);
      return () => clearTimeout(id);
    }
  }, [status]);

  // ----- submit -----
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (honeyRef.current?.value) {
      setStatus("ok");
      setName(""); setEmail(""); setMsg("");
      setTouched({});
      return;
    }

    if (hasErrors) {
      setTouched({ name: true, email: true, msg: true });
      return;
    }

    setStatus("sending");
    try {
      const fd = new FormData();
      fd.append("name", name);
      fd.append("email", email);
      fd.append("message", msg);
      fd.append("_subject", "Nuevo mensaje desde josepharroyo.cloud");
      fd.append("page", typeof window !== "undefined" ? window.location.href : "unknown");
      fd.append("form_name", "contacto");

      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 12000);

      const res = await fetch(FORMSPREE_URL, {
        method: "POST",
        body: fd,
        mode: "cors",
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });
      clearTimeout(t);

      if (!res.ok) throw new Error("bad_response");

      // Éxito
      setStatus("ok");
      setName(""); setEmail(""); setMsg("");
      setTouched({});
    } catch {
      setStatus("error");
      const mailto = `mailto:tu@correo.com?subject=${encodeURIComponent(
        "Contacto desde josepharroyo.cloud"
      )}&body=${encodeURIComponent(`Nombre: ${name}\nEmail: ${email}\n\nMensaje:\n${msg}`)}`;
      try { window.location.href = mailto; } catch {}
    }
  }

  // Helpers para mostrar errores solo si corresponde
  const showErr = (f: "name" | "email" | "msg") =>
    status !== "ok" && touched[f] && (errors as any)[f];
  const ariaInvalid = (f: "name" | "email" | "msg") =>
    !!(status !== "ok" && touched[f] && (errors as any)[f]);

  return (
    <section className="contact-wrap">
      <style>{css}</style>

      {/* Toast centrado */}
      {status === "ok" && (
        <div className="toast ok" role="status" aria-live="polite">
          <CheckIcon /> ¡Mensaje enviado! Gracias por escribirnos.
        </div>
      )}
      {status === "error" && (
        <div className="toast error" role="alert">
          <WarnIcon /> No pudimos enviar desde la web. Intentamos abrir tu cliente de correo.
        </div>
      )}

      <header className="heading">
        <h1>Contacto</h1>
        <p>Escríbenos para solicitar demo, colaboración o preguntas.</p>
      </header>

      <form className="card" onSubmit={handleSubmit} noValidate>
        {/* honeypot */}
        <input
          ref={honeyRef}
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          className="hp"
          aria-hidden="true"
        />

        <div className="row">
          <div className="field">
            <label htmlFor="name">Nombre</label>
            <input
              id="name"
              name="name"
              placeholder="Tu nombre"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setTouched((s) => ({ ...s, name: true }))}
              aria-invalid={ariaInvalid("name")}
              aria-describedby={showErr("name") ? "err-name" : undefined}
            />
            {showErr("name") && <span id="err-name" className="err">{errors.name}</span>}
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              placeholder="tucorreo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((s) => ({ ...s, email: true }))}
              aria-invalid={ariaInvalid("email")}
              aria-describedby={showErr("email") ? "err-email" : undefined}
              inputMode="email"
              autoComplete="email"
            />
            {showErr("email") && <span id="err-email" className="err">{errors.email}</span>}
          </div>
        </div>

        <div className="field">
          <label htmlFor="msg">Mensaje</label>
          <textarea
            id="msg"
            name="message"
            placeholder="Cuéntanos sobre tu proyecto, necesidades o ideas…"
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            onBlur={() => setTouched((s) => ({ ...s, msg: true }))}
            aria-invalid={ariaInvalid("msg")}
            aria-describedby={showErr("msg") ? "err-msg" : undefined}
            rows={7}
          />
          {showErr("msg") && <span id="err-msg" className="err">{errors.msg}</span>}
        </div>

        <div className="actions">
          <button type="submit" className="cta" disabled={status === "sending"}>
            {status === "sending" ? "Enviando…" : "Enviar mensaje"}
          </button>
          <span className="hint">Tiempo de respuesta habitual: 24–48 h.</span>
        </div>
      </form>
    </section>
  );
}

/* --------- ICONOS --------- */
function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden focusable="false">
      <path fill="currentColor" d="M9 16.2 4.8 12 3.4 13.4 9 19l12-12-1.4-1.4z" />
    </svg>
  );
}
function WarnIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden focusable="false">
      <path fill="currentColor" d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" />
    </svg>
  );
}

/* --------- CSS --------- */
const css = `
:root{
  --border: rgba(255,255,255,0.12);
  --muted:#9aa5b1;
  --text:#e8eef5;
  --ok:#79f2c0;
  --error:#ff8b8b;
  --btn-grad:linear-gradient(90deg,#5be3b1,#6db1ff,#8c7bff);
}

.contact-wrap{
  position:relative;
  min-height: auto;
  padding: 40px 24px 0px;
  color: var(--text);
}

/* Toast centrado */
.toast {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) scale(0.95);
  background: rgba(0, 0, 0, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(14px);
  color: var(--text);
  padding: 18px 22px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  max-width: 600px;
  width: calc(100% - 40px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.45);
  animation: toastIn 0.3s ease-out forwards, toastOut 1.5s ease-in forwards;
  z-index: 1000;
}
.toast.ok {
  color: var(--ok);
  background: linear-gradient(135deg, rgba(0, 255, 128, 0.1), rgba(0, 200, 255, 0.15));
}
.toast.error {
  color: var(--error);
  background: linear-gradient(135deg, rgba(255, 80, 80, 0.1), rgba(255, 100, 100, 0.15));
}
@keyframes toastIn {
  from { opacity: 0; transform: translate(-50%, -55%) scale(0.9); }
  to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
}
@keyframes toastOut {
  0%, 85% { opacity: 1; }
  100% { opacity: 0; transform: translate(-50%, -50%) scale(0.96); }
}

/* encabezado */
.heading{
  max-width: 1040px;
  margin: 0 auto 18px;
}
.heading h1{
  font-size: clamp(30px, 4vw, 48px);
  line-height: 1.05;
  margin: 0 0 6px;
}
.heading p{
  color: var(--muted);
  margin: 0;
}

/* tarjeta */
.card{
  max-width: 1040px;
  margin: 10px auto 0;
  padding: 0;
  background: transparent;
  border: none;
}

.row{
  display:grid;
  grid-template-columns: 1fr 1fr;
  gap:16px;
}
@media (max-width: 840px){
  .row{ grid-template-columns: 1fr; }
}

.field{ position:relative; display:flex; flex-direction:column; gap:8px; }
.field label{ font-size:13px; color:var(--muted); }

.field input,
.field textarea{
  width:100%;
  padding:16px;
  border-radius:20px;
  border:1px solid var(--border);
  outline:none;
  color:var(--text);
  background: rgba(0,0,0,0.22);
  backdrop-filter: blur(4px);
  transition: box-shadow .2s ease, border-color .2s ease, background .2s ease, transform .08s ease;
}
.field textarea{ resize: vertical; min-height: 160px; }

.field input:focus, .field textarea:focus{
  border-color: rgba(255,255,255,0.28);
  box-shadow: 0 0 0 2px rgba(255,255,255,0.08);
  background: rgba(0,0,0,0.3);
}
.field [aria-invalid="true"]{
  border-color: rgba(255,80,80,.55);
  box-shadow: 0 0 0 1px rgba(255,80,80,.25);
}
.err{
  color:var(--error);
  font-size:12px;
  margin-top:-2px;
}

.actions{
  display:flex; align-items:center; gap:14px;
  margin-top:16px;
}
.cta{
  appearance:none;
  border:0;
  color:#0b1020;
  font-weight:800;
  padding:14px 22px;
  border-radius:16px;
  background: var(--btn-grad);
  cursor:pointer;
  transition: transform .12s ease, box-shadow .2s ease, opacity .2s ease;
  box-shadow: 0 10px 28px rgba(77,112,255,.22);
}
.cta:hover{ transform: translateY(-1px) }
.cta:active{ transform: translateY(0) scale(.985) }
.cta:disabled{ opacity:.6; cursor:not-allowed }
.hint{ color:var(--muted); font-size:13px }

.hp{ position:absolute; left:-10000px; top:auto; width:1px; height:1px; overflow:hidden; }

/* ====== FIX AUTOFILL (Chrome/Safari/Edge) ====== */
.field input,
.field textarea{
  color-scheme: dark;
}

.field input:-webkit-autofill,
.field input:-webkit-autofill:hover,
.field input:-webkit-autofill:focus,
.field textarea:-webkit-autofill,
.field textarea:-webkit-autofill:focus {
  -webkit-text-fill-color: var(--text);
  caret-color: var(--text);
  border: 1px solid var(--border);
  box-shadow:
    0 0 0 1000px rgba(0,0,0,0.22) inset,
    0 0 0 1px rgba(255,255,255,0.00);
  transition: background-color 9999s ease-out 0s;
}

.field input:-webkit-autofill:focus,
.field textarea:-webkit-autofill:focus {
  box-shadow:
    0 0 0 1000px rgba(0,0,0,0.30) inset,
    0 0 0 1px rgba(255,255,255,0.00);
  border-color: rgba(255,255,255,0.28);
}

/* ====== FIX AUTOFILL (Firefox) ====== */
.field input:-moz-autofill,
.field textarea:-moz-autofill {
  -moz-text-fill-color: var(--text);
  caret-color: var(--text);
  box-shadow: 0 0 0 1000px rgba(0,0,0,0.22) inset !important;
  border: 1px solid var(--border) !important;
}
`;
