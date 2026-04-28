/** @jsxRuntime automatic */
/** @jsxImportSource react */

// JSX layout for the OG image, rendered by satori in scripts/build-og.ts.
// Mirrors the original public/og-image.svg composition: dark vignette,
// crescent moon top-right, starfield, "3:47 AM", accent rule, two-line
// italic subtitle, and the monospace footer caption.

const GOLD = "#d9c78a";
const GOLD_BRIGHT = "#e8dba8";
const FG = "#e8ecf0";

const STARS: Array<{ x: number; y: number; r: number; o: number }> = [
  { x: 80, y: 90, r: 1.2, o: 0.85 },
  { x: 155, y: 180, r: 0.9, o: 0.55 },
  { x: 240, y: 60, r: 1.4, o: 0.9 },
  { x: 310, y: 220, r: 0.8, o: 0.5 },
  { x: 420, y: 120, r: 1.1, o: 0.75 },
  { x: 510, y: 40, r: 0.9, o: 0.6 },
  { x: 585, y: 190, r: 1.3, o: 0.8 },
  { x: 680, y: 95, r: 0.7, o: 0.45 },
  { x: 770, y: 240, r: 1.0, o: 0.65 },
  { x: 860, y: 55, r: 1.2, o: 0.8 },
  { x: 1090, y: 240, r: 0.9, o: 0.55 },
  { x: 1140, y: 80, r: 1.1, o: 0.7 },
  { x: 55, y: 320, r: 0.8, o: 0.45 },
  { x: 200, y: 380, r: 1.0, o: 0.6 },
  { x: 360, y: 430, r: 0.7, o: 0.4 },
  { x: 490, y: 540, r: 0.9, o: 0.5 },
  { x: 640, y: 500, r: 1.1, o: 0.65 },
  { x: 820, y: 430, r: 0.8, o: 0.45 },
  { x: 950, y: 540, r: 1.0, o: 0.6 },
  { x: 1080, y: 430, r: 0.9, o: 0.5 },
  { x: 1160, y: 360, r: 1.2, o: 0.7 },
  { x: 120, y: 490, r: 0.7, o: 0.4 },
  { x: 270, y: 560, r: 1.0, o: 0.55 },
  { x: 730, y: 580, r: 0.8, o: 0.45 },
];

// Two L-shaped strokes per corner. Stroke length 30, weight 1.
function CornerMarks() {
  const marks = [
    { top: 40, left: 40, hRot: 0, vRot: 0 },     // top-left
    { top: 40, right: 40, hRot: 0, vRot: 0 },    // top-right
    { bottom: 40, left: 40, hRot: 0, vRot: 0 },  // bottom-left
    { bottom: 40, right: 40, hRot: 0, vRot: 0 }, // bottom-right
  ];
  return (
    <>
      {marks.map((m, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: 30,
            height: 30,
            opacity: 0.25,
            display: "flex",
            ...m,
          }}
        >
          {/* horizontal arm */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: 30,
              height: 1,
              background: GOLD,
            }}
          />
          {/* vertical arm */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: 1,
              height: 30,
              background: GOLD,
            }}
          />
        </div>
      ))}
    </>
  );
}

export function OgImage() {
  return (
    <div
      style={{
        width: 1200,
        height: 630,
        display: "flex",
        position: "relative",
        backgroundImage:
          "radial-gradient(circle at 50% 40%, #0e1320 0%, #05070d 100%)",
        fontFamily: "EB Garamond",
      }}
    >
      {/* Moon glow halo */}
      <div
        style={{
          position: "absolute",
          top: -100,
          left: 780,
          width: 440,
          height: 440,
          borderRadius: 220,
          backgroundImage:
            "radial-gradient(circle, rgba(217,199,138,0.35) 0%, rgba(217,199,138,0.08) 40%, rgba(217,199,138,0) 70%)",
          display: "flex",
        }}
      />
      {/* Moon body */}
      <div
        style={{
          position: "absolute",
          top: 82,
          left: 962,
          width: 76,
          height: 76,
          borderRadius: 38,
          background: GOLD_BRIGHT,
          opacity: 0.85,
          display: "flex",
        }}
      />
      {/* Moon shadow (offset to make crescent) */}
      <div
        style={{
          position: "absolute",
          top: 72,
          left: 950,
          width: 76,
          height: 76,
          borderRadius: 38,
          background: "#0a0d14",
          opacity: 0.55,
          display: "flex",
        }}
      />

      {/* Starfield */}
      {STARS.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: s.y - s.r,
            left: s.x - s.r,
            width: s.r * 2,
            height: s.r * 2,
            borderRadius: s.r,
            background: FG,
            opacity: s.o,
            display: "flex",
          }}
        />
      ))}

      {/* Time + AM, baseline-aligned */}
      <div
        style={{
          position: "absolute",
          top: 110,
          left: 0,
          width: 1200,
          display: "flex",
          justifyContent: "center",
          alignItems: "baseline",
        }}
      >
        <span
          style={{
            fontFamily: "JetBrains Mono",
            fontWeight: 300,
            fontSize: 170,
            color: FG,
            letterSpacing: -3,
            lineHeight: 1,
          }}
        >
          3:47
        </span>
        <span
          style={{
            fontFamily: "EB Garamond",
            fontStyle: "italic",
            fontSize: 56,
            color: GOLD,
            opacity: 0.85,
            marginLeft: 20,
            lineHeight: 1,
          }}
        >
          AM
        </span>
      </div>

      {/* Accent rule */}
      <div
        style={{
          position: "absolute",
          top: 300,
          left: 450,
          width: 300,
          height: 1,
          backgroundImage:
            "linear-gradient(to right, rgba(217,199,138,0) 0%, rgba(217,199,138,0.55) 50%, rgba(217,199,138,0) 100%)",
          display: "flex",
        }}
      />

      {/* Subtitle, two lines, centered */}
      <div
        style={{
          position: "absolute",
          top: 340,
          left: 0,
          width: 1200,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          fontFamily: "EB Garamond",
          fontStyle: "italic",
          fontSize: 42,
          color: FG,
          opacity: 0.92,
          lineHeight: 1.3,
        }}
      >
        <div style={{ display: "flex" }}>between three and five in the morning,</div>
        <div style={{ display: "flex", marginTop: 12 }}>
          anyone can leave a thought here.
        </div>
      </div>

      {/* Footer caption (restored from eb1946e) */}
      <div
        style={{
          position: "absolute",
          top: 535,
          left: 0,
          width: 1200,
          display: "flex",
          justifyContent: "center",
          fontFamily: "JetBrains Mono",
          fontWeight: 400,
          fontSize: 13,
          color: GOLD,
          opacity: 0.55,
          letterSpacing: 4,
        }}
      >
        IN THE DAY, THE DOOR IS LOCKED
      </div>

      <CornerMarks />
    </div>
  );
}
