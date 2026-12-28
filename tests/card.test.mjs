import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

// The card is one plain .js file, so load it as a module by hand.
const source = await readFile(new URL("../laundry-pilot-card.js", import.meta.url), "utf8");
const { COURSE_TABLES, LaundryPilotCard, categoriesFor, findEntities, programsFor } =
  await import(`data:text/javascript,${encodeURIComponent(source)}`);

const entry = (entity_id, translation_key, platform = "localthings", device_id = "washer") =>
  ({ entity_id, translation_key, platform, device_id });
const registry = (...entries) => ({
  states: {},
  entities: Object.fromEntries(entries.map((item) => [item.entity_id, item])),
});
const cardFor = (config, states = {}, hass = {}) => {
  const card = new LaundryPilotCard();
  card.render = () => {};
  card._hass = {
    ...hass,
    states: Object.fromEntries(Object.entries(states).map(([entity_id, state]) =>
      [entity_id, { entity_id, attributes: {}, ...(typeof state === "string" ? { state } : state) }])),
  };
  card.setConfig(config);
  return card;
};

test("finds a machine with German entity IDs", () => {
  const found = findEntities(registry(
    entry("select.bad_waschmaschine_programm", "washer_cycle_table_02"),
    entry("sensor.bad_waschmaschine_fortschritt_2", "progress"),
    entry("binary_sensor.bad_waschmaschine_intelligente_steuerung", "remote_control"),
    entry("sensor.other", "progress", "localthings", "dryer"),
  ), "washer");
  assert.deepEqual(found, {
    cycle: "select.bad_waschmaschine_programm",
    phase: "sensor.bad_waschmaschine_fortschritt_2",
    remote: "binary_sensor.bad_waschmaschine_intelligente_steuerung",
  });
});

test("ignores devices that are not washing machines", () => {
  assert.deepEqual(findEntities(registry(
    entry("select.dryer_cycle", "dryer_cycle_table_00"), entry("button.dryer_start", "start"),
  ), "washer"), {});
});

test("keeps prefix configurations working, and entities win", () => {
  const card = cardFor({ prefix: "samsung_washer", entities: { start: "script.wash" } });
  assert.equal(card.entities.cycle, "select.samsung_washer_cycle");
  assert.equal(card.entities.finish, "sensor.samsung_washer_estimated_finish");
  assert.equal(card.entities.start, "script.wash");
});

test("reads each Samsung course table on its own", () => {
  const options = ["11", "22", "2f", "1b"];
  const pick = (category, key) => programsFor(category, options, { table: COURSE_TABLES[key] });
  assert.deepEqual(pick("wool", "washer_cycle_table_00"), ["11"]);
  assert.deepEqual(pick("wool", "washer_cycle_table_02"), ["22"]);
  assert.deepEqual(pick("cotton", "washer_cycle_table_00"), ["2f"]);
  assert.deepEqual(pick("cotton", "washer_cycle_table_02"), ["1b"]);
});

test("no course code is listed twice in a table", () => {
  for (const table of Object.values(COURSE_TABLES)) {
    const codes = Object.values(table).flat();
    assert.equal(new Set(codes).size, codes.length);
  }
});

test("recognises other machines by name and respects custom programs", () => {
  const options = ["cotton_eco", "cotton", "mix", "cotton_dry", "wool"];
  assert.deepEqual(programsFor("cotton", options), ["cotton", "cotton_eco"]);
  assert.deepEqual(programsFor("wool", options), ["wool"]);
  assert.deepEqual(programsFor("denim", options), []);
  assert.deepEqual(programsFor("daily", options, { custom: { daily: ["mix", "gone"] } }), ["mix"]);
});

test("splits loads that do not belong together", () => {
  assert.equal(categoriesFor(new Set(["wool", "socks"]), "normal"), null);
  assert.deepEqual(categoriesFor(new Set(["wool"]), "heavy"), ["wool"]);
  assert.deepEqual(categoriesFor(new Set(["socks", "shirts"]), "heavy"), ["cotton", "daily"]);
  assert.deepEqual(categoriesFor(new Set(["jeans"]), "normal"), ["denim", "daily"]);
});

test("reports the operation, also for a phase that says finished", () => {
  const entities = { operation: "sensor.state", phase: "sensor.phase" };
  const operation = (state, phase) => cardFor({ entities }, { "sensor.state": state, "sensor.phase": phase }).operation;
  assert.equal(operation("active", "wash"), "running");
  assert.equal(operation("pause", "wash"), "paused");
  assert.equal(operation("active", "finish"), "finished");
  assert.equal(operation("idle", "idle"), "idle");
});

test("a button that was never pressed can be used, an unavailable one cannot", () => {
  const entities = { stop: "button.stop", pause: "button.pause" };
  const card = cardFor({ entities }, { "button.stop": "unknown", "button.pause": "unavailable" });
  assert.ok(card.state("stop"));
  assert.equal(card.state("pause"), undefined);
});

test("does nothing while remote control is off", async () => {
  const calls = [];
  const states = { "button.start": "unknown", "binary_sensor.remote": "off" };
  const config = { entities: { start: "button.start", remote: "binary_sensor.remote" } };
  const callService = (...args) => calls.push(args);
  await cardFor(config, states, { callService }).write("start");
  assert.equal(calls.length, 0);
  await cardFor(config, { ...states, "binary_sensor.remote": "on" }, { callService }).write("start");
  assert.deepEqual(calls, [["button", "press", { entity_id: "button.start" }]]);
});

test("rejects malformed mappings", () => {
  assert.throws(() => new LaundryPilotCard().setConfig({ entities: [] }));
  assert.throws(() => new LaundryPilotCard().setConfig({ programs: { wool: "22" } }));
});
