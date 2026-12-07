import { memo, type CSSProperties } from "react";
import { r2, seededRandom } from "@/lib/seeded-random";

const TOTAL = 26;
const MOBILE_COUNT = 14;

const rand = seededRandom(1402);
const petals = Array.from({ length: TOTAL }, (_, i) => {
  const dur = r2(18 + rand() * 16); // 18–34s
  return {
    left: r2(rand() * 100),
    size: r2(9 + rand() * 9),
    dur,
    delay: r2(-rand() * dur), // negative: the screen is already full on load
    drift: r2((rand() - 0.5) * 120),
    blur: rand() < 0.3,
    opacity: r2(0.65 + rand() * 0.35),
    mobileHidden: i >= MOBILE_COUNT,
  };
});

/** Pure-CSS falling cherry petals (transform-only animations). */
function PetalsLayer() {
  return (
    <div className="petal-layer pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {petals.map((p, i) => (
        <span
          key={i}
          className={`petal-fall ${p.mobileHidden ? "max-sm:hidden" : ""}`}
          style={
            {
              left: `${p.left}%`,
              opacity: p.opacity,
              filter: p.blur ? "blur(1.6px)" : undefined,
              "--dur": `${p.dur}s`,
              "--delay": `${p.delay}s`,
              "--drift": `${p.drift}px`,
              "--size": `${p.size}px`,
            } as CSSProperties
          }
        >
          <span className="petal-sway block">
            <span className="petal-shape" />
          </span>
        </span>
      ))}
    </div>
  );
}

export const Petals = memo(PetalsLayer);
