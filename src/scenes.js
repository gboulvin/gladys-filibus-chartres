// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js with `gladys.onSceneAction(key, ...)`. Throwing fails this action
// only. Outputs are scalars declared in the manifest.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { network } from './devices/network.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the feed now (instead of waiting for the next poll) and return the figures.
  async refresh_network(gladys, { config, fetchImpl }) {
    logger.info('Scene action refresh_network');
    const summary = await network.onPoll(gladys, config, fetchImpl);
    return {
      vehicles: summary.vehicles,
      average_delay: summary.averageDelay,
      next_arrival: summary.nextArrival ?? -1,
    };
  },
};
