import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { clamp01, onScrollFrame, viewportHeight } from "./scroll";

const loadScene = () => import("./JourneyScene");

export type SearchMap = { query: string; near: readonly string[] };
const JourneyScene = lazy(loadScene);

/** <head>'deki script 3D'ye karar verdiyse (html.journey-3d). */
const journeyOn = () => typeof document !== "undefined" && document.documentElement.classList.contains("journey-3d");

// Sahne paketini hydration'ı beklemeden indirmeye başla.
if (journeyOn()) void loadScene();

export type Chapter = { index: string; title: string; text: string };

/** Bölüm penceresi içinde yumuşak giriş/çıkış: [a, b] aralığında 0→1→0. */
function band(p: number, a: number, b: number, edge: number) {
  const fadeIn = a <= 0 ? 1 : clamp01((p - a) / edge);
  const fadeOut = b >= 1 ? 1 : clamp01((b - p) / edge);
  return Math.min(fadeIn, fadeOut);
}

/**
 * Hero + scroll'a bağlı kamera yolculuğu. 3D kapalıyken (prerender, hareketi
 * azaltma tercihi, WebGL yok) yalnızca sade hero görünür; bölüm metinleri gizlenir.
 */
export function CameraJourney({
  hero,
  chapters,
  scrollHint,
  searchMap,
}: {
  hero: ReactNode;
  chapters: Chapter[];
  scrollHint: string;
  searchMap: SearchMap;
}) {
  const section = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const bar = useRef<HTMLSpanElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const progress = useRef(0);
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(true);
  const slots = chapters.length + 1; // 0 = hero

  useEffect(() => {
    if (journeyOn()) setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled || !section.current) return;
    const el = section.current;
    const edge = 0.3 / slots;
    let lastSlot = -1;

    const stop = onScrollFrame(() => {
      const rect = el.getBoundingClientRect();
      const p = clamp01(-rect.top / (rect.height - viewportHeight()));
      progress.current = p;
      layers.current.forEach((layer, i) => {
        if (!layer) return;
        // Hero metni kamera ilerlemeden önce kaybolur (sahne ancak sonra açılır).
        const o = i === 0 ? clamp01((0.1 - p) / 0.05) : band(p, i / slots, (i + 1) / slots, edge);
        layer.style.opacity = o.toFixed(3);
        layer.style.transform = `translate3d(0, ${((1 - o) * (p * slots > i + 0.5 ? -32 : 32)).toFixed(1)}px, 0)`;
        layer.style.visibility = o < 0.01 ? "hidden" : "visible";
      });
      if (bar.current) bar.current.style.transform = `scaleX(${p.toFixed(4)})`;
      const slot = Math.min(slots - 1, Math.floor(p * slots));
      if (slot !== lastSlot && counter.current) {
        lastSlot = slot;
        counter.current.textContent = `${String(slot).padStart(2, "0")} / ${String(slots - 1).padStart(2, "0")}`;
      }
    });

    // Bölüm ekrandan çıkınca render döngüsünü durdur.
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => {
      stop();
      io.disconnect();
    };
  }, [enabled, slots]);

  return (
    <section ref={section} className="sp-journey" data-3d={enabled ? "on" : "off"} style={{ "--slots": slots } as CSSProperties}>
      <div ref={sticky} className="sp-journey-sticky">
        {enabled && (
          <Suspense fallback={null}>
            <JourneyScene progress={progress} active={active} eventSource={sticky} searchMap={searchMap} chapters={chapters.length} />
          </Suspense>
        )}
        <div ref={(n) => void (layers.current[0] = n)} className="sp-journey-layer sp-hero sp-container">
          {hero}
          {/* İpucu ve sayaç her zaman HTML'de; 3D kapalıysa CSS gizler (ilk karede zıplamasın). */}
          <p className="sp-journey-hint" aria-hidden>
            {scrollHint} ↓
          </p>
        </div>
        {chapters.map((chapter, i) => (
          <div
            key={chapter.index}
            ref={(n) => void (layers.current[i + 1] = n)}
            className="sp-journey-layer sp-journey-chapter sp-container"
            data-side={i % 2 ? "left" : "right"}
          >
            <div className="sp-journey-card">
              <p className="sp-eyebrow mb-4">{chapter.index}</p>
              <h2 className="sp-h1 mb-6">{chapter.title}</h2>
              <p className="sp-lead">{chapter.text}</p>
            </div>
          </div>
        ))}
        <div className="sp-journey-progress sp-container" aria-hidden>
          <span ref={counter} className="sp-journey-counter">
            00 / {String(slots - 1).padStart(2, "0")}
          </span>
          <span className="sp-journey-track">
            <span ref={bar} className="sp-journey-bar" />
          </span>
        </div>
      </div>
    </section>
  );
}
