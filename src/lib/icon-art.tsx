// 5x7 dot-matrix "A". The crossbar (row 3) is drawn in the accent colour.
const GLYPH = ["01110", "10001", "10001", "11111", "10001", "10001", "10001"];

/** Dot-matrix monogram used for the favicon and the Apple touch icon. */
export function IconArt({ size, radius }: { size: number; radius: number }) {
  const cell = (size * 0.74) / 7;
  const dot = cell * 0.88;

  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#09090a",
        borderRadius: radius,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        {GLYPH.map((row, y) => (
          <div key={y} style={{ display: "flex" }}>
            {row.split("").map((c, x) => (
              <div
                key={x}
                style={{
                  width: cell,
                  height: cell,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {c === "1" ? (
                  <div
                    style={{
                      width: dot,
                      height: dot,
                      borderRadius: dot,
                      background: y === 3 ? "#d6ff2e" : "#f5f5f0",
                    }}
                  />
                ) : null}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}