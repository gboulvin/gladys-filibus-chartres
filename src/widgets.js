// -----------------------------------------------------------------------------
// Dashboard widget: the state of the Filibus network. Live tiles are bound to
// the device features; a button refreshes the feed. Contents are declarative
// (no HTML) and checked with `validateWidgetContent` in the tests.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { FEATURE, network } from './devices/network.js';

const logger = createLogger({ name: 'widgets' });

export const NETWORK_STATUS_WIDGET = 'network_status';
const ACTIONS = { REFRESH: 'refresh' };

export const WIDGETS = {
  [NETWORK_STATUS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${NETWORK_STATUS_WIDGET}`);
      const watched = config.stop_id || '-';
      return {
        // The computed rows only change with the config (nudged on update).
        ttl_seconds: 300,
        components: [
          {
            type: 'value',
            label: {
              en: 'Vehicles in service',
              fr: 'Véhicules en service',
              de: 'Fahrzeuge im Einsatz',
              es: 'Vehículos en servicio',
            },
            icon: 'truck',
            device_feature: network.featureExternalId(gladys, FEATURE.VEHICLES),
          },
          {
            type: 'value',
            label: {
              en: 'Average delay',
              fr: 'Retard moyen',
              de: 'Mittlere Verspätung',
              es: 'Retraso medio',
            },
            icon: 'clock',
            device_feature: network.featureExternalId(gladys, FEATURE.AVERAGE_DELAY),
          },
          {
            type: 'value',
            label: {
              en: 'Next bus',
              fr: 'Prochain bus',
              de: 'Nächster Bus',
              es: 'Próximo autobús',
            },
            icon: 'map-pin',
            device_feature: network.featureExternalId(gladys, FEATURE.NEXT_ARRIVAL),
          },
          {
            type: 'status',
            items: [
              {
                label: {
                  en: 'Watched stop',
                  fr: 'Arrêt suivi',
                  de: 'Beobachtete Haltestelle',
                  es: 'Parada vigilada',
                },
                icon: 'map-pin',
                value: watched,
                color: WIDGET_COLORS.NEUTRAL,
              },
              {
                label: { en: 'Line', fr: 'Ligne', de: 'Linie', es: 'Línea' },
                icon: 'route',
                value: config.line || '-',
                color: WIDGET_COLORS.NEUTRAL,
              },
            ],
          },
          {
            type: 'button',
            label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH, params: {} },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config, fetchImpl }) {
      logger.info(`onWidgetAction <- ${NETWORK_STATUS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const { vehicles } = await network.onPoll(gladys, config, fetchImpl);
        return {
          en: `${vehicles} vehicle(s) in service.`,
          fr: `${vehicles} véhicule(s) en service.`,
          de: `${vehicles} Fahrzeug(e) im Einsatz.`,
          es: `${vehicles} vehículo(s) en servicio.`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now (config change, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
