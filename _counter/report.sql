/* UTC totals. Exclude one labelled smoke test made before the website launch. */
WITH daily AS (
 SELECT day, source, event, total - CASE
   WHEN day='2026-12-25' AND source='cyfertek' AND event='visit' THEN 1 ELSE 0 END AS n
 FROM counts
)
SELECT day, source,
 sum(CASE WHEN event='visit' THEN n ELSE 0 END) AS landing_views,
 sum(CASE WHEN event='ios' THEN n ELSE 0 END) AS ios_clicks,
 sum(CASE WHEN event='android' THEN n ELSE 0 END) AS android_clicks,
 sum(CASE WHEN event='home_ios' THEN n ELSE 0 END) AS homepage_ios,
 sum(CASE WHEN event='home_android' THEN n ELSE 0 END) AS homepage_android
FROM daily WHERE n > 0 GROUP BY day, source ORDER BY day DESC, source;
