import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { MapProvider } from "@/contexts/MapContext";
import { LiveLocationProvider } from "@/contexts/LiveLocationContext";
import { RightPanelProvider } from "@/contexts/RightPanelContext";
import { AppShell } from "@/layouts/AppShell";

const DemoRecorder = lazy(() => import("./components/DemoRecorder"));
const Home = lazy(() => import("./pages/Home"));
const GuestDemo = lazy(() => import("./pages/GuestDemo"));
const MapView = lazy(() => import("./pages/MapView"));
const ReportsPage = lazy(() => import("./pages/ReportsPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const EarlyWarningPage = lazy(() => import("./pages/EarlyWarningPage"));
const Auth = lazy(() => import("./pages/Auth"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const SharedReport = lazy(() => import("./pages/SharedReport"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

function RequireAuth({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [status, setStatus] = useState<"loading" | "signed-out" | "signed-in">("loading");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setStatus(session ? "signed-in" : "signed-out");
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setStatus(session ? "signed-in" : "signed-out");
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (status === "signed-out") navigate("/auth", { replace: true });
  }, [navigate, status]);

  if (status !== "signed-in") {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return children;
}

/**
 * `/` shows the marketing landing page (no shell chrome) for signed-out
 * visitors, and the map shell for signed-in ones - the shell's "map always
 * visible" mandate applies to the authenticated workspace, not the public
 * landing page.
 */
function RootRoute() {
  const [status, setStatus] = useState<"loading" | "signed-out" | "signed-in">("loading");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setStatus(session ? "signed-in" : "signed-out");
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setStatus(session ? "signed-in" : "signed-out");
    });
    return () => subscription.unsubscribe();
  }, []);

  if (status === "loading") {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (status === "signed-out") return <Home />;

  return (
    <AppShell>
      <MapView />
    </AppShell>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner position="bottom-right" />
      <BrowserRouter>
        <MapProvider>
          <LiveLocationProvider>
            <RightPanelProvider>
              <Suspense fallback={
                <div className="h-screen flex items-center justify-center bg-background">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              }>
                <Routes>
                  {/* Public routes - no shell */}
                  <Route path="/shared/:shareId" element={<SharedReport />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  <Route path="/demo" element={<GuestDemo />} />

                  {/* Map-centric shell */}
                  <Route path="/" element={<RootRoute />} />
                  <Route path="/reports" element={<RequireAuth><AppShell><ReportsPage /></AppShell></RequireAuth>} />
                  <Route path="/settings" element={<RequireAuth><AppShell><SettingsPage /></AppShell></RequireAuth>} />
                  <Route path="/early-warning" element={<RequireAuth><AppShell><EarlyWarningPage /></AppShell></RequireAuth>} />

                  {/* Retired routes - redirect so bookmarks don't 404 */}
                  <Route path="/dashboard" element={<Navigate to="/" replace />} />
                  <Route path="/analytics" element={<Navigate to="/" replace />} />
                  <Route path="/geowitness" element={<Navigate to="/" replace />} />
                  <Route path="/geosearch" element={<Navigate to="/" replace />} />

                  <Route path="*" element={<NotFound />} />
                </Routes>
                {import.meta.env.VITE_ENABLE_DEMO_RECORDER === "true" && <DemoRecorder />}
              </Suspense>
            </RightPanelProvider>
          </LiveLocationProvider>
        </MapProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
