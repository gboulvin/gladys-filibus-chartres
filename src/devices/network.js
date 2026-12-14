// -----------------------------------------------------------------------------
// Device: the FILIBUS NETWORK (one device for the whole Chartres network).
//
// Three read-only sensors refreshed by polling the open real-time feed:
// vehicles in service, average delay, and minutes before the next bus at the
// watched stop. Each poll also fires the scene triggers, on the transition
// only (a persistent condition is one event, not one per minute).
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { fetchTripUpdates, summarizeFeed } from '../feed.js';

const DEVICE_TYPE = 'network';
const logger = createLogger({ name: DEVICE_TYPE });

// Stable id of the network: the same for every user, never a label.
const PLATFORM_DEVICE_ID = 'filibus-chartres';

export const FEATURE = {
  VEHICLES: 'vehicles',
  AVERAGE_DELAY: 'average-delay',
  NEXT_ARRIVAL: 'next-arrival',
};

// Scene trigger keys, as declared in the manifest. Keys are forever.
export const BUS_APPROACHING_TRIGGER = 'bus_approaching';
export const NETWORK_DELAYED_TRIGGER = 'network_delayed';

// Edge detection state: which conditions were already true at the last poll.
const state = { approaching: false, delayed: false };

export const network = {
  key: DEVICE_TYPE,
  sceneTriggers: [BUS_APPROACHING_TRIGGER, NETWORK_DELAYED_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  featureExternalId(gladys, feature) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).feature(feature);
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: 'Filibus Chartres',
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        {
          name: 'Vehicles in service',
          external_id: ids.feature(FEATURE.VEHICLES),
          category: DEVICE_FEATURE_CATEGORIES.COUNTER_SENSOR,
          type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
          min: 0,
          max: 1000,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
        {
          name: 'Average delay',
          external_id: ids.feature(FEATURE.AVERAGE_DELAY),
          category: DEVICE_FEATURE_CATEGORIES.DURATION,
          type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
          unit: DEVICE_FEATURE_UNITS.MINUTES,
          min: -60,
          max: 600,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
        {
          name: 'Next bus at the watched stop',
          external_id: ids.feature(FEATURE.NEXT_ARRIVAL),
          category: DEVICE_FEATURE_CATEGORIES.DURATION,
          type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
          unit: DEVICE_FEATURE_UNITS.MINUTES,
          min: 0,
          max: 600,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
      ],
    };
  },

  // Manifest action: a live request to the feed, result shown under the button.
  actions: {
    async test_feed(gladys, { config, fetchImpl }) {
      const summary = summarizeFeed(await fetchTripUpdates(fetchImpl), config);
      return {
        en: `Filibus feed OK: ${summary.vehicles} vehicle(s) in service.`,
        fr: `Flux Filibus OK : ${summary.vehicles} véhicule(s) en service.`,
        de: `Filibus-Feed OK: ${summary.vehicles} Fahrzeug(e) im Einsatz.`,
        es: `Feed de Filibus OK: ${summary.vehicles} vehículo(s) en servicio.`,
      };
    },
  },

  /**
   * Read the feed, publish the states and fire the triggers.
   * Resolves the summary (reused by the scene action).
   */
  async onPoll(gladys, config, fetchImpl) {
    const summary = summarizeFeed(await fetchTripUpdates(fetchImpl), config);
    logger.info(`Read: ${summary.vehicles} vehicles, delay ${summary.averageDelay} min`);

    const states = [
      {
        device_feature_external_id: network.featureExternalId(gladys, FEATURE.VEHICLES),
        state: summary.vehicles,
      },
      {
        device_feature_external_id: network.featureExternalId(gladys, FEATURE.AVERAGE_DELAY),
        state: summary.averageDelay,
      },
    ];
    if (summary.nextArrival !== null) {
      states.push({
        device_feature_external_id: network.featureExternalId(gladys, FEATURE.NEXT_ARRIVAL),
        state: summary.nextArrival,
      });
    }
    await gladys.publishStates(states);

    const deviceId = network.deviceExternalId(gladys);
    const approaching =
      summary.nextArrival !== null && summary.nextArrival <= config.approach_minutes;
    if (approaching && !state.approaching) {
      await gladys.publishSceneEvent(BUS_APPROACHING_TRIGGER, {
        device: deviceId,
        stop: config.stop_id,
        minutes: summary.nextArrival,
      });
    }
    state.approaching = approaching;

    const delayed = summary.averageDelay >= config.delay_threshold;
    if (delayed && !state.delayed) {
      await gladys.publishSceneEvent(NETWORK_DELAYED_TRIGGER, {
        device: deviceId,
        delay: summary.averageDelay,
      });
    }
    state.delayed = delayed;
    return summary;
  },
};

/** Forget the edge state (tests). */
export function resetTriggerState() {
  state.approaching = false;
  state.delayed = false;
}
