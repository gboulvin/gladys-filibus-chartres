# Filibus Chartres

Next buses, delays and vehicles of the Filibus network (Chartres, France), read from the open real-time feed of the network. No account and no API key: the service is reached through the cloud.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Filibus Chartres** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

- **Watched stop**: the GTFS `stop_id` of your stop (see `stops.txt` in the [Filibus open data](https://transport.data.gouv.fr/datasets/reseau-filibus)), e.g. `0:FRICH2A`. Optional.
- **Line filter**: only count the vehicles of one line (`A`, `2`...). Optional.
- **Approach threshold** and **Delay threshold**: minutes used by the scene triggers.
- **Refresh interval**: how often the feed is read (one minute minimum).

The **Test the Filibus feed** button checks that the feed answers.

## Usage

The integration creates one device, **Filibus Chartres**, with three sensors: vehicles in service, average delay (minutes) and minutes before the next bus at the watched stop. Add them to your dashboards.

## Scenes and dashboards

- Triggers: **Bus approaching** (next bus within the approach threshold, variables `stop` and `minutes`) and **Network delayed** (average delay reaches the threshold, variable `delay`). Each one fires once when the condition starts.
- Action: **Refresh the Filibus data** reads the feed now and returns `vehicles`, `average_delay` and `next_arrival` (-1 when no bus is heading to the stop).
- Widget: **Filibus network** shows the three values, the watched stop and line, and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-filibus-chartres/issues).
