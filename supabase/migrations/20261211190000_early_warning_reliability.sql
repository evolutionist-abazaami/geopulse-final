ALTER TABLE public.monitoring_thresholds
ADD COLUMN is_triggered BOOLEAN NOT NULL DEFAULT false;

WITH duplicate_active_alerts AS (
  SELECT
    id,
    row_number() OVER (PARTITION BY threshold_id ORDER BY created_at DESC, id DESC) AS duplicate_rank
  FROM public.hazard_alerts
  WHERE threshold_id IS NOT NULL AND is_resolved = false
)
UPDATE public.hazard_alerts AS alert
SET is_resolved = true,
    resolved_at = COALESCE(alert.resolved_at, now())
FROM duplicate_active_alerts AS duplicate
WHERE duplicate.id = alert.id AND duplicate.duplicate_rank > 1;

UPDATE public.monitoring_thresholds AS threshold
SET is_triggered = true
WHERE EXISTS (
  SELECT 1
  FROM public.hazard_alerts AS alert
  WHERE alert.threshold_id = threshold.id
    AND alert.is_resolved = false
);

CREATE UNIQUE INDEX hazard_alerts_one_unresolved_per_threshold
ON public.hazard_alerts (threshold_id)
WHERE threshold_id IS NOT NULL AND is_resolved = false;
