import { LoaderController } from "./LoaderController";

// The logo is cut into a 5×5 puzzle (21 pieces — light enough for cheap phones). Each piece flies in from somewhere off to the
// side, spins into place and the flower assembles itself. Only transform/opacity
// animate, so it stays smooth on cheap phones. Pieces that would be empty are skipped.
const N = 5;
const PIECES = [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23];
// Small deterministic "random" so the server always renders the same thing.
const rand = (i: number, k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

const WORD: [string, string][] = [...[..."chaltu"].map((ch): [string, string] => [ch, "#562a4b"]), ...[..."care"].map((ch): [string, string] => [ch, "#d6786e"])];

/**
 * Opening screen, rendered in the HTML so it shows instantly.
 * Shown once per visit (sessionStorage) and never longer than ~2s.
 */
export function Loader({ tagline, label }: { tagline: string; label: string }) {
  return (
    <>
      <div id="loader" role="status" aria-label={label} className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-canvas">
        <div className="dot-field absolute inset-0 opacity-60" />
        <div className="relative flex flex-col items-center">
          <div className="assemble relative" style={{ width: "min(68vw, 340px)", height: "min(68vw, 340px)" }}>
            {/* burst rings once the logo is complete */}
            <span className="assemble-ring absolute inset-[-6%] rounded-full border-[3px] border-coral-300" />
            <span className="assemble-ring absolute inset-[-6%] rounded-full border-[3px] border-sage-400" style={{ animationDelay: "1.05s" }} />
            {PIECES.map((p, i) => {
              const r = Math.floor(p / N), c = p % N;
              const ang = rand(i, 1) * Math.PI * 2, dist = 55 + rand(i, 2) * 45; // vmin
              return (
                <i key={p} className="piece absolute"
                  style={{
                    left: `${(c * 100) / N}%`, top: `${(r * 100) / N}%`, width: `${100 / N + 0.4}%`, height: `${100 / N + 0.4}%`,
                    backgroundPosition: `${(c * 100) / (N - 1)}% ${(r * 100) / (N - 1)}%`,
                    "--x": `${(Math.cos(ang) * dist).toFixed(1)}vmin`, "--y": `${(Math.sin(ang) * dist).toFixed(1)}vmin`,
                    "--r": `${Math.round((rand(i, 3) - 0.5) * 540)}deg`, "--d": `${Math.round(rand(i, 4) * 300)}ms`,
                  } as React.CSSProperties} />
              );
            })}
          </div>
          <p className="mt-8 flex text-[clamp(2.4rem,11vw,4rem)] leading-none font-extrabold tracking-tight lowercase" aria-hidden>
            {WORD.map(([ch, color], i) => (
              <span key={i} className="overflow-hidden pb-1"><span className="loader-letter inline-block" style={{ color, "--d": `${850 + i * 40}ms` } as React.CSSProperties}>{ch}</span></span>
            ))}
          </p>
          <p className="mt-2 overflow-hidden text-xs font-bold tracking-[0.3em] text-muted uppercase">
            <span className="loader-letter inline-block" style={{ "--d": "1250ms" } as React.CSSProperties}>{tagline}</span>
          </p>
        </div>
      </div>
      <LoaderController />
    </>
  );
}

/** Runs before paint: if the loader was already shown this visit, hide it immediately. */
export const loaderScript = `try{if(sessionStorage.getItem('cc-seen'))document.documentElement.setAttribute('data-seen','')}catch(e){}`;
