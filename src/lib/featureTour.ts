export const FEATURE_TOUR_EVENT = "geopulse:feature-tour";

export function startFeatureTour() {
  window.dispatchEvent(new Event(FEATURE_TOUR_EVENT));
}
