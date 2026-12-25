/* Cyfertek homepage only. Excludes deployment checks. UTC totals, including repeat clicks. */
SELECT day, destination, total
FROM clicks WHERE destination <> 'check'
ORDER BY day DESC, destination;
