// -----------------------------------------------------------------------------
// Filibus real-time feed (GTFS-Realtime, JSON rendering).
//
// The Filibus network (Chartres) publishes its trip updates as open data
// (transport.data.gouv.fr, "Réseau Filibus"). No account, no API key. The feed
// lists one entry per running vehicle, with its next stop and its delay.
// -----------------------------------------------------------------------------

export const FEED_URL = 'https://gtfs.bus-tracker.fr/gtfs-rt/chartres/trip-updates.json';

const FETCH_TIMEOUT_MS = 15_000;

/**
 * Download the trip updates.
 * @param {typeof fetch} [fetchImpl] injected in the tests (they never touch the network)
 */
export async function fetchTripUpdates(fetchImpl = fetch) {
  const response = await fetchImpl(FEED_URL, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`Filibus feed answered HTTP ${response.status}`);
  }
  const feed = await response.json();
  if (!feed || !Array.isArray(feed.entity)) {
    throw new Error('Filibus feed has an unexpected format');
  }
  return feed;
}

const round1 = (value) => Math.round(value * 10) / 10;

/**
 * Reduce the feed to what the integration publishes.
 * @param {object} feed GTFS-RT feed (JSON)
 * @param {{ stop_id?: string, line?: string }} filter watched stop and line
 * @returns {{ vehicles: number, averageDelay: number, nextArrival: number|null }}
 *   delays and arrival in minutes; `nextArrival` is null without a watched stop
 *   or when no vehicle is heading to it.
 */
export function summarizeFeed(feed, { stop_id: stopId = '', line = '' } = {}) {
  const now = Number(feed.header?.timestamp) || Math.floor(Date.now() / 1000);
  const updates = feed.entity.map((entity) => entity.tripUpdate).filter(Boolean);
  const onLine = line ? updates.filter((u) => u.trip?.routeId === line) : updates;

  const delays = [];
  let nextArrival = null;
  for (const update of onLine) {
    for (const stopTime of update.stopTimeUpdate ?? []) {
      const event = stopTime.arrival ?? stopTime.departure;
      if (typeof event?.delay === 'number') {
        delays.push(event.delay);
      }
      if (stopId && stopTime.stopId === stopId && event?.time !== undefined) {
        const minutes = Math.max(0, Math.round((Number(event.time) - now) / 60));
        if (nextArrival === null || minutes < nextArrival) {
          nextArrival = minutes;
        }
      }
    }
  }
  const averageDelay = delays.length
    ? round1(delays.reduce((sum, delay) => sum + delay, 0) / delays.length / 60)
    : 0;
  return { vehicles: onLine.length, averageDelay, nextArrival };
}
