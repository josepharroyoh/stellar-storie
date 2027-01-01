// src/voice.ts — narración. Usa el audio de src/voz/<idioma>/<momento>.mp3 si existe; si no, la voz del navegador
import type { Lang } from "./i18n";
import TIMES from "./voz/tiempos.json"; // por idioma y momento: [letra donde empieza la palabra, segundo en que suena]

const FILES = import.meta.glob("./voz/*/*.mp3", { query: "?url", import: "default", eager: true }) as Record<string, string>;
const LOCALE: Record<Lang, string[]> = { es: ["es-PE", "es-MX", "es-US", "es-419", "es-CO", "es-AR", "es-ES", "es"], pt: ["pt-BR", "pt-PT", "pt"], en: ["en-US", "en-GB", "en"] };
let ticket = 0, volume = 1, blocked = false, holding = false, start: (() => void) | null = null, woke = -1e4, waiting = false;

// Un solo reproductor para todo el cuento: así el permiso del primer toque vale para todos los momentos, también en iPhone
const player = typeof Audio === "undefined" ? null : new Audio();
/** En iPhone y iPad el volumen solo se cambia con los botones del equipo */
export const canVolume = (() => { if (!player) return false; player.volume = 0.5; const ok = player.volume === 0.5; player.volume = 1; return ok; })();
export function setLevel(v: number) { volume = v; if (player) player.volume = v; }

// El navegador no deja sonar nada hasta que la persona toca la página. Mientras tanto se espera, y el primer toque o tecla lo pone en marcha
const wake = () => { if (!waiting || holding) return; woke = performance.now(); player?.play().catch(() => {}); };
function block(on: boolean) {
  if (on === blocked) return; blocked = on; const f = on ? addEventListener : removeEventListener; f("pointerup", wake, true); f("keydown", wake, true);
  dispatchEvent(new CustomEvent("sound-blocked", { detail: on }));
}
/** El toque que acaba de despertar el sonido no debe también silenciarlo */
export const justWoke = () => blocked || performance.now() - woke < 600;

const synth = () => (typeof speechSynthesis === "undefined" ? null : speechSynthesis);
export const canSpeak = () => Object.keys(FILES).length > 0 || !!synth();

function pickVoice(lang: Lang) {
  const all = synth()?.getVoices() ?? [], rank = (v: SpeechSynthesisVoice) => {
    const l = v.lang.replace("_", "-"), i = LOCALE[lang].findIndex((x) => l === x || (x.length === 2 && l.startsWith(x)));
    return i < 0 ? -1 : (/natural|neural|online|premium|enhanced/i.test(v.name) ? 40 : /google/i.test(v.name) ? 20 : 0) + 10 - i;
  };
  return all.map((v) => [rank(v), v] as const).filter(([r]) => r >= 0).sort((a, b) => b[0] - a[0])[0]?.[1];
}

export function hush() { ticket++; waiting = false; start = null; player?.pause(); synth()?.cancel(); }
/** Deja la narración en espera mientras se lee otra cosa, y la sigue donde iba */
export function hold(on: boolean) { holding = on; if (on) { player?.pause(); synth()?.pause(); } else { start?.(); synth()?.resume(); } }

/** Lee un texto y avisa por qué letra va, para resaltar la palabra */
export function say(lang: Lang, moment: number, text: string, onChar: (i: number) => void, onEnd: () => void) {
  hush(); const mine = ticket, end = () => { if (mine === ticket) { start = null; onEnd(); } }, file = FILES[`./voz/${lang}/${moment}.mp3`];
  if (file && player) {
    const a = player, marks = TIMES[lang][moment - 1] ?? [];
    const follow = () => { if (mine !== ticket || a.ended || a.paused) return; let at = -1; for (const [c, t] of marks) if (t <= a.currentTime + 0.05) at = c; if (at >= 0) onChar(at); requestAnimationFrame(follow); }; a.onplaying = () => { waiting = false; block(false); follow(); };
    a.onended = end; a.onerror = end; a.src = file; a.volume = volume;
    start = () => void a.play().catch((e) => { if (mine !== ticket) return; if (e.name === "NotAllowedError") { waiting = true; block(true); } else if (e.name !== "AbortError") end(); });
    if (!holding) start(); return;
  }
  const s = synth(); if (!s) return end();
  const go = () => {
    if (mine !== ticket) return; const u = new SpeechSynthesisUtterance(text), v = pickVoice(lang); if (v) u.voice = v; u.lang = v?.lang ?? LOCALE[lang][0]; u.rate = 0.92; u.pitch = 1.08; u.volume = volume;
    u.onboundary = (e) => { if (mine === ticket && e.name !== "sentence") onChar(e.charIndex); }; u.onend = end; u.onerror = end; s.speak(u);
  };
  // Chrome entrega la lista de voces un poco después de cargar
  if (s.getVoices().length) go(); else { let done = false; const once = () => { if (!done) { done = true; go(); } }; s.addEventListener("voiceschanged", once, { once: true }); setTimeout(once, 600); }
}
