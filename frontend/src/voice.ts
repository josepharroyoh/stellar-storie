// src/voice.ts — narración. Usa el audio de src/voz/<idioma>/<momento>.mp3 si existe; si no, la voz del navegador
import type { Lang } from "./i18n";
import TIMES from "./voz/tiempos.json"; // por idioma y momento: [letra donde empieza la palabra, segundo en que suena]

const FILES = import.meta.glob("./voz/*/*.mp3", { query: "?url", import: "default", eager: true }) as Record<string, string>;
const LOCALE: Record<Lang, string[]> = { es: ["es-PE", "es-MX", "es-US", "es-419", "es-CO", "es-AR", "es-ES", "es"], pt: ["pt-BR", "pt-PT", "pt"], en: ["en-US", "en-GB", "en"] };
let audio: HTMLAudioElement | null = null, ticket = 0;

const synth = () => (typeof speechSynthesis === "undefined" ? null : speechSynthesis);
export const canSpeak = () => Object.keys(FILES).length > 0 || !!synth();

function pickVoice(lang: Lang) {
  const all = synth()?.getVoices() ?? [], rank = (v: SpeechSynthesisVoice) => {
    const l = v.lang.replace("_", "-"), i = LOCALE[lang].findIndex((x) => l === x || (x.length === 2 && l.startsWith(x)));
    return i < 0 ? -1 : (/natural|neural|online|premium|enhanced/i.test(v.name) ? 40 : /google/i.test(v.name) ? 20 : 0) + 10 - i;
  };
  return all.map((v) => [rank(v), v] as const).filter(([r]) => r >= 0).sort((a, b) => b[0] - a[0])[0]?.[1];
}

export function hush() { ticket++; audio?.pause(); audio = null; synth()?.cancel(); }

/** Lee un texto y avisa por qué letra va, para resaltar la palabra */
export function say(lang: Lang, moment: number, text: string, onChar: (i: number) => void, onEnd: () => void) {
  hush(); const mine = ticket, end = () => { if (mine === ticket) onEnd(); }, file = FILES[`./voz/${lang}/${moment}.mp3`];
  if (file) {
    const a = (audio = new Audio(file)), marks = TIMES[lang][moment - 1] ?? [];
    const follow = () => { if (mine !== ticket || a.ended) return; let at = -1; for (const [c, t] of marks) if (t <= a.currentTime + 0.05) at = c; if (at >= 0) onChar(at); requestAnimationFrame(follow); }; a.onplaying = follow;
    a.onended = end; a.onerror = end; a.play().catch(end); return;
  }
  const s = synth(); if (!s) return end();
  const go = () => {
    if (mine !== ticket) return; const u = new SpeechSynthesisUtterance(text), v = pickVoice(lang); if (v) u.voice = v; u.lang = v?.lang ?? LOCALE[lang][0]; u.rate = 0.92; u.pitch = 1.08;
    u.onboundary = (e) => { if (mine === ticket && e.name !== "sentence") onChar(e.charIndex); }; u.onend = end; u.onerror = end; s.speak(u);
  };
  // Chrome entrega la lista de voces un poco después de cargar
  if (s.getVoices().length) go(); else { let done = false; const once = () => { if (!done) { done = true; go(); } }; s.addEventListener("voiceschanged", once, { once: true }); setTimeout(once, 600); }
}
