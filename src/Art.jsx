import React from "react";
import {
  AudioLines,
  GitBranch,
  Orbit,
  Sun,
  Blocks,
  Workflow,
} from "lucide-react";
export const themes = {
  wave: AudioLines,
  mint: GitBranch,
  orbit: Orbit,
  sun: Sun,
  tiles: Blocks,
  flow: Workflow,
};
export function Cover({ project: { cover, title } }) {
  const Icon = themes[cover];
  return (
    <div className={"cover " + cover}>
      <svg
        viewBox="0 0 400 180"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {cover === "wave" &&
          Array.from({ length: 39 }, (_, i) => (
            <path
              key={i}
              d={`M-30 ${60 + i * 3} Q45 ${-30 + i * 4} 108 ${94 + i * 2} T247 ${120 + i * 2} T435 ${i * 5 - 40}`}
              fill="none"
              stroke="#ab91ff"
              opacity=".52"
              strokeWidth=".8"
            />
          ))}
        {cover === "mint" &&
          [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <g
              key={i}
              transform={`translate(${i * 12} ${-i * 8})`}
              fill="none"
              stroke="#098264"
              opacity=".32"
            >
              <path d="M-170 210 V115 Q-170 95 -150 95 H-74 Q-50 95 -50 70 V0" />
              <path d="M235 280 V220 Q235 199 255 199 H319 Q339 199 339 179 V30" />
            </g>
          ))}
        {cover === "orbit" && (
          <g transform="rotate(-26 200 90)" fill="none" stroke="#ffc994">
            {Array.from({ length: 13 }, (_, i) => (
              <ellipse
                key={i}
                cx="200"
                cy="90"
                rx={165 + i * 8}
                ry={61 + i * 5}
                opacity=".65"
              />
            ))}
            <circle cx="68" cy="127" r="11" fill="#ffefca" />
            <circle cx="372" cy="48" r="5" fill="#ffefca" />
          </g>
        )}
        {cover === "sun" &&
          Array.from({ length: 50 }, (_, i) => (
            <path
              key={i}
              d="M200 90 V-150"
              transform={`rotate(${7.2 * i} 200 90)`}
              stroke="#fff8cb"
              strokeWidth="2"
            />
          ))}
        {cover === "tiles" &&
          Array.from({ length: 18 }, (_, i) => (
            <rect
              key={i}
              x={(i % 6) * 72 - 16}
              y={Math.floor(i / 6) * 72 - 20}
              width="71"
              height="71"
              rx={(i % 3) * 18}
              fill="#afccff"
              opacity={0.1 + (i % 5) * 0.06}
            />
          ))}
        {cover === "flow" &&
          Array.from({ length: 20 }, (_, i) => (
            <circle
              key={i}
              cx={i % 2 ? 400 : 0}
              cy="90"
              r={50 + i * 7}
              fill="none"
              stroke="#e74483"
              opacity=".6"
            />
          ))}
      </svg>
      <strong>
        <Icon size={34} strokeWidth={2.5} />
        <span>{title}</span>
      </strong>
    </div>
  );
}
export function HeroArt() {
  return (
    <svg className="heroart" viewBox="0 0 455 240" aria-hidden="true">
      <defs>
        <linearGradient id="top" x2=".9" y2="1">
          <stop stopColor="#a798ff" />
          <stop offset="1" stopColor="#6241ef" />
        </linearGradient>
        <linearGradient id="edge">
          <stop stopColor="#8466ff" />
          <stop offset=".52" stopColor="#5e40df" />
          <stop offset="1" stopColor="#372094" />
        </linearGradient>
        <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" fill="#a99ade" />
        </pattern>
        <path
          id="plate"
          d="M-103 -6 L-13 -54 Q0 -61 13 -54 L103 -6 Q115 0 103 7 L13 55 Q0 62 -13 55 L-103 7 Q-115 0 -103 -6Z"
        />
        <path
          id="side"
          d="M-109 0 V12 Q-109 16 -103 19 L-13 67 Q0 74 13 67 L103 19 Q109 16 109 12 V0Z"
        />
        <path
          id="star"
          d="M0 -16 Q2 -2 14 0 Q2 2 0 16 Q-2 2 -14 0 Q-2 -2 0 -16"
        />
      </defs>
      <rect width="455" height="240" fill="url(#dots)" opacity=".55" />
      <g fill="none" stroke="#9985ea" strokeDasharray="5 5">
        <path d="M0 194 L327 18 L446 81 135 250 M36 69 L359 240 M80 7 L455 207" />
      </g>
      <g transform="translate(235 149)" stroke="#7252ed" strokeWidth="1.3">
        <use href="#plate" y="25" fill="#c3b2fc" opacity=".48" stroke="none" />
        <use href="#side" fill="#cdc3ff" />
        <use href="#plate" fill="#f7f5ff" />
        <g transform="translate(0 -36)">
          <use href="#side" fill="#b2a2ff" />
          <use href="#plate" fill="#ebe6ff" />
        </g>
        <g transform="translate(0 -74)">
          <use href="#side" fill="url(#edge)" stroke="#4930bb" />
          <use href="#plate" fill="url(#top)" />
          <path
            d="M-26 -19 L-49 0 L-26 19 M26 19 L49 0 L26 -19 M-11 26 L11 -26"
            fill="none"
            stroke="white"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform="matrix(.87 .47 -.87 .47 0 0)"
          />
        </g>
      </g>
      <g fill="#7853f7">
        <use href="#star" x="96" y="84" />
        <use href="#star" x="370" y="133" />
        <use href="#star" transform="translate(334 32) scale(.6)" />
        <circle cx="79" cy="151" r="4" />
        <circle cx="405" cy="59" r="4" />
      </g>
    </svg>
  );
}
