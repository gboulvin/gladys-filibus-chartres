import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { summarizeFeed } from '../src/feed.js';
import { normalizeConfig } from '../src/config.js';
import {
  BUS_APPROACHING_TRIGGER,
  NETWORK_DELAYED_TRIGGER,
  network,
  resetTriggerState,
} from '../src/devices/network.js';
import { buildDiscoveredDevices, createPoller } from '../src/devices/index.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { NETWORK_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const keysOf = (list) => (list ?? []).map((entry) => entry.key);

const NOW = 1_800_000_000;
const feedWith = (entries) => ({
  header: { timestamp: String(NOW) },
  entity: entries.map(([route, stopId, delay, inSeconds], i) => ({
    id: `e${i}`,
    tripUpdate: {
      trip: { tripId: `t${i}`, routeId: route },
      stopTimeUpdate: [
        { stopId, arrival: { delay, time: String(NOW + inSeconds) }, stopSequence: 1 },
      ],
    },
  })),
});
const fetchOf =
  (feed, status = 200) =>
  async () => ({
    ok: status === 200,
    status,
    json: async () => feed,
  });

beforeEach(() => resetTriggerState());

test('summarizeFeed counts vehicles, averages delays and finds the next arrival', () => {
  const feed = feedWith([
    ['A', '0:X', 120, 600],
    ['A', '0:X', 240, 300],
    ['2', '0:Y', 0, 60],
  ]);
  assert.deepEqual(summarizeFeed(feed, { stop_id: '0:X' }), {
    vehicles: 3,
    averageDelay: 2,
    nextArrival: 5,
  });
  assert.deepEqual(summarizeFeed(feed, { line: 'A', stop_id: '0:X' }), {
    vehicles: 2,
    averageDelay: 3,
    nextArrival: 5,
  });
  assert.equal(summarizeFeed(feed, {}).nextArrival, null);
});

test('the device respects the feature contract', () => {
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys, normalizeConfig());
  for (const feature of device.features) {
    for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(feature[key], undefined, `${feature.external_id} lacks ${key}`);
    }
  }
});

test('onPoll publishes the states and fires each trigger once per transition', async () => {
  const gladys = createFakeGladys();
  const config = normalizeConfig({ stop_id: '0:X', approach_minutes: 5, delay_threshold: 3 });
  const feed = feedWith([['A', '0:X', 300, 180]]);
  await network.onPoll(gladys, config, fetchOf(feed));
  await network.onPoll(gladys, config, fetchOf(feed));
  const keys = gladys.fake.sceneEvents.map((e) => e.key);
  assert.deepEqual(keys, [BUS_APPROACHING_TRIGGER, NETWORK_DELAYED_TRIGGER]);
  assert.equal(gladys.fake.states.length >= 3, true);

  // Declared data keys only, primitives only.
  for (const event of gladys.fake.sceneEvents) {
    const trigger = manifest.scene_triggers.find((t) => t.key === event.key);
    const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
    for (const [key, value] of Object.entries(event.data)) {
      assert.ok(declared.includes(key), `data.${key} is not declared`);
      assert.notEqual(typeof value, 'object');
    }
  }

  // Condition cleared then back: fires again.
  await network.onPoll(gladys, config, fetchOf(feedWith([['A', '0:X', 0, 3000]])));
  await network.onPoll(gladys, config, fetchOf(feed));
  assert.equal(gladys.fake.sceneEvents.length, 4);
});

test('a failing feed makes the poll throw', async () => {
  const gladys = createFakeGladys();
  await assert.rejects(network.onPoll(gladys, normalizeConfig(), fetchOf({}, 500)), /HTTP 500/);
  await assert.rejects(network.onPoll(gladys, normalizeConfig(), fetchOf({})), /unexpected/);
});

test('the poller skips reads that are not due', async () => {
  const gladys = createFakeGladys();
  const poll = createPoller();
  const device = { external_id: network.deviceExternalId(gladys) };
  const config = normalizeConfig({ poll_frequency: 600 });
  // Offline: the first read fails (no network in tests) and is retried.
  const original = globalThis.fetch;
  globalThis.fetch = fetchOf(feedWith([]));
  try {
    assert.equal(await poll(gladys, device, config), true);
    assert.equal(await poll(gladys, device, config), false);
    assert.equal(await poll(gladys, { external_id: 'other' }, config), false);
  } finally {
    globalThis.fetch = original;
  }
});

test('the test_feed action and the refresh_network scene action answer', async () => {
  const gladys = createFakeGladys();
  const config = normalizeConfig({ stop_id: '0:X' });
  const fetchImpl = fetchOf(feedWith([['A', '0:X', 60, 120]]));
  const message = await network.actions.test_feed(gladys, { config, fetchImpl });
  for (const lang of ['en', 'fr', 'de', 'es']) assert.match(message[lang], /1/);
  const out = await SCENE_ACTIONS.refresh_network(gladys, { fields: {}, config, fetchImpl });
  assert.deepEqual(out, { vehicles: 1, average_delay: 1, next_arrival: 2 });
  const declared = keysOf(manifest.scene_actions[0].outputs);
  assert.deepEqual(Object.keys(out), declared);
});

test('the widget content is valid, bound to published features, and refreshes', async () => {
  const gladys = createFakeGladys();
  const config = normalizeConfig();
  const widget = WIDGETS[NETWORK_STATUS_WIDGET];
  const content = await widget.get(gladys, {
    settings: {},
    language: 'en',
    units: 'metric',
    config,
  });
  assert.deepEqual(validateWidgetContent(content), []);
  const ids = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  for (const tile of content.components.filter((c) => c.device_feature)) {
    assert.ok(ids.has(tile.device_feature));
  }
  const toast = await widget.action(gladys, {
    actionKey: 'refresh',
    params: {},
    config,
    fetchImpl: fetchOf(feedWith([])),
  });
  assert.ok(toast.en.length <= 200);
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', config }), /Unknown widget/);
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});
