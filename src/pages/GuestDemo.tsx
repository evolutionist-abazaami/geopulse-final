import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock3, LockKeyhole, Satellite } from "lucide-react";
import MapLibreMap from "@/components/MapLibreMap";
import geopulseLogo from "@/assets/geopulse-logo.png";

const DEMO_DURATION_MS = 10 * 60 * 1000;
const DEMO_STARTED_AT_KEY = "geopulse-guest-demo-started-at";

function getDemoStartTime() {
  const storedStartTime = Number(localStorage.getItem(DEMO_STARTED_AT_KEY));
  if (Number.isFinite(storedStartTime) && storedStartTime > 0) return storedStartTime;

  const startedAt = Date.now();
  localStorage.setItem(DEMO_STARTED_AT_KEY, String(startedAt));
  return startedAt;
}

export default function GuestDemo() {
  const [startedAt] = useState(getDemoStartTime);
  const [remainingMs, setRemainingMs] = useState(() =>
    Math.max(0, DEMO_DURATION_MS - (Date.now() - startedAt))
  );
  const expired = remainingMs === 0;

  useEffect(() => {
    const updateRemaining = () => {
      setRemainingMs(Math.max(0, DEMO_DURATION_MS - (Date.now() - startedAt)));
    };
    updateRemaining();
    const intervalId = window.setInterval(updateRemaining, 1000);
    return () => window.clearInterval(intervalId);
  }, [startedAt]);

  const minutes = Math.floor(remainingMs / 60_000);
  const seconds = Math.floor((remainingMs % 60_000) / 1000);

  return (
    <main className="relative h-screen overflow-hidden bg-background">
      {!expired && (
        <MapLibreMap
          center={[5.5, 20]}
          zoom={3.2}
          className="h-full w-full"
        />
      )}

      <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between border-b border-border bg-background/90 px-4 py-3 backdrop-blur-md sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={geopulseLogo} className="h-8 w-8 rounded-md" alt="" />
          <span className="text-sm font-semibold text-foreground">GeoPulse</span>
          <span className="rounded-full border border-brand/30 bg-brand/10 px-2 py-0.5 text-[11px] font-medium text-brand">
            Guest demo
          </span>
        </Link>
        <div className="flex items-center gap-3">
          {!expired && (
            <span className="flex items-center gap-1.5 text-xs tabular-nums text-muted-foreground" aria-live="polite">
              <Clock3 className="h-3.5 w-3.5" />
              {minutes}:{String(seconds).padStart(2, "0")} left
            </span>
          )}
          <Link to="/auth?tab=signup" className="text-sm font-medium text-brand hover:text-blue-500">
            Create account
          </Link>
        </div>
      </header>

      <aside className="absolute bottom-5 left-1/2 z-10 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-xl border border-border bg-background/95 p-4 shadow-xl backdrop-blur-md sm:bottom-8">
        {expired ? (
          <div className="text-center">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 text-brand">
              <LockKeyhole className="h-5 w-5" />
            </div>
            <h1 className="text-base font-semibold text-foreground">Your guest demo has ended</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Create a free account to continue exploring GeoPulse and unlock analysis tools.
            </p>
            <Link
              to="/auth?tab=signup"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
            >
              <Satellite className="h-4 w-4" />
              Create your free account
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-sm font-semibold text-foreground">Explore the map</h1>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Pan and zoom around Africa in this 10-minute preview. Satellite analysis, AI tools,
              alerts, exports, and saving results require an account.
            </p>
          </>
        )}
      </aside>
    </main>
  );
}
