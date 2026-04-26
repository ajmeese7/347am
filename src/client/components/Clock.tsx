import { useEffect, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

export function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const h = now.getHours();
  const m = now.getMinutes();
  const s = now.getSeconds();
  return (
    <div
      style={{
        padding: "28px 28px 20px",
        borderBottom: "1px solid rgba(200,207,216,0.1)",
        position: "relative",
        zIndex: 2,
      }}
    >
      <div
        style={{
          fontFamily: '"JetBrains Mono", ui-monospace, monospace',
          fontSize: 10,
          letterSpacing: 0.25,
          textTransform: "uppercase",
          opacity: 0.5,
          marginBottom: 6,
        }}
      >
        your local time
      </div>
      <div
        style={{
          fontFamily: '"JetBrains Mono", ui-monospace, monospace',
          fontSize: 52,
          fontWeight: 300,
          letterSpacing: -1,
          fontVariantNumeric: "tabular-nums",
          color: "#e8ecf0",
        }}
      >
        {pad(h)}:{pad(m)}
        <span style={{ opacity: 0.35, fontSize: 36 }}>:{pad(s)}</span>
      </div>
    </div>
  );
}
