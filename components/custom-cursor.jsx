"use client";

import { useEffect, useRef, useState } from "react";

export default function CustomCursor() {
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const labelRef = useRef(null);
  const frameRef = useRef(0);
  const [isEnabled, setIsEnabled] = useState(false);

  useEffect(() => {
    const canUseCursor =
      typeof window !== "undefined" &&
      window.matchMedia("(any-pointer: fine)").matches &&
      window.matchMedia("(any-hover: hover)").matches;

    if (!canUseCursor) {
      return undefined;
    }

    setIsEnabled(true);

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ring = { x: target.x, y: target.y };
    const dot = { x: target.x, y: target.y };
    const state = {
      visible: false,
      scale: 1,
      label: ""
    };

    const render = () => {
      ring.x += (target.x - ring.x) * 0.18;
      ring.y += (target.y - ring.y) * 0.18;
      dot.x += (target.x - dot.x) * 0.34;
      dot.y += (target.y - dot.y) * 0.34;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%) scale(${state.scale})`;
        ringRef.current.style.opacity = state.visible ? "1" : "0";
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dot.x}px, ${dot.y}px, 0) translate(-50%, -50%) scale(${state.scale > 1 ? 0.55 : 1})`;
        dotRef.current.style.opacity = state.visible ? "1" : "0";
      }

      if (labelRef.current) {
        labelRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, calc(-50% + 2.5rem))`;
        labelRef.current.style.opacity = state.label ? "1" : "0";
        labelRef.current.textContent = state.label;
      }

      frameRef.current = window.requestAnimationFrame(render);
    };

    const updateTargetState = (eventTarget) => {
      const hit = eventTarget?.closest?.("[data-cursor]");
      const mode = hit?.dataset.cursor ?? "";

      state.scale = mode === "video" ? 2.45 : hit ? 1.9 : 1;
      state.label = hit?.dataset.cursorLabel ?? "";
    };

    const handleMove = (event) => {
      target.x = event.clientX;
      target.y = event.clientY;
      state.visible = true;
      updateTargetState(event.target);
    };

    const handleLeave = () => {
      state.visible = false;
      state.label = "";
      state.scale = 1;
    };

    const handleDown = () => {
      state.scale += 0.16;
    };

    const handleUp = (event) => {
      updateTargetState(event.target);
    };

    frameRef.current = window.requestAnimationFrame(render);
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerleave", handleLeave);
    window.addEventListener("pointerdown", handleDown);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("blur", handleLeave);

    return () => {
      window.cancelAnimationFrame(frameRef.current);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerleave", handleLeave);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("blur", handleLeave);
    };
  }, []);

  if (!isEnabled) {
    return null;
  }

  return (
    <div className="cursor-root" aria-hidden="true">
      <div ref={ringRef} className="cursor-ring opacity-0" />
      <div ref={dotRef} className="cursor-dot opacity-0" />
      <div ref={labelRef} className="cursor-label" />
    </div>
  );
}

