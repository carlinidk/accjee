"use client";

import Link from "next/link";
import { animate, motion, useMotionValue } from "framer-motion";

export default function MagneticLink({
  children,
  className,
  external = false,
  href,
  label
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const handleMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const offsetX = event.clientX - bounds.left - bounds.width / 2;
    const offsetY = event.clientY - bounds.top - bounds.height / 2;

    x.set(offsetX * 0.16);
    y.set(offsetY * 0.16);
  };

  const handleLeave = () => {
    animate(x, 0, { type: "spring", stiffness: 260, damping: 18 });
    animate(y, 0, { type: "spring", stiffness: 260, damping: 18 });
  };

  const sharedProps = {
    className: `${className} magnetic-shell`,
    onMouseMove: handleMove,
    onMouseLeave: handleLeave,
    style: { x, y },
    "data-cursor": "hover",
    "data-cursor-label": label
  };

  if (external) {
    return (
      <motion.a
        {...sharedProps}
        href={href}
        target="_blank"
        rel="noreferrer"
      >
        {children}
      </motion.a>
    );
  }

  return (
    <motion.div {...sharedProps}>
      <Link href={href} className="absolute inset-0 z-10" aria-label={label ?? href} />
      <div className="relative flex h-full w-full items-center justify-between gap-4">
        {children}
      </div>
    </motion.div>
  );
}
