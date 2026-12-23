import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useMapContext } from "@/contexts/MapContext";
import type { LiveUserLocation } from "@/types/geospatial";

interface LiveLocationContextValue {
  location: LiveUserLocation | null;
  isSharingLocation: boolean;
  startSharingLocation: (onError: (message: string) => void) => void;
  stopSharingLocation: () => void;
}

const LiveLocationContext = createContext<LiveLocationContextValue | null>(null);

export function LiveLocationProvider({ children }: { children: ReactNode }) {
  const { setView } = useMapContext();
  const watchIdRef = useRef<number | null>(null);
  const locationRef = useRef<LiveUserLocation | null>(null);
  const [location, setLocation] = useState<LiveUserLocation | null>(null);
  const [isSharingLocation, setIsSharingLocation] = useState(false);

  const stopSharingLocation = useCallback(() => {
    if (watchIdRef.current !== null) {
      if (typeof navigator !== "undefined" && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      watchIdRef.current = null;
    }

    if (locationRef.current) {
      setView([locationRef.current.lat, locationRef.current.lng], 12);
    }
    locationRef.current = null;
    setLocation(null);
    setIsSharingLocation(false);
  }, [setView]);

  const startSharingLocation = useCallback((onError: (message: string) => void) => {
    if (watchIdRef.current !== null) return;
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      onError("This browser does not support live location.");
      return;
    }

    setIsSharingLocation(true);

    try {
      watchIdRef.current = navigator.geolocation.watchPosition(
        ({ coords }) => {
          if (
            !Number.isFinite(coords.latitude) ||
            !Number.isFinite(coords.longitude) ||
            !Number.isFinite(coords.accuracy) ||
            coords.latitude < -90 ||
            coords.latitude > 90 ||
            coords.longitude < -180 ||
            coords.longitude > 180 ||
            coords.accuracy < 0
          ) {
            console.error("Browser returned invalid live location coordinates.");
            stopSharingLocation();
            onError("GeoPulse received invalid location data. Sharing was stopped.");
            return;
          }

          const nextLocation = {
            lat: coords.latitude,
            lng: coords.longitude,
            accuracyMeters: coords.accuracy,
            capturedAt: new Date().toISOString(),
          };
          locationRef.current = nextLocation;
          setLocation(nextLocation);
        },
        (error) => {
          console.warn("Live location update failed:", error.message);
          stopSharingLocation();
          const message = error.code === 1
            ? "Location permission was denied. Allow location access in your browser and try again."
            : error.code === 2
              ? "Your current location is unavailable. Check your device location settings and try again."
              : "The location request timed out. Try sharing your location again.";
          onError(message);
        },
        { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 },
      );
    } catch (error) {
      console.error("Could not start live location sharing:", error);
      stopSharingLocation();
      onError("GeoPulse could not start live location sharing.");
    }
  }, [stopSharingLocation]);

  useEffect(() => () => {
    if (watchIdRef.current !== null && typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
  }, []);

  const value = useMemo<LiveLocationContextValue>(() => ({
    location,
    isSharingLocation,
    startSharingLocation,
    stopSharingLocation,
  }), [location, isSharingLocation, startSharingLocation, stopSharingLocation]);

  return <LiveLocationContext.Provider value={value}>{children}</LiveLocationContext.Provider>;
}

export function useLiveLocation() {
  const context = useContext(LiveLocationContext);
  if (!context) throw new Error("useLiveLocation must be used within a LiveLocationProvider");
  return context;
}
