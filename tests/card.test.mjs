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

test("SmartThings washer is discovered independently of names and control is not a program", async () => {
  const hass = registry(
    entry("sensor.zustand", "washer_machine_state", "smartthings"),
    entry("sensor.phase", "washer_job_state", "smartthings"),
    entry("sensor.ende", "completion_time", "smartthings"),
    entry("select.betrieb", "operating_state", "smartthings"),
    entry("select.temperatur", "water_temperature", "smartthings"),
    entry("binary_sensor.fernsteuerung", "remote_control", "smartthings"),
    entry("select.dryer_betrieb", "operating_state", "smartthings", "dryer"),
  );
  const found = findEntities(hass, "washer");
  assert.equal(found.cycle, undefined);
  assert.equal(found.operation, "sensor.zustand");
  assert.equal(found.phase, "sensor.phase");
  assert.equal(found.finish, "sensor.ende");
  assert.equal(found.start, "select.betrieb");
  assert.equal(found.pause, "select.betrieb");
  assert.equal(found.stop, "select.betrieb");
  assert.equal(found.temperature, "select.temperatur");
  assert.deepEqual(LaundryPilotCard.getStubConfig(hass), { device: "washer" });
  const calls = [];
  const card = cardFor({ device: "washer" }, {
    "sensor.zustand": "run",
    "select.betrieb": { state: "run", attributes: { options: ["run", "pause", "stop"] } },
    "binary_sensor.fernsteuerung": "on",
  }, { ...hass, callService: (...args) => calls.push(args) });
  await card.write("pause");
  await card.write("resume");
  await card.write("stop");
  assert.deepEqual(calls, ["pause", "run", "stop"].map(option =>
    ["select", "select_option", { entity_id: "select.betrieb", option }]));
  assert.equal(card.canCommand("start"), true);
  card._hass.states["select.betrieb"].attributes.options = ["pause"];
  assert.equal(card.canCommand("start"), false);
  await card.write("start");
  assert.equal(calls.length, 3);
});

test("Home Connect separates selected program from the action that starts it", async () => {
  const hass = registry(
    entry("select.programm", "selected_program", "home_connect"),
    entry("select.aktiv", "active_program", "home_connect"),
    entry("select.temperatur", "washer_temperature", "home_connect"),
    entry("sensor.zustand", "operation_state", "home_connect"),
    entry("sensor.ende", "program_finish_time", "home_connect"),
    entry("button.pause", "pause_program", "home_connect"),
  );
  const found = findEntities(hass, "washer");
  assert.equal(found.cycle, "select.programm");
  assert.equal(found.start, "select.aktiv");
  const calls = [];
  const states = {
    "select.programm": { state: "cottons", attributes: { options: ["cottons", "wool"] } },
    "select.aktiv": { state: "unknown", attributes: { options: ["cottons", "wool"] } },
    "sensor.zustand": "ready",
  };
  const card = cardFor({ device: "washer" }, states, { ...hass, callService: (...args) => calls.push(args) });
  await card.write("cycle", "wool");
  assert.deepEqual(calls, [["select", "select_option", { entity_id: "select.programm", option: "wool" }]]);
  await card.write("start");
  assert.deepEqual(calls[1], ["select", "select_option", { entity_id: "select.aktiv", option: "cottons" }]);
  assert.equal(card.canCommand("start"), true);
});

test("LG ThinQ maps washer state and timestamp, not operation mode as a cycle", () => {
  const hass = { ...registry(
    entry("sensor.status", "current_state", "lg_thinq"),
    entry("sensor.restzeit", "remain", "lg_thinq"),
    entry("select.betrieb", "operation_mode", "lg_thinq"),
    entry("binary_sensor.remote", "remote_control_enabled", "lg_thinq"),
  ), devices: { washer: { model: "F4WR (DEVICE_WASHER)" } } };
  const found = findEntities(hass, "washer");
  assert.equal(found.cycle, undefined);
  assert.equal(found.operation, "sensor.status");
  assert.equal(found.finish, "sensor.restzeit");
  const card = cardFor({ device: "washer" }, { "sensor.status": "rinsing" }, hass);
  assert.equal(card.operation, "running");
  card._hass.devices.washer = { model: "RH (DEVICE_DRYER)" };
  assert.deepEqual(findEntities(hass, "washer"), {});
});

test("Miele washer can monitor without a writable program selector", () => {
  const hass = { ...registry(
    entry("sensor.zustand", "status", "miele"),
    entry("sensor.programm", "program_id", "miele"),
    entry("sensor.phase", "program_phase", "miele"),
    entry("sensor.restzeit", "remaining_time", "miele"),
    entry("button.start", "start", "miele"),
  ), devices: { washer: { model: "Washing machine" } } };
  const found = findEntities(hass, "washer");
  assert.equal(found.cycle, undefined);
  assert.equal(found.current_program, "sensor.programm");
  assert.equal(found.remaining, "sensor.restzeit");
  assert.equal(found.start, "button.start");
  assert.equal(cardFor({ device: "washer" }, { "sensor.zustand": "program_ended" }, hass).operation, "finished");
});

test("Whirlpool washer state drives the live view", () => {
  const hass = registry(
    entry("sensor.status", "washer_state", "whirlpool"),
    entry("sensor.ende", "end_time", "whirlpool"),
  );
  const card = cardFor({ device: "washer" }, { "sensor.status": "cycle_spinning" }, hass);
  assert.equal(card.operation, "running");
  assert.equal(card.entities.phase, "sensor.status");
  assert.equal(card.entities.finish, "sensor.ende");
});

test("generic washer aliases use registry metadata and ignore ambiguous and disabled entities", () => {
  const hass = { ...registry(
    entry("select.program_a", "program", "custom"),
    entry("select.program_b", "program", "custom"),
    entry("sensor.zustand", "machine_state", "custom"),
    { ...entry("button.start", "start", "custom"), disabled_by: "user" },
    entry("sensor.other", "machine_state", "custom", "unrelated"),
  ), devices: { washer: { name: "Waschmaschine" } } };
  const found = findEntities(hass, "washer");
  assert.equal(found.cycle, undefined);
  assert.equal(found.start, undefined);
  assert.equal(found.operation, "sensor.zustand");
  assert.equal(cardFor({ device: "washer", entities: { cycle: "select.program_b" } }, {}, hass).entities.cycle, "select.program_b");
});

test("dryer and dishwasher with generic program keys are not auto-selected", () => {
  const hass = { ...registry(
    entry("select.program", "selected_program", "home_connect", "dryer"),
    entry("sensor.status", "operation_state", "home_connect", "dryer"),
    entry("select.dish_program", "selected_program", "home_connect", "dishwasher"),
  ), devices: { dryer: { name: "Tumble dryer" }, dishwasher: { name: "Dishwasher" } } };
  assert.deepEqual(findEntities(hass, "dryer"), {});
  assert.deepEqual(findEntities(hass, "dishwasher"), {});
  assert.deepEqual(LaundryPilotCard.getStubConfig(hass), {});
});

test("multiple recognised washers require an explicit choice", () => {
  const hass = registry(
    entry("sensor.first", "washer_state", "whirlpool", "one"),
    entry("sensor.second", "washer_state", "whirlpool", "two"),
  );
  assert.deepEqual(LaundryPilotCard.getStubConfig(hass), {});
  assert.deepEqual(LaundryPilotCard.getConfigForm().schema[0].selector, { device: {} });
});

test("unrecognised machine is still supported by explicit mappings", () => {
  const config = { device: "washer", entities: { running: "binary_sensor.wash" } };
  const card = cardFor(config, { "binary_sensor.wash": "on" });
  assert.equal(card.operation, "running");
  assert.equal(card.problem, null);
});

test("any selected device uses generic mappings without a known integration or name", () => {
  const hass = registry(
    entry("select.programm", "program", "new_integration"),
    entry("sensor.my_machine_restlaufzeit", null, "new_integration"),
    entry("button.my_machine_start", null, "new_integration"),
    entry("select.operation", "operation_mode", "new_integration"),
    entry("select.active_program", "active_program", "new_integration"),
    entry("binary_sensor.my_machine", null, "new_integration"),
  );
  hass.states["binary_sensor.my_machine"] = { attributes: { device_class: "running" } };
  assert.deepEqual(LaundryPilotCard.getStubConfig(hass), {});
  const found = findEntities(hass, "washer", true);
  assert.equal(found.cycle, "select.programm");
  assert.equal(found.remaining, "sensor.my_machine_restlaufzeit");
  assert.equal(found.start, "button.my_machine_start");
  assert.equal(found.running, "binary_sensor.my_machine");
  assert.equal(found.stop, undefined);
});

test("unknown integrations do not map active-program or operation-mode to the program selector", () => {
  const hass = registry(
    entry("select.cycle", "active_program", "unknown"),
    entry("select.program", "operation_mode", "unknown"),
  );
  assert.equal(findEntities(hass, "washer", true).cycle, undefined);
});
