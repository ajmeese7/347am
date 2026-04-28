// External imports
import { useEffect, useRef, useState } from "react";

// Internal imports
import { type AppState, type Thought, fetchState, openStream } from "./lib/api.js";
import { setFavicon } from "./lib/favicon.js";
import { Clock } from "./components/Clock.js";
import { Compose } from "./components/Compose.js";
import { Feed } from "./components/Feed.js";
import { MoonGlow, Starfield } from "./components/Starfield.js";
import { StatusBanner } from "./components/StatusBanner.js";

export function App() {
  const [state, setState] = useState<AppState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const stateRef = useRef<AppState | null>(null);
  stateRef.current = state;

  useEffect(() => {
    let cancelled = false;
    fetchState()
      .then((s) => {
        if (!cancelled) setState(s);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Re-fetch state at the moment the local clock crosses 3:00 AM or 5:00 AM —
  // this flips the open/locked UI without requiring the user to refresh.
  useEffect(() => {
    if (!state) return;
    const refresh = () => {
      fetchState().then(setState).catch(() => {});
    };
    const t = setInterval(refresh, 60_000);
    return () => clearInterval(t);
  }, [state]);

  useEffect(() => {
    if (state) setFavicon(state.open);
  }, [state?.open]);

  useEffect(() => {
    if (!state) return;
    const close = openStream((e) => {
      const cur = stateRef.current;
      if (!cur) return;
      if (e.type === "awake") {
        setState({ ...cur, awake: e.count });
      } else if (e.type === "post") {
        if (e.thought.nightDate === cur.nightDate) {
          setState({ ...cur, thoughts: [e.thought, ...cur.thoughts] });
        }
      } else if (e.type === "remove") {
        setState({
          ...cur,
          thoughts: cur.thoughts.filter((t) => t.id !== e.id),
          lastNightThoughts: cur.lastNightThoughts.filter((t) => t.id !== e.id),
        });
      }
    });
    return close;
  }, [state !== null]);

  const handlePosted = (t: Thought) => {
    setState((cur) =>
      cur ? { ...cur, thoughts: [t, ...cur.thoughts.filter((x) => x.id !== t.id)] } : cur
    );
  };

  return (
    <div
      style={{
        width: "100%",
        minHeight: "100vh",
        background: "#0a0d14",
        color: "#c8cfd8",
        fontFamily: '"EB Garamond", Georgia, serif',
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Starfield />
      <MoonGlow />

      <Clock />

      {error && (
        <div
          style={{
            padding: "24px 28px",
            color: "#d9c78a",
            fontFamily: '"JetBrains Mono", ui-monospace, monospace',
            fontSize: 12,
          }}
        >
          could not reach the server: {error}
        </div>
      )}

      {state && (
        <>
          <StatusBanner open={state.open} msUntilOpen={state.msUntilOpen} />

          {state.open ? (
            <>
              <Feed thoughts={state.thoughts} awake={state.awake} label="Tonight" />
              <Compose onPosted={handlePosted} />
            </>
          ) : state.showPastThoughts ? (
            <Feed
              thoughts={state.lastNightThoughts}
              awake={state.awake}
              label="Last night"
              baseOpacity={0.55}
            />
          ) : (
            <div
              style={{
                flex: 1,
                borderTop: "1px solid rgba(200,207,216,0.08)",
                padding: "40px 28px",
                fontStyle: "italic",
                opacity: 0.4,
                fontSize: 16,
              }}
            >
              the room is empty. come back at 3.
            </div>
          )}
        </>
      )}
    </div>
  );
}
