// Original vector artwork: stays sharp at any size.
import React from "react";

const Glow = () => <defs>
  <linearGradient id="cloudFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fd0ff"/><stop offset="1" stopColor="#3a55e8"/></linearGradient>
  <linearGradient id="softCloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff"/><stop offset="1" stopColor="#c9bdfd"/></linearGradient>
  <linearGradient id="slab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8d6bff"/><stop offset="1" stopColor="#3b2fa8"/></linearGradient>
</defs>;
const CLOUD = "M50 120C22 120 0 102 0 78c0-22 17-39 40-41C48 15 70 0 97 0c31 0 56 21 61 50 24 1 42 16 42 35 0 20-18 35-43 35Z";
const Spark = ({ x, y, s = 1 }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M0-12 3-3 12 0 3 3 0 12-3 3-12 0-3-3Z" fill="#b6a2ff"/>;

export function HeroArt({ logos }) {
  return <svg viewBox="0 0 560 430" role="img" aria-label="A cloud connected to AWS, Azure and Google Cloud"><Glow/>
    <ellipse cx="280" cy="125" rx="235" ry="62" fill="none" stroke="#5267ff" strokeOpacity=".6" strokeWidth="1.5"/>
    <path d="M230 160v42q0 12-12 12H110q-12 0-12 12v24M280 160v90M330 160v42q0 12 12 12h108q12 0 12 12v24" fill="none" stroke="#6f9bff" strokeWidth="2.5"/>
    <path transform="translate(175 30) scale(1.08)" d={CLOUD} fill="url(#cloudFill)" stroke="#bfe4ff" strokeWidth="2.5" style={{ filter: "drop-shadow(0 0 16px #4d86ff)" }}/>
    {[["aws", 98], ["azure", 280], ["gcp", 462]].map(([id, x]) => <g key={id} transform={`translate(${x} 0)`}>
      <path d="M-72 350 0 318l72 32v16L0 398l-72-32Z" fill="url(#slab)" style={{ filter: "drop-shadow(0 0 12px #5b4bff)" }}/>
      <path d="M-72 350 0 318l72 32L0 382Z" fill="#4c3fd0"/>
      <rect x="-42" y="252" width="84" height="84" rx="16" fill="#131c52" stroke="#4058bd"/>
      <image href={logos[id]} x="-29" y="265" width="58" height="58"/>
    </g>)}
    <Spark x={480} y={60}/><Spark x={52} y={185} s={.7}/>
  </svg>;
}

export function Mascot({ laptop = false, className }) {
  return <svg className={className} viewBox="0 0 260 200" aria-hidden="true"><Glow/>
    <path transform="translate(30 25)" d={CLOUD} fill="url(#softCloud)" style={{ filter: "drop-shadow(0 0 14px #8e6dff)" }}/>
    <g fill="#1b1b4a"><ellipse cx="103" cy="92" rx="7" ry="9"/><ellipse cx="151" cy="92" rx="7" ry="9"/></g>
    <g fill="#fff"><circle cx="105" cy="89" r="2.5"/><circle cx="153" cy="89" r="2.5"/></g>
    <path d="M114 106q13 15 26 0" fill="#e05c9b" stroke="#1b1b4a" strokeWidth="3" strokeLinejoin="round"/>
    <g fill="#ff9fc8" opacity=".7"><ellipse cx="86" cy="108" rx="10" ry="6"/><ellipse cx="168" cy="108" rx="10" ry="6"/></g>
    {laptop && <g><path d="m150 122 82-10-12 58-70 8Z" fill="#7d6cf0"/><circle cx="188" cy="144" r="7" fill="#c9bdfd"/><path d="m96 172 54 6 70-8-8 12-62 8-56-8Z" fill="#5a4bc4"/></g>}
    <Spark x={24} y={50}/><Spark x={236} y={38} s={.7}/><Spark x={32} y={158} s={.6}/>
  </svg>;
}

export function CalcArt({ className }) {
  return <svg className={className} viewBox="0 0 180 160" aria-hidden="true"><Glow/>
    <g transform="rotate(-9 85 80)"><rect x="42" y="16" width="86" height="124" rx="16" fill="url(#slab)"/><rect x="54" y="28" width="62" height="28" rx="6" fill="#cfe6ff"/>
      {[0, 1, 2].flatMap(row => [0, 1, 2].map(col => <rect key={`${row}${col}`} x={54 + col * 22} y={66 + row * 22} width="18" height="16" rx="4" fill="#d6ccff"/>))}</g>
    <path transform="translate(92 104) scale(.4)" d={CLOUD} fill="url(#softCloud)"/>
    <Spark x={22} y={80} s={.8}/>
  </svg>;
}
