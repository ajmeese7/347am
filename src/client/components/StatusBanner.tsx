type Props = {
  open: boolean;
  msUntilOpen: number;
};

const monoStyle = {
  fontFamily: '"JetBrains Mono", ui-monospace, monospace',
  fontSize: 11,
  letterSpacing: 0.12,
  textTransform: "uppercase" as const,
};

export function StatusBanner({ open, msUntilOpen }: Props) {
  const dotColor = open ? "#d9c78a" : "#5a6370";
  const label = open ? "The site is open." : "The door is locked.";
  const sub = open
    ? "Between 3 and 5 in the morning, local time, anyone can leave a thought here. In the day, the door is locked."
    : `Come back at 3 AM. ${formatCountdown(msUntilOpen)}`;

  return (
    <div style={{ padding: "24px 28px", fontSize: 13, lineHeight: 1.6 }}>
      <span
        style={{
          display: "inline-block",
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: dotColor,
          marginRight: 10,
          verticalAlign: "middle",
          boxShadow: open ? `0 0 8px ${dotColor}` : "none",
        }}
      />
      <span style={monoStyle}>{label}</span>
      <p
        style={{
          marginTop: 14,
          fontSize: 21,
          lineHeight: 1.4,
          maxWidth: 420,
          fontStyle: "italic",
          color: "#d8dfe8",
        }}
      >
        {sub}
      </p>
    </div>
  );
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return "";
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h}h ${m}m until the door opens.`;
  return `${m}m until the door opens.`;
}
