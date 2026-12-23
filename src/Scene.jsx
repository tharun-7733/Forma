import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { sculpture } from "./sculpture";

function runScene(canvas, paused) {
  const model = sculpture(canvas);
  if (!model) return null;
  let frame,
    visible = false,
    drag = null,
    x = 0,
    y = 0,
    targetX = 0,
    targetY = 0,
    hoverX = 0,
    hoverY = 0,
    t = 0,
    last = 0;
  function render(now) {
    const delta = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!paused.current) t += delta;
    const ease = paused.current ? 1 : 1 - Math.exp(-9 * delta);
    x += (targetX + hoverX - x) * ease;
    y += (targetY + hoverY - y) * ease;
    model.draw(t, x, y);
    if (!paused.current && visible) frame = requestAnimationFrame(render);
  }
  function update() {
    cancelAnimationFrame(frame);
    if (visible) render(performance.now());
  }
  const resize = new ResizeObserver(() => {
    model.resize();
    update();
  });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  model.resize();
  model.draw(0, 0, 0);
  resize.observe(canvas);
  observer.observe(canvas);
  function start(e) {
    if (!e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, baseX: targetX, baseY: targetY };
    hoverX = hoverY = 0;
  }
  function move(e) {
    if (!e.isPrimary) return;
    if (drag) {
      targetX = drag.baseX + (e.clientX - drag.x) * 0.012;
      targetY = drag.baseY + (e.clientY - drag.y) * 0.012;
      if (paused.current) update();
    } else if (!paused.current) {
      hoverX = (e.offsetX / canvas.clientWidth - 0.5) * 0.65;
      hoverY = (e.offsetY / canvas.clientHeight - 0.5) * 0.65;
    }
  }
  function end() {
    drag = null;
    hoverX = hoverY = 0;
  }
  function key(e) {
    const arrows = {
      ArrowLeft: [-0.28, 0],
      ArrowRight: [0.28, 0],
      ArrowUp: [0, -0.28],
      ArrowDown: [0, 0.28],
    };
    if (e.key === "Home") targetX = targetY = 0;
    else if (arrows[e.key]) {
      targetX += arrows[e.key][0];
      targetY += arrows[e.key][1];
    } else return;
    e.preventDefault();
    update();
  }
  const events = {
    pointerdown: start,
    pointermove: move,
    lostpointercapture: end,
    pointerleave: end,
    keydown: key,
  };
  for (const [name, fn] of Object.entries(events))
    canvas.addEventListener(name, fn);
  return {
    update,
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      for (const [name, fn] of Object.entries(events))
        canvas.removeEventListener(name, fn);
      model.dispose();
    },
  };
}

export function Scene() {
  const canvas = useRef(null),
    controller = useRef(null);
  const [supported, setSupported] = useState(true);
  const [paused, setPaused] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const pauseRef = useRef(paused);
  useEffect(() => {
    if (!supported) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setPaused(media.matches);
    media.addEventListener("change", onChange);
    try {
      controller.current = runScene(canvas.current, pauseRef);
    } catch (err) {
      console.warn("Using static Forma artwork", err);
    }
    if (!controller.current) setSupported(false);
    return () => {
      media.removeEventListener("change", onChange);
      controller.current?.dispose();
      controller.current = null;
    };
  }, [supported]);
  useEffect(() => {
    pauseRef.current = paused;
    controller.current?.update();
  }, [paused]);
  return (
    <div className="scene" data-paused={paused || !supported}>
      <div className="trajectory" aria-hidden="true">
        <i />
        <i />
      </div>
      <div className="stars" aria-hidden="true">
        {Array.from({ length: 78 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37.19) % 99) + "%",
              top: ((i * i * 2.33) % 92) + 4 + "%",
              animationDelay: -i * 0.31 + "s",
            }}
          />
        ))}
      </div>
      {supported ? (
        <>
          <canvas
            ref={canvas}
            tabIndex={0}
            role="img"
            aria-label="Iridescent knot. Drag or use the arrow keys to rotate. Home resets the view."
            onWebGLContextLost={() => setSupported(false)}
          />
          <div className="motion">
            <span>Drag to rotate</span>
            <button
              aria-label={paused ? "Play animation" : "Pause animation"}
              title={paused ? "Play animation" : "Pause animation"}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play size={13} /> : <Pause size={13} />}
            </button>
          </div>
        </>
      ) : (
        <img src="/sculpture.png" alt="Iridescent knot" />
      )}
    </div>
  );
}
