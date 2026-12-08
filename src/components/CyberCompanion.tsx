import { useEffect, useRef, useState, type PointerEvent } from "react";
import { AudioLines, Radio, Volume2, VolumeX } from "lucide-react";
import type { Locale } from "../data/projects";
import { getCopy } from "../i18n/translations";
import { createCompanionSynth } from "../lib/synthAudio";
import "./companion.css";

export type CompanionMood = "idle" | "scan" | "happy" | "click";

interface CyberCompanionProps {
  locale: Locale;
  mood: CompanionMood;
  quoteOverride: string | null;
  unitPokes: number;
  onPoke: () => void;
}

const moodColors: Record<CompanionMood, string> = {
  idle: "#69f4ff",
  scan: "#ffd27d",
  happy: "#63f6bb",
  click: "#ff85b9",
};

const soundPreferenceKey = "q09-sound";

function readSoundPreference() {
  try {
    return localStorage.getItem(soundPreferenceKey) !== "off";
  } catch {
    return true;
  }
}

export function CyberCompanion({
  locale,
  mood,
  quoteOverride,
  unitPokes,
  onPoke,
}: CyberCompanionProps) {
  const copy = getCopy(locale).companion;
  const [soundEnabled, setSoundEnabled] = useState(readSoundPreference);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [synth] = useState(createCompanionSynth);
  const iris = useRef<SVGGElement>(null);

  useEffect(() => () => synth.stop(), [synth]);

  function trackPointer(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 11;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
    iris.current?.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  }

  function centerEye() {
    iris.current?.removeAttribute("transform");
  }

  function toggleSound() {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (!next) synth.stop();
    try {
      localStorage.setItem(soundPreferenceKey, next ? "on" : "off");
    } catch {
      // The control still works when browser storage is unavailable.
    }
  }

  function handleInteract() {
    setQuoteIndex((previous) => (previous + 1) % copy.quotes.length);
    onPoke();
    if (soundEnabled) void synth.play(quoteIndex % 2 === 0 ? "happy" : "chirp");
  }

  const statusColor = moodColors[mood];

  return (
    <aside className="q09-panel" aria-label={copy.title}>
      <div className="q09-header">
        <span className="q09-title"><i aria-hidden="true" style={{ backgroundColor: statusColor }} />{copy.title}</span>
        <button className="q09-sound" type="button" onClick={toggleSound}
          aria-label={copy.soundLabel} aria-pressed={soundEnabled} title={soundEnabled ? copy.soundOn : copy.soundOff}>
          {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          <span>{soundEnabled ? copy.soundOn : copy.soundOff}</span>
        </button>
      </div>

      <button className="q09-stage" type="button" onClick={handleInteract} onPointerMove={trackPointer}
        onPointerLeave={centerEye} onPointerCancel={centerEye} aria-label={`${copy.title} · ${copy.pokeBtn}`}>
        <svg className="q09-scene" viewBox="0 0 400 236" fill="none" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="q09-shell" x1="0" x2=".8" y1="0" y2="1">
              <stop stopColor="#f4fbff" /><stop offset=".43" stopColor="#d2dfec" /><stop offset=".78" stopColor="#7f9cb8" /><stop offset="1" stopColor="#425e7a" />
            </linearGradient>
            <linearGradient id="q09-rim" x1="0" x2="1" y1="0" y2="1">
              <stop stopColor="#eafbff" /><stop offset=".32" stopColor="#a2c6e7" /><stop offset=".6" stopColor="#436c92" /><stop offset="1" stopColor="#233b59" />
            </linearGradient>
            <linearGradient id="q09-blue" x1="0" x2="1" y1="0" y2="1">
              <stop stopColor="#8dfcff" /><stop offset=".28" stopColor="#1aa8cf" /><stop offset=".68" stopColor="#2863b9" /><stop offset="1" stopColor="#153163" />
            </linearGradient>
            <radialGradient id="q09-lens" cx=".40" cy=".32" r=".7">
              <stop stopColor="#d6ffff" /><stop offset=".24" stopColor="#66fffc" /><stop offset=".54" stopColor="#07b5cf" /><stop offset=".78" stopColor="#124c6e" /><stop offset="1" stopColor="#031723" />
            </radialGradient>
            <radialGradient id="q09-thrust"><stop stopColor="#64f8ff" stopOpacity=".65" /><stop offset=".48" stopColor="#32bad6" stopOpacity=".26" /><stop offset="1" stopColor="#3a95ff" stopOpacity="0" /></radialGradient>
            <pattern id="q09-mesh" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".65" fill="#8099ab" opacity=".58" /></pattern>
          </defs>
          <g stroke="#74c9d8" strokeWidth=".75" opacity=".4">
            <path d="M22 30v-9h12m332 0h12v9M22 203v10h12m332 0h12v-10" />
            <path d="M51 118h21m256 0h21M200 12v9m0 194v9" />
            <path d="M34 95v47m-3-41h6m-5 8h4m-5 9h6m-5 8h4m-5 9h6M366 95v47m-3-41h6m-5 8h4m-5 9h6m-5 8h4m-5 9h6" />
          </g>
          <g transform="translate(200 118)">
            <circle r="99" stroke="#40879c" strokeOpacity=".32" strokeDasharray="1 5" />
            <circle r="90" stroke="#5797ad" strokeOpacity=".15" />
            <path d="M-96-25a99 99 0 0 1 32-51m129 2a99 99 0 0 1 28 43M-86 49a99 99 0 0 0 35 36" stroke="#61c9d5" strokeOpacity=".56" strokeWidth="1.3" />
            <g className="q09-orbit">
              <circle cx="0" cy="-99" r="2" fill="#89f4ff" /><circle cx="0" cy="99" r="1.7" fill="#fa8cbb" />
            </g>
          </g>

          <ellipse cx="200" cy="216" rx="56" ry="5.5" fill="url(#q09-thrust)" />
          <g className="q09-unit">
            {/* Side stabilizers hang independently from the chassis. */}
            <g fill="#203647" stroke="#87bad0" strokeWidth=".7">
              <path d="m138 104 8-7 6 3-2 48-5 12-10-7z" /><path d="m262 104-8-7-6 3 2 48 5 12 10-7z" />
            </g>
            <g fill="url(#q09-rim)" stroke="#bce8f4" strokeWidth=".8">
              <path d="m125 111 12-13 8 3-3 48-9 10-12-5z" /><path d="m275 111-12-13-8 3 3 48 9 10 12-5z" />
            </g>
            <g fill="#1e3a58"><path d="m125 118 7-7 3 34-4 9-7-4z" /><path d="m275 118-7-7-3 34 4 9 7-4z" /></g>
            <g stroke="#7cf9ff" strokeWidth="2"><path d="m128 118-1 24" /><path d="m272 118 1 24" /></g>

            {/* Recessed hover manifold. */}
            <path d="M170 181h60l-6 14-13 5h-21l-14-5z" fill="#1b364c" stroke="#7392a8" />
            <path d="m184 192 7 8h18l7-8" stroke="#75f6ff" strokeWidth="2" />
            <path d="m188 201 4 5m8-5v7m9-7-2 5" stroke="#76e7ff" strokeWidth="1.5" opacity=".65" />

            {/* Banded belly and chest meter. */}
            <path d="m151 112 95-1 9 44-8 19-16 15-64-2-19-20-4-17z" fill="url(#q09-rim)" stroke="#bbdce9" strokeWidth="1.1" />
            <path d="m153 117 88-1-3 45-11 19-57-1-16-18z" fill="url(#q09-shell)" />
            <path d="m145 152 10 2 9 20 4 12-20-20z" fill="#4a6885" />
            <path d="m240 118 7-4 8 42-9 19-15 13 9-25z" fill="#405d7b" />
            <path d="m151 117 92-1-3 13-84 1z" fill="url(#q09-blue)" />
            <path d="m163 133 67-1 4 5-2 23-5 5-60 1-7-7-1-19z" fill="#5a788f" stroke="#edf9ff" strokeWidth=".8" />
            <path d="m167 136 59-1 4 4-2 18-3 4-57 1-5-5v-17z" fill="#102535" />
            <path d="m167 136 59-1 4 4-2 18-3 4-57 1-5-5v-17z" fill="url(#q09-mesh)" />
            <g strokeWidth="3" strokeLinecap="square" className="q09-wave">
              <path d="M175 153v-5m6 5v-9m6 9v-6m6 6v-12m6 12v-9m6 9v-5" stroke="#62f3f5" />
              <path d="M211 153v-8m6 8v-3" stroke="#f497c0" />
            </g>
            <path d="M177 171h17m-14 3h7m30-3h8" stroke="#455d71" strokeWidth="1.4" />
            <path d="M147 145h6m95-3h4m-8 4h6" stroke="#bbe8f6" />
            <path d="m157 116 5 4 72-1 8-4v-9l-86 1z" fill="#132d43" stroke="#78939f" />

            {/* Faceted dome, antennae, and articulated visor. */}
            <path d="m177 49-3-17m43 18 5-15" stroke="#acc3d4" strokeWidth="2.4" />
            <path d="m174 35-1-9m48 11 2-7" stroke="#445a75" strokeWidth="2" />
            <circle cx="173" cy="26" r="2.8" fill="#8afffc" /><circle cx="223" cy="29" r="2.3" fill="#ff86b6" />
            <path d="m149 104 3-31 18-23 13-6 40 1 19 10 13 23 1 25-11 9-82 2z" fill="url(#q09-shell)" stroke="#d7efff" strokeWidth="1.1" />
            <path d="m151 77 17-22 8-3-9 21-8 13-1 20-9-3z" fill="#edf8ff" />
            <path d="m225 46 16 10 14 23 1 23-11 9-6-4 5-23-8-20z" fill="#627f9e" />
            <path d="m167 73 12-20 8-4h30l16 7 6 14-17 1-9-8h-25l-8 8z" fill="url(#q09-blue)" />
            <path d="m181 53 7-2 28 1m22 13-9-9" stroke="#e5ffff" strokeWidth=".8" />
            <path d="m157 95 19-14 7-12 30-2 13 10 22 4-4 17-21-3-10 12-28 1-12-11-17 5z" fill="#3c596f" stroke="#d1eff9" strokeWidth="1" />
            <path d="m176 88 9-14 27-2 12 10 1 11-13 11-23 1-12-8z" fill="#071c2a" stroke="#71cdde" strokeWidth="1.2" />
            <circle cx="200" cy="88" r="15" fill="#101d2b" stroke="#a4c7d7" strokeWidth="1.2" />
            <g ref={iris}>
              <circle cx="200" cy="88" r="10.8" fill="url(#q09-lens)" stroke="#2e849e" />
              <circle cx="200" cy="88" r="5.1" fill="#092939" />
              <circle cx="199.5" cy="87.5" r="2.4" fill="#b9ffff" />
              <circle cx="196" cy="83" r="2.2" fill="white" opacity=".92" />
            </g>
            <g fill="#39556c"><circle cx="158" cy="101" r="1.3" /><circle cx="241" cy="103" r="1.3" /><circle cx="167" cy="169" r="1" /><circle cx="233" cy="168" r="1" /></g>
            <rect x="232" y="84" width="9" height="3" rx="1" fill={statusColor} />
            <path d="M155 108h16m54-1 15-1m-56-61-4 3" stroke="#f4fbff" strokeWidth="1" />
          </g>
        </svg>
      </button>

      <div className="q09-log">
        <div className="q09-log-meta">
          <span><Radio size={12} />{copy.voiceLog}</span>
          <span>{copy.moods[mood]}</span>
        </div>
        <p aria-live="polite" aria-atomic="true">{quoteOverride ?? copy.quotes[quoteIndex % copy.quotes.length]}</p>
      </div>
      <div className="q09-footer">
        <span>{copy.pokeCountLabel} <strong>{unitPokes.toLocaleString(locale === "zh" ? "zh-CN" : "en-US")}</strong></span>
        <button className="q09-ping" type="button" onClick={handleInteract}><AudioLines size={15} />{copy.pokeBtn}</button>
      </div>
    </aside>
  );
}
