import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  BellRing,
  Check,
  ChevronDown,
  CircleHelp,
  CloudRain,
  LockKeyhole,
  MapPin,
  Minus,
  Plus,
  Satellite,
  ShieldCheck,
  Sprout,
  ThermometerSun,
} from "lucide-react";
import geopulseLogo from "@/assets/geopulse-logo.png";

type DemoStep = "explore" | "layers" | "alerts";
type SamplePlace = "ghana" | "lake-victoria";
type SampleLayer = "vegetation" | "rainfall" | "temperature";
type SampleAlert = "vegetation" | "rainfall";

const steps: { id: DemoStep; number: string; label: string; description: string }[] = [
  { id: "explore", number: "01", label: "Explore a place", description: "Choose an example location" },
  { id: "layers", number: "02", label: "Change the lens", description: "See what map layers do" },
  { id: "alerts", number: "03", label: "Follow a signal", description: "Preview the alert workflow" },
];

const layerDetails: Record<SampleLayer, { label: string; short: string; Icon: typeof Sprout; color: string; text: string }> = {
  vegetation: {
    label: "Vegetation",
    short: "NDVI",
    Icon: Sprout,
    color: "#7ddc9a",
    text: "Vegetation layers help you explore greenness patterns from satellite imagery.",
  },
  rainfall: {
    label: "Rainfall",
    short: "Precipitation",
    Icon: CloudRain,
    color: "#73b7ff",
    text: "Rainfall layers add precipitation context to an area you are monitoring.",
  },
  temperature: {
    label: "Temperature",
    short: "Land surface",
    Icon: ThermometerSun,
    color: "#ffae77",
    text: "Temperature layers show land-surface heat patterns across the map.",
  },
};

const placeDetails: Record<SamplePlace, { name: string; region: string; marker: [number, number] }> = {
  ghana: { name: "Ghana", region: "West Africa", marker: [348, 270] },
  "lake-victoria": { name: "Lake Victoria", region: "East Africa", marker: [474, 326] },
};

function AfricaMap({
  place,
  layer,
  zoom,
  onSelectPlace,
  onZoom,
}: {
  place: SamplePlace;
  layer: SampleLayer;
  zoom: number;
  onSelectPlace: (next: SamplePlace) => void;
  onZoom: (next: number) => void;
}) {
  const activePlace = placeDetails[place];
  const layerColor = layerDetails[layer].color;

  return (
    <div className="relative min-h-[360px] flex-1 overflow-hidden rounded-xl border border-white/10 bg-[#071420] sm:min-h-[470px]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_52%_50%,rgba(27,88,103,0.3),transparent_65%)]" />
      <div className="absolute left-4 top-4 z-10 flex items-center gap-2 rounded-lg border border-white/10 bg-[#0b1824]/90 px-3 py-2 text-xs text-white/75 backdrop-blur">
        <span className="h-2 w-2 rounded-full bg-emerald-400" />
        SAMPLE EXPLORER
      </div>
      <div className="absolute right-4 top-4 z-10 flex flex-col overflow-hidden rounded-lg border border-white/10 bg-[#0b1824]/90">
        <button
          type="button"
          onClick={() => onZoom(Math.min(1.5, zoom + 0.1))}
          className="p-2.5 text-white/70 hover:bg-white/10 hover:text-white"
          aria-label="Zoom in"
        >
          <Plus className="h-4 w-4" />
        </button>
        <div className="h-px bg-white/10" />
        <button
          type="button"
          onClick={() => onZoom(Math.max(0.8, zoom - 0.1))}
          className="p-2.5 text-white/70 hover:bg-white/10 hover:text-white"
          aria-label="Zoom out"
        >
          <Minus className="h-4 w-4" />
        </button>
      </div>

      <svg
        viewBox="0 0 760 540"
        role="img"
        aria-label={`Illustrative map of Africa highlighting ${activePlace.name}`}
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <pattern id="demo-grid" width="38" height="38" patternUnits="userSpaceOnUse">
            <path d="M 38 0 L 0 0 0 38" fill="none" stroke="#92b9c3" strokeOpacity=".07" strokeWidth="1" />
          </pattern>
          <radialGradient id="demo-glow">
            <stop offset="0%" stopColor={layerColor} stopOpacity=".35" />
            <stop offset="100%" stopColor={layerColor} stopOpacity="0" />
          </radialGradient>
          <filter id="demo-blur">
            <feGaussianBlur stdDeviation="22" />
          </filter>
        </defs>
        <rect width="760" height="540" fill="url(#demo-grid)" />
        <g opacity=".28" stroke="#75a3ad" strokeWidth="1" fill="none">
          <path d="M0 135H760M0 270H760M0 405H760" />
          <path d="M190 0V540M380 0V540M570 0V540" />
        </g>
        <g transform={`translate(${380 * (1 - zoom)},${270 * (1 - zoom)}) scale(${zoom})`}>
          <path
            d="M297 70 332 47 367 55 394 43 427 59 452 54 484 75 510 80 526 104 548 118 553 142 540 158 552 178 539 198 527 222 510 231 501 252 489 265 486 294 470 315 461 350 448 376 440 401 427 422 420 450 406 477 390 459 383 431 372 409 363 386 349 369 340 345 328 327 312 308 303 284 286 268 273 252 260 231 247 218 231 197 220 181 225 160 239 145 242 125 259 108 272 91Z"
            fill="#143d44"
            stroke="#76a8a6"
            strokeOpacity=".65"
            strokeWidth="2"
          />
          <path
            d="M252 151 285 160 304 179 322 194 340 207 359 222 380 234 399 244 422 258 446 269 472 282 495 291M277 215 302 226 319 243 336 257 353 274 369 296 391 311 416 320M312 276 332 288 345 310 352 333 372 350 394 364M368 113 385 130 402 145 427 154 448 168 473 178M436 211 461 220 484 236"
            fill="none"
            stroke="#a3c2b9"
            strokeOpacity=".25"
            strokeWidth="1"
          />
          <path d="m532 365 19 23 10 34-8 43-12 30-10-24 2-38-8-35Z" fill="#143d44" stroke="#76a8a6" strokeOpacity=".55" />

          <circle cx={activePlace.marker[0]} cy={activePlace.marker[1]} r="72" fill="url(#demo-glow)" filter="url(#demo-blur)" />
          <circle cx={activePlace.marker[0]} cy={activePlace.marker[1]} r="28" fill={layerColor} fillOpacity=".14" stroke={layerColor} strokeOpacity=".65" />
          <circle cx={activePlace.marker[0]} cy={activePlace.marker[1]} r="13" fill={layerColor} fillOpacity=".18" stroke={layerColor} strokeWidth="1.5" />
          <circle cx={activePlace.marker[0]} cy={activePlace.marker[1]} r="5" fill={layerColor} />

          <g className="cursor-pointer" onClick={() => onSelectPlace("ghana")} role="button" aria-label="Select Ghana sample" tabIndex={0} onKeyDown={(event) => event.key === "Enter" && onSelectPlace("ghana")}>
            <circle cx="348" cy="270" r="20" fill="transparent" />
            <text x="365" y="267" fill="#e7f2ef" fontSize="13">Ghana</text>
            <text x="365" y="284" fill="#9bb6b8" fontSize="10">West Africa</text>
          </g>
          <g className="cursor-pointer" onClick={() => onSelectPlace("lake-victoria")} role="button" aria-label="Select Lake Victoria sample" tabIndex={0} onKeyDown={(event) => event.key === "Enter" && onSelectPlace("lake-victoria")}>
            <circle cx="474" cy="326" r="20" fill="transparent" />
            <text x="493" y="324" fill="#e7f2ef" fontSize="13">Lake Victoria</text>
            <text x="493" y="341" fill="#9bb6b8" fontSize="10">East Africa</text>
          </g>
        </g>
      </svg>

      <div className="absolute bottom-4 left-4 z-10 rounded-lg border border-white/10 bg-[#0b1824]/90 px-3 py-2 backdrop-blur">
        <p className="flex items-center gap-1.5 text-xs font-medium text-white">
          <MapPin className="h-3.5 w-3.5 text-brand" />
          {activePlace.name} <span className="font-normal text-white/45">· {activePlace.region}</span>
        </p>
        <p className="mt-1 text-[10px] text-white/40">Illustrative sample map · not live imagery</p>
      </div>
      <div className="absolute bottom-4 right-4 z-10 rounded-md border border-white/10 bg-[#0b1824]/80 px-2.5 py-1.5 text-[10px] text-white/45">
        {layerDetails[layer].short} layer preview
      </div>
    </div>
  );
}

export default function GuestDemo() {
  const [activeStep, setActiveStep] = useState<DemoStep>("explore");
  const [place, setPlace] = useState<SamplePlace>("ghana");
  const [layer, setLayer] = useState<SampleLayer>("vegetation");
  const [alertType, setAlertType] = useState<SampleAlert>("vegetation");
  const [zoom, setZoom] = useState(1);
  const currentPlace = placeDetails[place];
  const currentLayer = layerDetails[layer];
  const selectedAlert = layerDetails[alertType];

  return (
    <div className="min-h-screen bg-[#080e18] text-white">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/[0.08] bg-[#080e18]/95 px-4 backdrop-blur-xl sm:px-7">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={geopulseLogo} className="h-8 w-8 rounded-md" alt="" />
          <span className="text-sm font-semibold">GeoPulse</span>
          <span className="ml-1 rounded-full border border-brand/25 bg-brand/10 px-2 py-1 text-[10px] font-medium text-brand">
            Interactive demo
          </span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-4">
          <span className="hidden items-center gap-1.5 text-xs text-white/40 sm:flex">
            <ShieldCheck className="h-3.5 w-3.5" /> No account needed to explore
          </span>
          <Link
            to="/auth?tab=signup"
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500 sm:px-4 sm:text-sm"
          >
            Create account <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8">
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand">
              <Satellite className="h-3.5 w-3.5" /> Your first field mission
            </p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">See how GeoPulse works</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/50">
              Follow a short, hands-on tour. Change the sample location, switch map layers, and see how monitoring alerts are organized.
            </p>
          </div>
          <p className="flex items-center gap-2 text-xs text-white/35">
            <CircleHelp className="h-4 w-4" /> Sample walkthrough · not a live analysis
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[230px_minmax(0,1fr)_300px]">
          <nav aria-label="Demo steps" className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-2 xl:self-start">
            {steps.map((step) => {
              const isActive = activeStep === step.id;
              const completed = steps.findIndex(({ id }) => id === activeStep) > steps.findIndex(({ id }) => id === step.id);
              return (
                <button
                  type="button"
                  key={step.id}
                  onClick={() => setActiveStep(step.id)}
                  aria-current={isActive ? "step" : undefined}
                  className={`mb-1 flex w-full items-start gap-3 rounded-lg px-3 py-3 text-left transition-colors last:mb-0 ${
                    isActive ? "bg-brand/10 ring-1 ring-brand/25" : "hover:bg-white/[0.04]"
                  }`}
                >
                  <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                    isActive ? "bg-brand text-white" : completed ? "bg-emerald-400/15 text-emerald-300" : "bg-white/[0.06] text-white/40"
                  }`}>
                    {completed ? <Check className="h-3.5 w-3.5" /> : step.number}
                  </span>
                  <span>
                    <span className={`block text-xs font-medium ${isActive ? "text-white" : "text-white/65"}`}>{step.label}</span>
                    <span className="mt-1 block text-[10px] leading-relaxed text-white/35">{step.description}</span>
                  </span>
                </button>
              );
            })}
          </nav>

          <section aria-label="Interactive sample map" className="flex min-w-0 flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-medium text-white">
                  {activeStep === "explore" && "1. Choose an example location"}
                  {activeStep === "layers" && "2. Change the map layer"}
                  {activeStep === "alerts" && "3. Preview a monitoring alert"}
                </h2>
                <p className="mt-1 text-[11px] text-white/40">
                  {activeStep === "explore" && "Select either highlighted place to update the map."}
                  {activeStep === "layers" && "Switch the layer to see how different signals are visualized."}
                  {activeStep === "alerts" && "Choose a signal to preview how an alert rule is configured."}
                </p>
              </div>
              {activeStep === "explore" && (
                <div className="flex items-center gap-1.5">
                  {(["ghana", "lake-victoria"] as SamplePlace[]).map((sample) => (
                    <button
                      type="button"
                      key={sample}
                      onClick={() => setPlace(sample)}
                      className={`rounded-md border px-2.5 py-1.5 text-[10px] transition-colors ${
                        sample === place ? "border-brand/40 bg-brand/10 text-brand" : "border-white/10 text-white/55 hover:bg-white/[0.05]"
                      }`}
                    >
                      {placeDetails[sample].name}
                    </button>
                  ))}
                </div>
              )}
              {activeStep === "layers" && (
                <div className="flex items-center gap-1.5">
                  {(Object.keys(layerDetails) as SampleLayer[]).map((sampleLayer) => {
                    const { label, Icon } = layerDetails[sampleLayer];
                    return (
                      <button
                        type="button"
                        key={sampleLayer}
                        onClick={() => setLayer(sampleLayer)}
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[10px] transition-colors ${
                          sampleLayer === layer ? "border-brand/40 bg-brand/10 text-brand" : "border-white/10 text-white/55 hover:bg-white/[0.05]"
                        }`}
                      >
                        <Icon className="h-3 w-3" /> {label}
                      </button>
                    );
                  })}
                </div>
              )}
              {activeStep === "alerts" && (
                <div className="relative">
                  <select
                    value={alertType}
                    onChange={(event) => setAlertType(event.target.value as SampleAlert)}
                    aria-label="Choose sample alert signal"
                    className="appearance-none rounded-md border border-white/10 bg-[#101a28] py-1.5 pl-2.5 pr-7 text-[10px] text-white/75 outline-none focus:border-brand/50"
                  >
                    <option value="vegetation">Vegetation change</option>
                    <option value="rainfall">Rainfall threshold</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-white/45" />
                </div>
              )}
            </div>

            <AfricaMap place={place} layer={layer} zoom={zoom} onSelectPlace={setPlace} onZoom={setZoom} />
          </section>

          <aside className="flex flex-col gap-3 md:col-start-2 xl:col-start-auto">
            {activeStep === "explore" && (
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-white/35">Selected sample</p>
                <div className="mt-3 flex items-start gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/10 text-brand">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium">{currentPlace.name}</h3>
                    <p className="mt-1 text-xs text-white/45">{currentPlace.region}</p>
                  </div>
                </div>
                <p className="mt-4 border-t border-white/[0.07] pt-3 text-xs leading-relaxed text-white/50">
                  GeoPulse lets you focus on a region before exploring environmental layers and monitoring workflows.
                </p>
              </div>
            )}

            {activeStep === "layers" && (
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-white/35">Map layer</p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ backgroundColor: `${currentLayer.color}18`, color: currentLayer.color }}>
                    <currentLayer.Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium">{currentLayer.label}</h3>
                    <p className="mt-1 text-xs text-white/45">{currentLayer.short}</p>
                  </div>
                </div>
                <p className="mt-4 border-t border-white/[0.07] pt-3 text-xs leading-relaxed text-white/50">{currentLayer.text}</p>
              </div>
            )}

            {activeStep === "alerts" && (
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-white/35">Example alert rule</p>
                  <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-2 py-1 text-[9px] font-medium text-amber-200">PREVIEW</span>
                </div>
                <div className="mt-3 flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-300/10 text-amber-200">
                    <BellRing className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium">{selectedAlert.label} watch</h3>
                    <p className="mt-1 text-xs leading-relaxed text-white/45">Notify me when this signal crosses my chosen threshold.</p>
                  </div>
                </div>
                <div className="mt-4 space-y-2 border-t border-white/[0.07] pt-3 text-[11px] text-white/50">
                  <p className="flex items-center justify-between"><span>Area</span><span className="text-white/75">{currentPlace.name}</span></p>
                  <p className="flex items-center justify-between"><span>Signal</span><span className="text-white/75">{selectedAlert.label}</span></p>
                  <p className="flex items-center justify-between"><span>Rule status</span><span className="text-amber-200">Example only</span></p>
                </div>
                <p className="mt-3 text-[10px] leading-relaxed text-white/35">
                  This is a sample workflow, not an observed event or a real alert.
                </p>
              </div>
            )}

            <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-white/75">
                <LockKeyhole className="h-3.5 w-3.5 text-brand" /> What needs an account?
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-white/45">
                Run live satellite analysis, configure real alerts, save results, and create reports in your own workspace.
              </p>
              <Link to="/auth?tab=signup" className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-blue-300">
                Create a free account <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </aside>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] px-4 py-3">
          <p className="text-xs text-white/45">
            <span className="font-medium text-white/70">A guided sample, not a live analysis.</span> No real satellite measurements or alerts are generated here.
          </p>
          <div className="flex items-center gap-2">
            {activeStep !== "explore" && (
              <button
                type="button"
                onClick={() => setActiveStep(activeStep === "alerts" ? "layers" : "explore")}
                className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-white/65 transition-colors hover:bg-white/[0.05]"
              >
                Back
              </button>
            )}
            {activeStep !== "alerts" ? (
              <button
                type="button"
                onClick={() => setActiveStep(activeStep === "explore" ? "layers" : "alerts")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
              >
                Next step <ArrowDown className="h-3.5 w-3.5" />
              </button>
            ) : (
              <Link
                to="/auth?tab=signup"
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
              >
                Start your own analysis <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
