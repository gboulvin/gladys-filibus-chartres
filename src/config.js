// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user in Gladys from the
// `config_schema` of the manifest. This module provides the defaults and
// normalizes the received object, so the rest of the code never meets
// `undefined`.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  stop_id: '', // GTFS stop_id of the watched stop, e.g. "0:FRICH2A"
  line: '', // optional line filter, e.g. "A" or "2"
  approach_minutes: 5, // "bus approaching" trigger threshold
  delay_threshold: 5, // "network delayed" trigger threshold, in minutes
  // Seconds between two reads of the feed. Gladys polls at most once a minute:
  // slower intervals are applied by skipping polls (see createPoller).
  poll_frequency: 60,
};

const positive = (value, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    stop_id: String(raw.stop_id ?? DEFAULT_CONFIG.stop_id).trim(),
    line: String(raw.line ?? DEFAULT_CONFIG.line).trim(),
    approach_minutes: positive(raw.approach_minutes, DEFAULT_CONFIG.approach_minutes),
    delay_threshold: positive(raw.delay_threshold, DEFAULT_CONFIG.delay_threshold),
    poll_frequency: positive(raw.poll_frequency, DEFAULT_CONFIG.poll_frequency),
  };
}
