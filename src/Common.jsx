import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";
export function Avatar({ user }) {
  return (
    <span
      className="avatar"
      style={{
        background: ["#d9d1ff", "#fed9c5", "#c4e9db", "#ffdfa3", "#d3e5ff"][
          user.name.charCodeAt(0) % 5
        ],
      }}
    >
      {user.name
        .split(/\s+/)
        .slice(0, 2)
        .map((n) => n[0])
        .join("")
        .toUpperCase()}
    </span>
  );
}
export function Modal({ close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <button className="close" aria-label="Close" onClick={close}>
          <X size={19} />
        </button>
        {children}
      </section>
    </dialog>
  );
}
