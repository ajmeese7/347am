import { useMemo } from "react";

// 40 dots positioned via the same deterministic formula as the prototype, so
// the star pattern matches the design exactly.
export function Starfield() {
  const stars = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        left: `${(i * 37) % 100}%`,
        top: `${(i * 53) % 100}%`,
        opacity: 0.1 + ((i * 7) % 5) * 0.1,
      })),
    []
  );
  return (
    <>
      {stars.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: 1,
            height: 1,
            background: "#fff",
            left: s.left,
            top: s.top,
            opacity: s.opacity,
            pointerEvents: "none",
          }}
        />
      ))}
    </>
  );
}

export function MoonGlow() {
  return (
    <div
      style={{
        position: "absolute",
        top: -80,
        right: -80,
        width: 260,
        height: 260,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(200,207,216,0.12) 0%, transparent 70%)",
        pointerEvents: "none",
      }}
    />
  );
}
