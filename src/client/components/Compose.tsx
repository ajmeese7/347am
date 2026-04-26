import { useEffect, useRef, useState } from "react";
import { postThought, type Thought } from "../lib/api.js";
import { getLatitudeBand } from "../lib/geo.js";

type Props = {
  onPosted: (t: Thought) => void;
};

const MAX = 280;
const monoStyle = {
  fontFamily: '"JetBrains Mono", ui-monospace, monospace',
  fontSize: 12,
  opacity: 0.5,
};

export function Compose({ onPosted }: Props) {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latitude, setLatitude] = useState<string | null>(null);
  const [askedLocation, setAskedLocation] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (focused && !askedLocation) {
      setAskedLocation(true);
      getLatitudeBand().then(setLatitude);
    }
  }, [focused, askedLocation]);

  // Auto-grow textarea
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, 240)}px`;
  }, [value]);

  const submit = async () => {
    const trimmed = value.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    setError(null);
    const res = await postThought(trimmed, latitude);
    setBusy(false);
    if (!res.ok) {
      if (res.status === 429 && res.msUntilNext) {
        const min = Math.ceil(res.msUntilNext / 60_000);
        setError(`wait ${min} minute${min === 1 ? "" : "s"} before posting again.`);
      } else if (res.status === 403) {
        setError("the door just closed. come back at 3.");
      } else {
        setError(res.error);
      }
      return;
    }
    setValue("");
    onPosted(res.thought);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void submit();
    }
  };

  const remaining = MAX - value.length;
  const showPlaceholder = !focused && value.length === 0;

  return (
    <div
      style={{
        padding: "14px 28px 20px",
        borderTop: "1px solid rgba(200,207,216,0.1)",
        background: "rgba(255,255,255,0.02)",
      }}
    >
      {showPlaceholder ? (
        <button
          onClick={() => {
            setFocused(true);
            requestAnimationFrame(() => ref.current?.focus());
          }}
          style={{
            ...monoStyle,
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: "transparent",
            border: "none",
            color: "inherit",
            cursor: "text",
            padding: 0,
            width: "100%",
            textAlign: "left",
            fontFamily: monoStyle.fontFamily,
          }}
        >
          <span style={{ opacity: 0.6 }}>&gt;</span>
          <span style={{ fontStyle: "italic" }}>what are you thinking, right now</span>
          <span style={{ opacity: 0.4, animation: "blk 1s infinite" }}>_</span>
        </button>
      ) : (
        <div>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
            <span style={{ ...monoStyle, opacity: 0.6, paddingTop: 4 }}>&gt;</span>
            <textarea
              ref={ref}
              value={value}
              maxLength={MAX}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKeyDown}
              onBlur={() => {
                if (value.length === 0) setFocused(false);
              }}
              placeholder="what are you thinking, right now"
              rows={1}
              disabled={busy}
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                resize: "none",
                color: "#e0e5ec",
                fontFamily: '"EB Garamond", Georgia, serif',
                fontStyle: "italic",
                fontSize: 18,
                lineHeight: 1.4,
                padding: 0,
                overflow: "auto",
              }}
            />
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 10,
              ...monoStyle,
              opacity: 0.55,
              fontSize: 10,
              letterSpacing: 0.1,
              textTransform: "uppercase",
            }}
          >
            <span>
              {latitude
                ? `posting as anon · ${latitude}`
                : askedLocation
                  ? "posting as anon"
                  : "posting as anon"}
            </span>
            <span style={{ opacity: remaining < 30 ? 0.9 : 0.45 }}>
              {remaining}
              <span style={{ opacity: 0.5 }}> · enter to send</span>
            </span>
          </div>
          {error && (
            <div
              style={{
                marginTop: 8,
                ...monoStyle,
                fontSize: 10,
                color: "#d9c78a",
                opacity: 0.8,
              }}
            >
              {error}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
