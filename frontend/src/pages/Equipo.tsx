import React, { useEffect, useState } from "react";

type Member = {
  id: string;
  name: string;
  role: string;
  img: string;
  location?: string;
  bio?: string;
  links?: { github?: string; linkedin?: string; web?: string };
};

const team: Member[] = [
  {
    id: "f",
    name: "Rubén Mauricio",
    role: "Web Development",
    img: "/ruben_romero.jpg",
    location: "São Paulo - Brazil",
    bio: "Direct-entry PhD student in Electrical & Computer Engineering (CRAAM/Mackenzie, Brazil). I specialize in the atmospheric electric field (PG), the Global Electric Circuit, and their coupling with space weather. I integrate ground-based PG measurements with satellite datasets (ISCCP, LIS/OTD, GLM) and neural-network models, with applications to dust-storm early warning and air quality.",
    links: {
      github: "https://github.com/rudimirz",
      linkedin: "https://www.linkedin.com/in/rudimirz/",
      web: "https://rudimirz.com/",
    },
  },
  {
    id: "a",
    name: "Joseph Arroyo",
    role: "Web Development",
    img: "/joseph_arroyo.jpg",
    location: "Ica, Perú",
    bio: "With a Bachelor's degree in Physical Sciences, my training exposed me to the challenge of managing large-scale databases at CIEASEST, which gave me a solid foundation in analysis and automation. To overcome the limitations of local infrastructure, I now specialize in AWS to design and deploy robust data pipelines in the cloud",
    links: {
      github: "https://github.com/josepharroyoh",
      linkedin: "https://www.linkedin.com/in/josepharroyohernandez/",
      web: "https://josepharroyo.cloud",
    },
  },
];

// ICONOS
const IconGithub = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
    <path
      fill="currentColor"
      d="M12 .5C5.73.5.75 5.48.75 11.76c0 4.9 3.17 9.06 7.57 10.53.55.1.75-.24.75-.53 0-.26-.01-1.12-.01-2.03-3.08.67-3.73-1.45-3.73-1.45-.5-1.28-1.22-1.62-1.22-1.62-.99-.68.08-.67.08-.67 1.09.08 1.67 1.12 1.67 1.12.97 1.66 2.55 1.18 3.17.9.1-.7.38-1.18.7-1.45-2.46-.28-5.05-1.23-5.05-5.49 0-1.21.43-2.19 1.12-2.96-.11-.28-.49-1.4.11-2.9 0 0 .91-.29 2.98 1.13.86-.25 1.79-.36 2.71-.37.92.01 1.85.12 2.71.37 2.07-1.42 2.98-1.13 2.98-1.13.6 1.5.22 2.62.11 2.9.7.77 1.12 1.75 1.12 2.96 0 4.27-2.59 5.21-5.06 5.49.39.34.74 1.01.74 2.04 0 1.47-.01 2.66-.01 3.02 0 .29.2.63.76.52 4.39-1.47 7.56-5.64 7.56-10.53C23.25 5.48 18.27.5 12 .5z"
    />
  </svg>
);
const IconLinkedIn = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
    <path
      fill="currentColor"
      d="M4.98 3.5C3.88 3.5 3 4.38 3 5.48s.88 1.98 1.98 1.98S6.96 6.57 6.96 5.48 6.07 3.5 4.98 3.5zM3.5 8.98h3v11.02h-3V8.98zM10.5 8.98h2.87v1.52h.04c.4-.76 1.38-1.56 2.84-1.56 3.04 0 3.6 2 3.6 4.6v6.46h-3v-5.73c0-1.37-.03-3.13-1.9-3.13-1.9 0-2.19 1.48-2.19 3.02v5.84h-3V8.98z"
    />
  </svg>
);
const IconWeb = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
    <path
      fill="currentColor"
      d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2zm6.9 9H18a15.6 15.6 0 0 0-1.1-4.1A8.02 8.02 0 0 1 18.9 11zM12 4.1c.9 1.6 1.6 3.6 1.9 6h-3.8c.3-2.4 1-4.4 1.9-6zM4.1 13H6a15.6 15.6 0 0 0 1.1 4.1A8.02 8.02 0 0 1 4.1 13zM8.1 7.1A15.6 15.6 0 0 0 6 11h-1.9A8.02 8.02 0 0 1 8.1 7.1zM12 19.9c-.9-1.6-1.6-3.6-1.9-6h3.8c-.3 2.4-1 4.4-1.9 6zM15.9 18.9A15.6 15.6 0 0 0 18 13h1.9a8.02 8.02 0 0 1-4 5.9z"
    />
  </svg>
);

const SocialButton: React.FC<{ url?: string; label: string; icon?: React.ReactNode }> = ({
  url,
  label,
  icon,
}) => {
  if (!url) return null;
  return (
    <a className="social-btn" href={url} target="_blank" rel="noopener noreferrer" aria-label={label}>
      <span className="icon">{icon}</span>
      <span className="lbl">{label}</span>
    </a>
  );
};

const resolveImg = (p: string) => (p.startsWith("/") ? p : `/${p.replace(/^public\//, "")}`);

export default function Equipo() {
  const [selected, setSelected] = useState<Member | undefined>(undefined);

  useEffect(() => {
    const cards = Array.from(document.querySelectorAll(".team-card"));
    if (!("IntersectionObserver" in window)) {
      cards.forEach((c) => c.classList.add("visible"));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            (e.target as HTMLElement).classList.add("visible");
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    cards.forEach((c) => {
      c.classList.add("reveal");
      obs.observe(c);
    });
    return () => obs.disconnect();
  }, []);

  return (
    <main
      style={{
        minHeight: "auto",
        display: "block",
        overflow: "auto",
      }}
    >
      <div
        className="container"
        style={{
          paddingTop: 18,
          marginBottom: 0,
          paddingBottom: 24,
        }}
      >
        <h2 style={{ marginBottom: 6 }}>Equipo</h2>
        <p style={{ color: "var(--muted)", marginTop: 0 }}>Conoce a las personas detrás del proyecto</p>

        <div className="team-grid" style={{ marginTop: 20 }}>
          {team.map((m) => (
            <article
              key={m.id}
              className="team-card"
              role="button"
              aria-label={`Ver detalle de ${m.name}`}
              tabIndex={0}
              onClick={() => setSelected(m)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setSelected(m);
              }}
            >
              <div className="card-media">
                <img className="avatar big" src={resolveImg(m.img)} alt={m.name} loading="lazy" />
              </div>

              <div className="card-body">
                <div className="card-head">
                  <div style={{ fontWeight: 800, fontSize: 18 }}>{m.name}</div>
                  <div style={{ color: "var(--muted)", marginTop: 6 }}>{m.role}</div>
                </div>

                <div className="card-bio" aria-hidden="true">
                  <div style={{ color: "var(--muted)" }}>{m.location}</div>
                  <p style={{ color: "var(--muted)", marginTop: 8, marginBottom: 0, fontSize: 14 }}>
                    {m.bio && m.bio.length > 140 ? `${m.bio.slice(0, 140)}...` : m.bio}
                  </p>
                </div>

                <div className="card-actions" aria-label={`Enlaces de ${m.name}`}>
                  <SocialButton url={m.links?.github} label="GitHub" icon={<IconGithub />} />
                  <SocialButton url={m.links?.linkedin} label="LinkedIn" icon={<IconLinkedIn />} />
                  <SocialButton url={m.links?.web} label="Web" icon={<IconWeb />} />
                </div>
              </div>
            </article>
          ))}
        </div>

        {selected && (
          <div
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`${selected.name} detalle`}
            onClick={() => setSelected(undefined)}
          >
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setSelected(undefined)} aria-label="Cerrar">
                ×
              </button>
              <div className="modal-header">
                <img src={resolveImg(selected.img)} alt={selected.name} className="avatar modal-avatar" />
                <div style={{ marginLeft: 14 }}>
                  <div style={{ fontWeight: 900, fontSize: 22 }}>{selected.name}</div>
                  <div style={{ color: "var(--muted)", marginTop: 6 }}>{selected.role}</div>
                  {selected.location && <div style={{ color: "var(--muted)", marginTop: 6 }}>{selected.location}</div>}
                </div>
              </div>
              <div className="modal-body">
                <p style={{ color: "var(--muted)" }}>{selected.bio}</p>
                <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
                  <SocialButton url={selected.links?.github} label="GitHub" icon={<IconGithub />} />
                  <SocialButton url={selected.links?.linkedin} label="LinkedIn" icon={<IconLinkedIn />} />
                  <SocialButton url={selected.links?.web} label="Web" icon={<IconWeb />} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}