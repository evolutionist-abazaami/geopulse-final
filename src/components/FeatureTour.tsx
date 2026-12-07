import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleHelp,
  Download,
  FileText,
  Layers3,
  Map,
  Search,
  ShieldAlert,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { FEATURE_TOUR_EVENT } from "@/lib/featureTour";

type TourStep = {
  target?: string;
  eyebrow: string;
  title: string;
  description: string;
  tip: string;
  icon: LucideIcon;
};

const TOUR_STEPS: TourStep[] = [
  {
    eyebrow: "Your GeoPulse field guide",
    title: "A whole continent, one clear view.",
    description: "This is your environmental intelligence workspace. We’ll take a quick tour of the tools that turn a place on the map into useful insight.",
    tip: "Your map is always the starting point. You can pan and zoom at any time.",
    icon: Map,
  },
  {
    target: "nav-map",
    eyebrow: "Stop 1 · Orient yourself",
    title: "Keep the map at the center.",
    description: "The Map button brings you back to your main workspace. Your map stays ready while you move between tools and reports.",
    tip: "Open the map whenever you want to start a new exploration.",
    icon: Map,
  },
  {
    target: "location-search",
    eyebrow: "Stop 2 · Find a place",
    title: "Go straight to the ground.",
    description: "Search for a country, town, river basin, or region. GeoPulse will fly to the location and show any available boundary.",
    tip: "Try a place name, then choose the matching result.",
    icon: Search,
  },
  {
    target: "nav-geowitness",
    eyebrow: "Stop 3 · Investigate",
    title: "Let the landscape tell its story.",
    description: "GeoWitness lets you select an area and explore satellite-based environmental change for that region.",
    tip: "Choose GeoWitness, then select an area on the map to begin.",
    icon: Sparkles,
  },
  {
    target: "nav-early-warning",
    eyebrow: "Stop 4 · Keep watch",
    title: "Turn signals into early warnings.",
    description: "Review hazard alerts and set monitoring thresholds for the conditions and regions you care about.",
    tip: "Your active alerts are also summarized by the bell in the top bar.",
    icon: ShieldAlert,
  },
  {
    target: "nav-reports",
    eyebrow: "Stop 5 · Make it shareable",
    title: "Bring your findings together.",
    description: "Reports collect analysis results into a clearer brief you can review and share with your team.",
    tip: "Run an analysis first to build up results for your reports.",
    icon: FileText,
  },
  {
    target: "ai-assistant",
    eyebrow: "Stop 6 · Ask a question",
    title: "Meet your geospatial co-pilot.",
    description: "Open the AI assistant to ask questions about your work, explore environmental context, or get help deciding what to investigate next.",
    tip: "Give it a place and a question for the most useful answer.",
    icon: Sparkles,
  },
  {
    target: "map-layers",
    eyebrow: "Stop 7 · Change your lens",
    title: "See the map in a new light.",
    description: "Switch between available imagery layers and map views to surface vegetation, temperature, rainfall, and terrain patterns.",
    tip: "Layer availability and resolution can vary by date and location.",
    icon: Layers3,
  },
  {
    target: "map-export",
    eyebrow: "Stop 8 · Take the map with you",
    title: "Save a view for your workflow.",
    description: "Export the current map frame as a GeoTIFF when you need to bring it into another GIS tool.",
    tip: "The export reflects the map extent currently on screen.",
    icon: Download,
  },
  {
    target: "feature-tour-help",
    eyebrow: "Stop 9 · Your guide is always here",
    title: "Ready when you are.",
    description: "That’s the lay of the land. Your workspace is ready to explore, and you can replay this tour any time from the help button.",
    tip: "Start with a location, then follow the evidence.",
    icon: CircleHelp,
  },
];

type Spotlight = { top: number; left: number; width: number; height: number };

export function FeatureTour() {
  const [userId, setUserId] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [spotlight, setSpotlight] = useState<Spotlight | null>(null);
  const step = TOUR_STEPS[stepIndex];

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data, error }) => {
      if (error) {
        console.error("Could not load the current user for the feature tour:", error);
        return;
      }
      if (!active || !data.user) return;

      setUserId(data.user.id);
      if (!localStorage.getItem(`geopulse-feature-tour-complete:${data.user.id}`)) {
        setIsOpen(true);
      }
    });

    const handleStart = () => {
      setStepIndex(0);
      setIsOpen(true);
    };
    window.addEventListener(FEATURE_TOUR_EVENT, handleStart);
    return () => {
      active = false;
      window.removeEventListener(FEATURE_TOUR_EVENT, handleStart);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const target = step.target
      ? document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`)
      : null;

    if (!target) {
      setSpotlight(null);
      return;
    }

    const updateSpotlight = () => {
      const rect = target.getBoundingClientRect();
      setSpotlight({
        top: rect.top - 6,
        left: rect.left - 6,
        width: rect.width + 12,
        height: rect.height + 12,
      });
    };

    updateSpotlight();
    window.addEventListener("resize", updateSpotlight);
    window.addEventListener("scroll", updateSpotlight, true);
    return () => {
      window.removeEventListener("resize", updateSpotlight);
      window.removeEventListener("scroll", updateSpotlight, true);
    };
  }, [isOpen, step.target]);

  const finishTour = useCallback(() => {
    if (userId) localStorage.setItem(`geopulse-feature-tour-complete:${userId}`, "true");
    setIsOpen(false);
  }, [userId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") finishTour();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finishTour, isOpen]);

  if (!isOpen) return null;

  const cardWidth = Math.min(360, window.innerWidth - 32);
  const cardHeightEstimate = 270;
  const left = spotlight
    ? Math.max(16, Math.min(
      spotlight.left + spotlight.width / 2 - cardWidth / 2,
      window.innerWidth - cardWidth - 16
    ))
    : (window.innerWidth - cardWidth) / 2;
  const top = spotlight
    ? spotlight.top + spotlight.height + cardHeightEstimate + 20 < window.innerHeight
      ? spotlight.top + spotlight.height + 16
      : Math.max(16, spotlight.top - cardHeightEstimate - 16)
    : (window.innerHeight - cardHeightEstimate) / 2;
  const Icon = step.icon;

  return (
    <div className="fixed inset-0 z-[100] bg-transparent">
      {spotlight && (
        <div
          className="pointer-events-none fixed rounded-xl border-2 border-brand shadow-[0_0_0_9999px_rgba(2,6,23,0.78)] transition-all duration-300"
          style={{
            top: spotlight.top,
            left: spotlight.left,
            width: spotlight.width,
            height: spotlight.height,
          }}
        />
      )}
      {!spotlight && <div className="fixed inset-0 bg-slate-950/75" />}

      <motion.section
        role="dialog"
        aria-modal="true"
        aria-labelledby="feature-tour-title"
        aria-describedby="feature-tour-description"
        initial={{ opacity: 0, y: 12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22 }}
        className="fixed z-[101] max-h-[calc(100vh-2rem)] overflow-y-auto rounded-2xl border border-white/10 bg-[#0d1421] p-5 text-white shadow-2xl sm:p-6"
        style={{ top, left, width: cardWidth }}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand/30 bg-brand/10 text-brand">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand">
                {step.eyebrow}
              </p>
              <p className="mt-1 text-[11px] text-white/45">
                {stepIndex === 0 ? "A quick orientation" : `Field guide · ${stepIndex} of ${TOUR_STEPS.length - 1}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={finishTour}
            aria-label="Close feature tour"
            className="rounded-lg p-1.5 text-white/45 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-5 flex gap-1" aria-hidden="true">
          {TOUR_STEPS.slice(1).map((tourStep, index) => (
            <span
              key={tourStep.eyebrow}
              className={`h-1 flex-1 rounded-full transition-colors ${index + 1 <= stepIndex ? "bg-brand" : "bg-white/10"}`}
            />
          ))}
        </div>

        <h2 id="feature-tour-title" className="text-xl font-semibold leading-tight tracking-tight sm:text-[22px]">
          {step.title}
        </h2>
        <p id="feature-tour-description" className="mt-3 text-sm leading-relaxed text-white/65">
          {step.description}
        </p>
        <p className="mt-4 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs leading-relaxed text-white/55">
          <span className="mr-1.5 font-semibold text-brand">FIELD NOTE</span>
          {step.tip}
        </p>

        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={finishTour}
            className="text-xs font-medium text-white/45 transition-colors hover:text-white"
          >
            Skip tour
          </button>
          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={() => setStepIndex((current) => current - 1)}
                className="flex h-9 items-center gap-1 rounded-lg border border-white/10 px-3 text-xs font-medium text-white/70 transition-colors hover:bg-white/[0.06]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
            )}
            {stepIndex < TOUR_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStepIndex((current) => current + 1)}
                className="flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
              >
                {stepIndex === 0 ? "Start the tour" : "Next"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={finishTour}
                className="flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
              >
                Let’s explore
                <Check className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </motion.section>
    </div>
  );
}
