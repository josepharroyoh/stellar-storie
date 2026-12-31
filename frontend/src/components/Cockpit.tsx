// src/components/Cockpit.tsx — ojo de buey que asoma a la cabina: el piloto y su GPS con interferencia
export default function Cockpit() {
  return (
    <svg className="cockpit" viewBox="0 0 320 320" aria-hidden="true">
      <defs><clipPath id="cp"><circle cx="160" cy="160" r="142" /></clipPath><clipPath id="gs"><rect x="150" y="132" width="146" height="104" rx="12" /></clipPath></defs>
      <circle cx="160" cy="160" r="157" fill="#ffc857" /><circle cx="160" cy="160" r="146" fill="#a86b1f" />
      <g clipPath="url(#cp)">
        <path fill="#6fbdf5" d="M0 0h320v320H0z" /><path d="M0 104q40-34 78-10 34-40 84-10 40-30 74-4 44-22 84 8v90H0z" fill="#eaf6ff" />
        <path d="M0 0h320v58Q160 22 0 58zM150 30h14l10 110h-14z" fill="#33407f" /><path d="M0 208q160-54 320-18v130H0z" fill="#27305e" /><path d="M0 208q160-54 320-18v10Q160 164 0 218z" fill="#4a57b4" />
        <rect x="140" y="122" width="166" height="124" rx="20" fill="#161c40" /><rect x="145" y="127" width="156" height="114" rx="16" fill="#4a57b4" />
        <g clipPath="url(#gs)"><path fill="#0c3a5e" d="M150 132h146v104H150z" /><path d="M150 200c30-22 50 6 76-10s46-34 70-26v72H150z" fill="#1f8a72" /><path d="M150 158h146M150 184h146M150 210h146M186 132v104M222 132v104M258 132v104" stroke="#3b8fb0" opacity=".55" />
          <path d="M160 226c30-8 42-32 66-38s40-10 62-40" fill="none" stroke="#7ff3ff" strokeWidth="5" strokeDasharray="2 10" strokeLinecap="round" />
          <g className="gps-plane"><circle cx="226" cy="188" r="17" fill="#7ff3ff" opacity=".3" /><path d="M226 172l12 28-12-7-12 7z" fill="#fff" /></g>
          <g className="gps-noise"><path d="M150 150h146v9H150zM150 196h146v6H150z" fill="#7ff3ff" opacity=".8" /><path d="M150 172h146v13H150z" fill="#ff5c7a" opacity=".7" /><path d="M150 216h146v7H150z" fill="#fff" opacity=".6" /></g></g>
        <circle className="gps-alert" cx="296" cy="132" r="9" fill="#ff5c5c" />
        <g className="pilot"><path d="M-6 330c0-66 26-92 70-92s72 30 74 92z" fill="#f7f9ff" /><path d="M58 240l12 22 14-20-4 78H60z" fill="#27305e" /><path d="M18 268h26v9H18z" fill="#ffc857" />
          <circle cx="70" cy="186" r="47" fill="#c98a62" /><path d="M116 184q12 6 0 13z" fill="#b87850" /><path d="M22 176c-4-46 26-60 52-60s46 16 46 42l-6 6q-50-12-92 12z" fill="#27305e" /><path d="M98 154q30-2 40 12-22 5-42 2z" fill="#161c40" /><path d="M24 164q44-18 92-6l2-9q-48-14-94 6z" fill="#ffc857" />
          <circle cx="97" cy="185" r="5" fill="#2a1a2e" /><path d="M88 171q8-6 17-2" stroke="#2a1a2e" strokeWidth="4.5" fill="none" strokeLinecap="round" /><circle cx="103" cy="210" r="5" fill="#7a2f33" /><circle cx="86" cy="203" r="8" fill="#f08a72" opacity=".5" />
          <circle cx="42" cy="190" r="18" fill="#ff6b57" /><circle cx="42" cy="190" r="9" fill="#7a2338" /><path d="M46 206q16 28 44 18" stroke="#27305e" strokeWidth="5" fill="none" strokeLinecap="round" /></g>
      </g>
      <circle cx="160" cy="160" r="142" fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth="5" />
      {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={160 + Math.cos(i * 0.628) * 151.5} cy={160 + Math.sin(i * 0.628) * 151.5} r="3.6" fill="#7a4a12" />)}
    </svg>
  );
}
