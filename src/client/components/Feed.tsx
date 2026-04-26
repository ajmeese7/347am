import type { Thought } from "../lib/api.js";

type Props = {
  thoughts: Thought[];
  awake: number;
  label?: string;
  baseOpacity?: number;
};

const pad = (n: number) => String(n).padStart(2, "0");

const monoStyle = {
  fontFamily: '"JetBrains Mono", ui-monospace, monospace',
  fontSize: 10,
  letterSpacing: 0.2,
  textTransform: "uppercase" as const,
  opacity: 0.4,
};

export function Feed({ thoughts, awake, label = "Tonight", baseOpacity = 1 }: Props) {
  return (
    <div
      style={{
        flex: 1,
        overflowY: "auto",
        padding: "8px 28px 16px",
        borderTop: "1px solid rgba(200,207,216,0.08)",
      }}
    >
      <div
        style={{
          ...monoStyle,
          marginBottom: 16,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <span>{label}</span>
        <span>{awake} awake</span>
      </div>
      {thoughts.length === 0 ? (
        <div
          style={{
            opacity: 0.35,
            fontStyle: "italic",
            fontSize: 16,
            padding: "20px 0",
          }}
        >
          {label === "Tonight"
            ? "no one has spoken yet tonight."
            : "no one was awake."}
        </div>
      ) : (
        thoughts.map((th, i) => (
          <ThoughtRow key={th.id} thought={th} fade={baseOpacity - i * 0.08} />
        ))
      )}
    </div>
  );
}

function ThoughtRow({ thought, fade }: { thought: Thought; fade: number }) {
  const d = new Date(thought.postedAt);
  const at = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const u = thought.latitude ? `anon · ${thought.latitude}` : "anon";
  return (
    <div
      style={{
        padding: "14px 0",
        borderBottom: "1px solid rgba(200,207,216,0.06)",
        opacity: Math.max(0.25, fade),
      }}
    >
      <div
        style={{
          fontSize: 18,
          lineHeight: 1.35,
          color: "#e0e5ec",
          marginBottom: 6,
          fontStyle: "italic",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
      >
        &ldquo;{thought.content}&rdquo;
      </div>
      <div
        style={{
          fontFamily: '"JetBrains Mono", ui-monospace, monospace',
          fontSize: 10,
          opacity: 0.45,
          letterSpacing: 0.1,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <span>{u}</span>
        <span>{at}</span>
      </div>
    </div>
  );
}
