import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
export default function Sun() {
    return (_jsxs(_Fragment, { children: [_jsxs("div", { className: "sun-wrap", "aria-hidden": true, children: [_jsx("div", { className: "sun-core" }), _jsx("div", { className: "sun-corona" }), _jsx("div", { className: "sun-ring" })] }), _jsx("style", { children: `
        .sun-wrap {
          position: fixed;
          top: clamp(10px, 4vh, 48px);
          right: clamp(10px, 3vw, 48px);
          width: clamp(120px, 12vw, 220px);
          height: clamp(120px, 12vw, 220px);
          pointer-events: none;
          z-index: 5;
        }
        .sun-core, .sun-corona, .sun-ring {
          position: absolute;
          inset: 0;
          border-radius: 50%;
        }
        .sun-core {
          background: radial-gradient(circle at 40% 40%, #fff7a8 0%, #ffd34d 35%, #ff9f1a 60%, #ff7a00 100%);
          box-shadow:
            0 0 18px 6px rgba(255,205,90,0.75),
            0 0 80px 24px rgba(255,150,0,0.35);
          animation: sunPulse 3.8s ease-in-out infinite;
        }
        .sun-corona {
          filter: blur(16px);
          background: radial-gradient(circle, rgba(255,180,40,0.65) 0%, rgba(255,130,0,0.08) 60%, transparent 70%);
          transform: scale(1.2);
          animation: coronaWave 9s linear infinite;
        }
        .sun-ring {
          border: 2px solid rgba(255,220,120,0.35);
          box-shadow:
            0 0 18px 4px rgba(255,220,120,0.25),
            inset 0 0 24px rgba(255,180,50,0.3);
          background: conic-gradient(from 0deg, rgba(255,240,160,0.15), rgba(255,160,40,0.08), rgba(255,240,160,0.15));
          animation: ringSpin 24s linear infinite;
        }
        @keyframes sunPulse {
          0%, 100% {
            transform: scale(1.00);
            box-shadow: 0 0 18px 6px rgba(255,205,90,0.75),
                        0 0 80px 24px rgba(255,150,0,0.35);
          }
          50% {
            transform: scale(1.03);
            box-shadow: 0 0 26px 10px rgba(255,205,90,0.9),
                        0 0 110px 36px rgba(255,140,0,0.45);
          }
        }
        @keyframes coronaWave {
          0% { transform: scale(1.18) rotate(0deg); }
          100% { transform: scale(1.22) rotate(360deg); }
        }
        @keyframes ringSpin {
          0% { transform: scale(1.06) rotate(0deg); }
          100% { transform: scale(1.06) rotate(360deg); }
        }
      ` })] }));
}
