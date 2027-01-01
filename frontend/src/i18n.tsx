// src/i18n.tsx — todos los textos de la página en inglés, español y portugués
import { createContext, useContext } from "react";

export type Lang = "es" | "pt" | "en";
export const LANGS: Lang[] = ["es", "pt", "en"];
export const LANG_NAME: Record<Lang, string> = { es: "Español", pt: "Português", en: "English" };

type Panel = { visual: string; text: string; fact: string };
type Copy = {
  home: string; team: string; menu: string; openMenu: string; closeMenu: string; language: string;
  previous: string; next: string; mute: string; unmute: string; volume: string; remind: string; again: string; zoomIn: string; zoomOut: string; more: string; close: string; moment: string;
  teamLead: string; links: string; people: Record<string, { role: string; location: string; bio: string }>; story: Panel[];
};

// Clases de color de las palabras clave
const w = (k: string, s: string) => `<span class='highlight-${k}'>${s}</span>`;

const en: Copy = {
  home: "Home", team: "Team", menu: "Main menu", openMenu: "Open menu", closeMenu: "Close menu", language: "Language",
  previous: "Previous", next: "Next", mute: "Mute", unmute: "Turn sound on", volume: "Volume", remind: "Turn on the sound to hear the story", again: "Listen again", zoomIn: "Zoom in", zoomOut: "Zoom out", more: "Did you know?", close: "Close", moment: "Moment",
  teamLead: "Meet the people behind the project", links: "Links of",
  people: {
    f: { role: "Web Development", location: "São Paulo - Brazil", bio: "Direct-entry PhD student in Electrical & Computer Engineering (CRAAM/Mackenzie, Brazil). I specialize in the atmospheric electric field (PG), the Global Electric Circuit, and their coupling with space weather. I integrate ground-based PG measurements with satellite datasets (ISCCP, LIS/OTD, GLM) and neural-network models, with applications to dust-storm early warning and air quality." },
    a: { role: "Web Development", location: "Ica, Perú", bio: "Master's scholarship student in Electrical and Computer Engineering (CRAAM/Mackenzie, Brazil). I work in data analysis and machine learning: I automate processes, build data pipelines and create interactive dashboards. I work with Python, SQL, Power BI, scikit-learn, BigQuery and cloud services such as AWS, Google Cloud and Azure." },
  },
  story: [
    { visual: "The sun, big and bright. A huge wave of energy, Cori, breaks away from it.",
      text: `From the Sun, <b>Cori</b>, a giant ${w("sun", "Coronal Mass Ejection")}, was born. This is how ${w("orange", "Space Weather")} begins: a ${w("energy", "journey of energy")} traveling through space!`,
      fact: "A coronal mass ejection is a giant cloud of hot gas and magnetism that bursts out of the Sun." },
    { visual: "Cori travels through the dark space. She looks curious and heads towards Earth, which shines in the distance.",
      text: `Cori did not travel on purpose; the Sun propelled her on a ${w("orange", "great journey")}. Her destination: the planet ${w("earth", "Earth")}!`,
      fact: "Space weather is how space changes between the Sun and Earth. A cloud like Cori can cross that distance in only a few days." },
    { visual: "Cori passes near the International Space Station. Inside, an astronaut makes sure the equipment is protected.",
      text: `<b>'Be careful!'</b> Cori thought. Her ${w("danger", "energy")} was so strong that ${w("danger", "astronauts")} had to protect themselves from her ${w("danger", "radiation")}.`,
      fact: "During strong solar storms, astronauts can move to the parts of the station that protect them best." },
    { visual: "A plane flies over the clouds. The GPS screen in the cockpit shows a small interference. The pilot watches carefully.",
      text: `Cori's energy also affected communications, causing pilots' ${w("gps", "GPS")} to fail for a moment.`,
      fact: "GPS and radio signals cross the upper layers of the air. A solar storm shakes those layers, and the signals bend or get lost." },
    { visual: "On a farm, a tractor follows its GPS to plant straight rows. Suddenly the signal wobbles and the rows begin to curve. The farmer scratches his head.",
      text: `Down on the ground, the ${w("earth", "farmer's")} tractor lost its way too. Without a clear ${w("gps", "signal")}, he had to wait for the ${w("orange", "storm")} to pass before planting again.`,
      fact: "It really happened: in May 2024, a solar storm sent GPS-guided tractors off course in the United States, right at planting time." },
    { visual: "Cori's energy collides with the Earth's magnetic field, creating beautiful auroras in the sky. Below, in a control room, an electric grid operator works on his computer to keep the city lights on.",
      text: `Her arrival created an incredible light show, the ${w("aurora", "aurora")}. But it also alerted the ${w("power", "electric grid operators")} to protect our ${w("power", "power")}.`,
      fact: "In March 1989, a solar storm left six million people in Quebec, Canada, without electricity for nine hours." },
    { visual: "Cori moves away from Earth, which now glows with auroras. Cori looks back, thoughtfully.",
      text: `Cori understood her impact: she could create ${w("aurora", "beauty")} and ${w("danger", "challenges")}. And the humans on ${w("earth", "Earth")} were very smart to prepare for Space Weather!`,
      fact: "NASA and NOAA spacecraft watch the Sun day and night, so that people on Earth can be warned in time." },
  ],
};

const es: Copy = {
  home: "Inicio", team: "Equipo", menu: "Menú principal", openMenu: "Abrir menú", closeMenu: "Cerrar menú", language: "Idioma",
  previous: "Anterior", next: "Siguiente", mute: "Silenciar", unmute: "Activar sonido", volume: "Volumen", remind: "Activa el volumen para escuchar la narración", again: "Volver a escuchar", zoomIn: "Acercar", zoomOut: "Alejar", more: "¿Sabías que…?", close: "Cerrar", moment: "Momento",
  teamLead: "Conoce a las personas detrás del proyecto", links: "Enlaces de",
  people: {
    f: { role: "Desarrollo web", location: "São Paulo - Brasil", bio: "Estudiante de doctorado directo en Ingeniería Eléctrica y Computación (CRAAM/Mackenzie, Brasil). Me especializo en el campo eléctrico atmosférico (PG), el Circuito Eléctrico Global y su relación con el clima espacial. Integro mediciones de PG en tierra con datos de satélite (ISCCP, LIS/OTD, GLM) y modelos de redes neuronales, con aplicaciones en la alerta temprana de tormentas de polvo y la calidad del aire." },
    a: { role: "Desarrollo web", location: "Ica, Perú", bio: "Estudiante becado de la maestría en Ingeniería Eléctrica y Computación (CRAAM/Mackenzie, Brasil). Me dedico al análisis de datos y al aprendizaje automático: automatizo procesos, construyo flujos de datos y creo paneles interactivos. Trabajo con Python, SQL, Power BI, scikit-learn, BigQuery y servicios en la nube como AWS, Google Cloud y Azure." },
  },
  story: [
    { visual: "El Sol, grande y brillante. Una enorme ola de energía, Cori, se desprende de él.",
      text: `Del Sol nació <b>Cori</b>, una gigantesca ${w("sun", "eyección de masa coronal")}. Así empieza el ${w("orange", "clima espacial")}: ¡un ${w("energy", "viaje de energía")} a través del espacio!`,
      fact: "Una eyección de masa coronal es una nube gigante de gas caliente y magnetismo que sale disparada del Sol." },
    { visual: "Cori viaja por el espacio oscuro. Mira con curiosidad y avanza hacia la Tierra, que brilla a lo lejos.",
      text: `Cori no viajaba a propósito: el Sol la lanzó a un ${w("orange", "gran viaje")}. Su destino: ¡el planeta ${w("earth", "Tierra")}!`,
      fact: "El clima espacial es cómo cambia el espacio entre el Sol y la Tierra. Una nube como Cori puede cruzar esa distancia en solo unos días." },
    { visual: "Cori pasa cerca de la Estación Espacial Internacional. Dentro, un astronauta se asegura de que el equipo esté protegido.",
      text: `<b>«¡Cuidado!»</b>, pensó Cori. Su ${w("danger", "energía")} era tan fuerte que los ${w("danger", "astronautas")} tuvieron que protegerse de su ${w("danger", "radiación")}.`,
      fact: "Durante las tormentas solares fuertes, los astronautas pueden ir a las partes de la estación que mejor los protegen." },
    { visual: "Un avión vuela sobre las nubes. La pantalla del GPS en la cabina muestra una pequeña interferencia. El piloto observa con atención.",
      text: `La energía de Cori también afectó las comunicaciones e hizo que el ${w("gps", "GPS")} de los pilotos fallara por un momento.`,
      fact: "Las señales de GPS y de radio cruzan las capas altas del aire. Una tormenta solar agita esas capas, y las señales se desvían o se pierden." },
    { visual: "En una granja, un tractor sigue su GPS para sembrar surcos rectos. De pronto la señal tiembla y los surcos empiezan a torcerse. El agricultor se rasca la cabeza.",
      text: `Abajo, en el campo, el tractor del ${w("earth", "agricultor")} también perdió el rumbo. Sin una ${w("gps", "señal")} clara, tuvo que esperar a que pasara la ${w("orange", "tormenta")} para volver a sembrar.`,
      fact: "Pasó de verdad: en mayo de 2024, una tormenta solar desvió tractores guiados por GPS en Estados Unidos, justo en plena siembra." },
    { visual: "La energía de Cori choca con el campo magnético de la Tierra y crea hermosas auroras en el cielo. Abajo, en una sala de control, un operador de la red eléctrica trabaja en su computadora para mantener encendidas las luces de la ciudad.",
      text: `Su llegada creó un increíble espectáculo de luces: la ${w("aurora", "aurora")}. Pero también alertó a los ${w("power", "operadores de la red eléctrica")} para proteger nuestra ${w("power", "energía")}.`,
      fact: "En marzo de 1989, una tormenta solar dejó sin electricidad durante nueve horas a seis millones de personas en Quebec, Canadá." },
    { visual: "Cori se aleja de la Tierra, que ahora resplandece con auroras. Cori mira hacia atrás, pensativa.",
      text: `Cori entendió su impacto: podía crear ${w("aurora", "belleza")} y también ${w("danger", "desafíos")}. ¡Y los humanos de la ${w("earth", "Tierra")} fueron muy listos al prepararse para el clima espacial!`,
      fact: "Las naves de la NASA y la NOAA vigilan el Sol día y noche para poder avisar a tiempo a la gente de la Tierra." },
  ],
};

const pt: Copy = {
  home: "Início", team: "Equipe", menu: "Menu principal", openMenu: "Abrir menu", closeMenu: "Fechar menu", language: "Idioma",
  previous: "Anterior", next: "Próximo", mute: "Silenciar", unmute: "Ativar som", volume: "Volume", remind: "Ative o volume para ouvir a narração", again: "Ouvir de novo", zoomIn: "Aproximar", zoomOut: "Afastar", more: "Você sabia?", close: "Fechar", moment: "Momento",
  teamLead: "Conheça as pessoas por trás do projeto", links: "Links de",
  people: {
    f: { role: "Desenvolvimento web", location: "São Paulo - Brasil", bio: "Estudante de doutorado direto em Engenharia Elétrica e Computação (CRAAM/Mackenzie, Brasil). Sou especializado no campo elétrico atmosférico (PG), no Circuito Elétrico Global e na sua relação com o clima espacial. Integro medições de PG em solo com dados de satélite (ISCCP, LIS/OTD, GLM) e modelos de redes neurais, com aplicações no alerta antecipado de tempestades de poeira e na qualidade do ar." },
    a: { role: "Desenvolvimento web", location: "Ica, Peru", bio: "Estudante bolsista do mestrado em Engenharia Elétrica e Computação (CRAAM/Mackenzie, Brasil). Trabalho com análise de dados e aprendizado de máquina: automatizo processos, construo fluxos de dados e crio painéis interativos. Uso Python, SQL, Power BI, scikit-learn, BigQuery e serviços em nuvem como AWS, Google Cloud e Azure." },
  },
  story: [
    { visual: "O Sol, grande e brilhante. Uma enorme onda de energia, Cori, se desprende dele.",
      text: `Do Sol nasceu <b>Cori</b>, uma gigantesca ${w("sun", "ejeção de massa coronal")}. É assim que começa o ${w("orange", "clima espacial")}: uma ${w("energy", "viagem de energia")} pelo espaço!`,
      fact: "Uma ejeção de massa coronal é uma nuvem gigante de gás quente e magnetismo que o Sol lança no espaço." },
    { visual: "Cori viaja pelo espaço escuro. Ela olha com curiosidade e segue em direção à Terra, que brilha ao longe.",
      text: `Cori não viajava de propósito: o Sol a lançou em uma ${w("orange", "grande viagem")}. Seu destino: o planeta ${w("earth", "Terra")}!`,
      fact: "Clima espacial é como o espaço muda entre o Sol e a Terra. Uma nuvem como Cori pode cruzar essa distância em apenas alguns dias." },
    { visual: "Cori passa perto da Estação Espacial Internacional. Lá dentro, um astronauta garante que o equipamento esteja protegido.",
      text: `<b>“Cuidado!”</b>, pensou Cori. Sua ${w("danger", "energia")} era tão forte que os ${w("danger", "astronautas")} tiveram que se proteger da sua ${w("danger", "radiação")}.`,
      fact: "Durante tempestades solares fortes, os astronautas podem ir para as partes da estação que mais os protegem." },
    { visual: "Um avião voa sobre as nuvens. A tela do GPS na cabine mostra uma pequena interferência. O piloto observa com atenção.",
      text: `A energia de Cori também afetou as comunicações e fez o ${w("gps", "GPS")} dos pilotos falhar por um momento.`,
      fact: "Os sinais de GPS e de rádio atravessam as camadas altas do ar. Uma tempestade solar agita essas camadas, e os sinais se desviam ou se perdem." },
    { visual: "Em uma fazenda, um trator segue o GPS para plantar fileiras retas. De repente o sinal treme e as fileiras começam a entortar. O agricultor coça a cabeça.",
      text: `Lá embaixo, no campo, o trator do ${w("earth", "agricultor")} também perdeu o rumo. Sem um ${w("gps", "sinal")} claro, ele teve que esperar a ${w("orange", "tempestade")} passar para voltar a plantar.`,
      fact: "Aconteceu de verdade: em maio de 2024, uma tempestade solar desviou tratores guiados por GPS nos Estados Unidos, bem na época do plantio." },
    { visual: "A energia de Cori se choca com o campo magnético da Terra e cria lindas auroras no céu. Lá embaixo, em uma sala de controle, um operador da rede elétrica trabalha no computador para manter as luzes da cidade acesas.",
      text: `Sua chegada criou um incrível espetáculo de luzes: a ${w("aurora", "aurora")}. Mas também alertou os ${w("power", "operadores da rede elétrica")} para proteger a nossa ${w("power", "energia")}.`,
      fact: "Em março de 1989, uma tempestade solar deixou seis milhões de pessoas em Quebec, no Canadá, sem eletricidade por nove horas." },
    { visual: "Cori se afasta da Terra, que agora brilha com auroras. Cori olha para trás, pensativa.",
      text: `Cori entendeu seu impacto: ela podia criar ${w("aurora", "beleza")} e também ${w("danger", "desafios")}. E os humanos da ${w("earth", "Terra")} foram muito espertos ao se preparar para o clima espacial!`,
      fact: "As naves da NASA e da NOAA vigiam o Sol dia e noite para que as pessoas na Terra possam ser avisadas a tempo." },
  ],
};

export const COPY: Record<Lang, Copy> = { en, es, pt };

/** Idioma guardado, si no el del navegador, si no inglés */
export function firstLang(): Lang {
  let saved: string | null = null;
  try { saved = localStorage.getItem("lang"); } catch { /* sin almacenamiento */ }
  for (const l of [saved, ...(navigator.languages ?? [navigator.language])]) { const k = (l ?? "").slice(0, 2).toLowerCase(); if ((LANGS as string[]).includes(k)) return k as Lang; }
  return "en";
}

type Ctx = { lang: Lang; setLang: (l: Lang) => void; voice: boolean; setVoice: (v: boolean) => void; volume: number; setVolume: (v: number) => void };
export const AppCtx = createContext<Ctx>({ lang: "en", setLang: () => {}, voice: false, setVoice: () => {}, volume: 1, setVolume: () => {} });
export const useApp = () => { const c = useContext(AppCtx); return { ...c, t: COPY[c.lang] }; };
