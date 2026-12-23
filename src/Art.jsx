import React, { useId } from "react";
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
const repeat = (count, draw) =>
  Array.from({ length: count }, (_, index) => draw(index));

function Waves() {
  const id = useId();
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#5d57ff" />
          <stop offset=".25" stopColor="#d3aeff" />
          <stop offset=".5" stopColor="#b27dff" />
          <stop offset=".8" stopColor="#f1beff" />
          <stop offset="1" stopColor="#8055ff" />
        </linearGradient>
      </defs>
      {[0, 1].map((k) => (
        <g
          key={k}
          className="audio"
          transform={k ? "translate(420 215) rotate(180)" : ""}
          fill="none"
          stroke={"url(#" + id + ")"}
        >
          {repeat(56, (i) => (
            <path
              key={i}
              d={`M-32 ${46 + i * 2.25} C 68 ${-52 + i * 1.5}, 112 ${57 - i * 0.72}, 187 ${26 + i * 0.25} S 290 ${-25 - i}, 468 ${130 + i * 1.7}`}
              strokeWidth=".78"
              opacity={0.16 + i * 0.012}
            />
          ))}
        </g>
      ))}
    </>
  );
}
function Circuit() {
  const id = useId();
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#9affe1" />
          <stop offset=".14" stopColor="#18eda1" />
          <stop offset=".5" stopColor="#087e60" />
          <stop offset="1" stopColor="#053837" />
        </linearGradient>
      </defs>
      {[0, 1].map((k) => (
        <g key={k} transform={k ? "translate(420 210) rotate(180)" : ""}>
          {repeat(13, (i) => (
            <g
              key={i}
              className="trace"
              transform={`translate(${i * 5} ${-i * 11})`}
              style={{ "--idx": i }}
            >
              <path
                d="M-195 109 L-44 24 Q-36 19 -27 24 L98 96 Q107 101 98 106 L-29 179 Q-35 183 -42 179Z"
                fill="#064536"
                stroke={"url(#" + id + ")"}
                strokeWidth="1.5"
              />
              <path
                d="M-28 24 L98 96 Q107 101 98 106 L-29 179"
                fill="none"
                stroke="#baffdc"
                strokeWidth=".9"
              />
            </g>
          ))}
        </g>
      ))}
    </>
  );
}
function Planet() {
  const id = useId();
  return (
    <>
      <defs>
        <radialGradient id={id} cx="50%" cy="50%" r="50%">
          <stop offset=".74" stopColor="#100912" />
          <stop offset=".89" stopColor="#2b1219" />
          <stop offset=".955" stopColor="#7e2619" />
          <stop offset=".99" stopColor="#ff6f2f" />
          <stop offset="1" stopColor="#fffad6" />
        </radialGradient>
      </defs>
      {repeat(88, (i) => (
        <circle
          key={i}
          cx={(i * 19.53) % 412}
          cy={(i * i * 11.5) % 180}
          r={i % 7 === 0 ? 0.9 : 0.45}
          fill="#ffeac3"
          opacity={0.35 + (i % 4) * 0.17}
        />
      ))}
      <g className="horizon">
        <circle cx="235" cy="520" r="393" fill={"url(#" + id + ")"} />
        <circle
          cx="235"
          cy="520"
          r="396"
          fill="none"
          stroke="#fd9c54"
          opacity=".26"
        />
      </g>
      <circle
        cx="90"
        cy="52"
        r="18"
        fill="#1f1018"
        stroke="#e97952"
        strokeWidth=".65"
      />
      <path d="M101 38a17 17 0 0 1 -16 31a18 18 0 0 0 16-31" fill="#ffa568" />
    </>
  );
}
function Rays() {
  return repeat(70, (i) => (
    <path
      key={i}
      d="M210 105 V-160"
      transform={`rotate(${(360 / 70) * i} 210 105)`}
      stroke="#ffdf83"
      strokeWidth={i % 2 ? 1 : 2}
      opacity=".42"
    />
  ));
}
function Tiles() {
  return repeat(24, (i) => (
    <rect
      key={i}
      x={(i % 6) * 78 - 24}
      y={Math.floor(i / 6) * 78 - 52}
      width="76"
      height="76"
      rx={(i % 3) * 19}
      fill="#a0dcff"
      opacity={0.08 + (i % 5) * 0.07}
    />
  ));
}
function Flow() {
  return repeat(36, (i) => (
    <circle
      key={i}
      cx={i % 2 ? 420 : 0}
      cy="105"
      r={25 + i * 5}
      fill="none"
      stroke="#ff9dbf"
      strokeWidth="1.4"
      opacity=".65"
    />
  ));
}
const artwork = {
  wave: Waves,
  mint: Circuit,
  orbit: Planet,
  sun: Rays,
  tiles: Tiles,
  flow: Flow,
};

export function Cover({ project: { cover, title, thumbnail, thumbnailUrl } }) {
  if (thumbnail || thumbnailUrl)
    return (
      <div className="cover custom">
        <img
          src={thumbnail || thumbnailUrl}
          alt={title + " thumbnail"}
          loading="lazy"
        />
      </div>
    );
  const Icon = themes[cover],
    Background = artwork[cover];
  return (
    <div className={"cover " + cover}>
      <svg
        className="pattern"
        viewBox="0 0 420 210"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <Background />
      </svg>
      <strong>
        <Icon size={35} strokeWidth={2.35} />
        <span>{title}</span>
      </strong>
    </div>
  );
}
