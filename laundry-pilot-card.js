const CARD_TYPE = "laundry-pilot-card";
const DOCS = "https://github.com/RF1705/laundry-pilot-card";

// Roles, including the original LocalThings keys and legacy prefix suffixes.
// Translation keys do not depend on the language of Home Assistant, entity IDs do.
const ROLES = {
  current_program: { domains: ["sensor"] },
  cycle: { domains: ["select"], key: /^washer_cycle(_|$)/, id: "select.cycle" },
  temperature: { domains: ["select"], key: "wash_temperature", id: "select.wash_temperature" },
  rinses: { domains: ["select"], key: "rinse_cycles", id: "select.rinse_cycles" },
  spin: { domains: ["select"], key: "spin_speed", id: "select.spin_speed" },
  soil: { domains: ["select"], key: "soil_level", id: "select.soil_level" },
  intensive: { domains: ["switch"], key: "intensive", id: "switch.intensive" },
  bubble: { domains: ["switch"], key: "bubble_soak", id: "switch.bubble_soak" },
  prewash: { domains: ["switch"], key: "pre_wash", id: "switch.pre_wash" },
  operation: { domains: ["sensor"], key: "machine_state", id: "sensor.machine_state" },
  phase: { domains: ["sensor"], key: "progress", id: "sensor.progress" },
  remaining: { domains: ["sensor"], key: "completion_minutes", id: "sensor.completion_time" },
  finish: { domains: ["sensor"], key: "finish_time", id: "sensor.estimated_finish" },
  progress: { domains: ["sensor"], key: "progress_percentage", id: "sensor.progress_percent" },
  running: { domains: ["binary_sensor"], key: "cycle_active", id: "binary_sensor.running" },
  remote: { domains: ["binary_sensor"], key: "remote_control", id: "binary_sensor.smart_control" },
  start: { domains: ["button"], key: "start", id: "button.start" },
  pause: { domains: ["button"], key: "pause", id: "button.pause" },
  resume: { domains: ["button"] },
  stop: { domains: ["button"], key: "stop", id: "button.stop" },
};

const SETTINGS = {
  temperature: "mdi:thermometer",
  spin: "mdi:rotate-right",
  rinses: "mdi:water-sync",
  soil: "mdi:liquid-spot",
  prewash: "mdi:water-plus",
  intensive: "mdi:flare",
  bubble: "mdi:chart-bubble",
};

const LAUNDRY = {
  shirts: "mdi:tshirt-crew",
  jeans: "mdi:hanger",
  socks: "mdi:shoe-print",
  towels: "mdi:shower",
  bedding: "mdi:bed",
  sports: "mdi:run",
  outdoor: "mdi:hiking",
  delicates: "mdi:feather",
  wool: "mdi:sheep",
};

// These need a load of their own.
const SEPARATE = ["towels", "bedding", "sports", "outdoor", "delicates", "wool"];

const CATEGORY_ICONS = {
  daily: "mdi:washing-machine",
  cotton: "mdi:flower",
  denim: "mdi:hanger",
  sports: "mdi:run",
  towels: "mdi:shower",
  bedding: "mdi:bed",
  outdoor: "mdi:hiking",
  delicates: "mdi:feather",
  wool: "mdi:sheep",
};

// Samsung reuses the same codes with different meanings in each course table:
// "11" is wool in table 00 but summer bedding in table 02. Never mix them.
const COURSE_TABLES = {
  washer_cycle_table_00: {
    daily: ["01", "1f", "e3"],
    cotton: ["2f", "5b", "d0", "be"],
    denim: ["30", "6c"],
    sports: ["42", "74", "a3", "16"],
    towels: ["94", "e5", "21"],
    bedding: ["3a", "66", "71", "a5", "d6"],
    outdoor: ["35", "60", "d7", "c3"],
    delicates: ["48", "5e", "75", "a2", "d3"],
    wool: ["11", "65", "d8", "bf"],
  },
  washer_cycle_table_02: {
    daily: ["34", "b0", "01", "a1"],
    cotton: ["1b", "12", "77"],
    denim: ["2a", "66", "6b", "92"],
    sports: ["2f", "55", "6e", "15"],
    towels: ["0a", "33", "54", "70"],
    bedding: ["24", "56", "6f", "06"],
    outdoor: ["23", "5c", "75", "07"],
    delicates: ["26", "57", "6d"],
    wool: ["22", "6a", "58", "05", "7f"],
  },
};

// For every other machine: recognise programs by their raw value or name.
const KEYWORDS = {
  wool: /wool|wolle/i,
  delicates: /delicate|feinw|gentle/i,
  outdoor: /outdoor/i,
  sports: /sport|active.?wear/i,
  towels: /towel|handt(ü|ue)ch|frottee/i,
  bedding: /bedding|bettw(ä|ae)sche/i,
  denim: /denim|jeans/i,
  daily: /mixed|daily|normal|everyday|alltag|misch|t(ä|ae)glich/i,
  cotton: /cotton|baumwoll/i,
};
const NOT_WASHING = /dry|trock|underwear/i;

const STATES = {
  paused: ["pause", "paused", "delay_paused", "rinse_hold", "smart_grid_pause"],
  finished: ["finish", "finished", "end", "ended", "complete", "completed", "done", "program_ended", "running_end", "process_finished"],
  running: ["active", "run", "running", "in_use", "running_maincycle", "running_postcycle",
    "cycle_filling", "cycle_rinsing", "cycle_sensing", "cycle_soaking", "cycle_spinning", "cycle_washing",
    "add_drain", "prewash", "rinsing", "spinning", "soaking", "working", "drying",
    "detecting", "dispensing", "softening", "steam_softening", "temperature_stabilization", "wrinkle_care"],
};

const MOTION = [
  [/spin|schleuder/i, "spin"],
  [/rinse|rinsing|sp(ü|ue)len/i, "rinse"],
  [/wash|wasch|soak|working/i, "wash"],
  [/dry|trock/i, "dry"],
];
const NO_MOTION = /delay|sensing|weight/i;

const TEXT = {
  en: {
    name: "Laundry Pilot",
    description: "Pick washing programs, get a recommendation and follow the cycle.",
    setup: "Choose your washing machine in the card settings.",
    noWasher: "No washing machine was found on this device. Pick another device or set the entities yourself.",
    offline: "The washing machine is not reachable.",
    ready: "Ready",
    running: "Running",
    paused: "Paused",
    finished: "Laundry is done",
    finishedSince: "Done since {time}",
    finishAt: "Done at about {time}",
    remaining: "remaining",
    progress: "Washing progress",
    choose: "Choose program",
    recommend: "Recommend a program",
    back: "Back",
    program: "Program",
    noPrograms: "The program list is not available right now.",
    apply: "Apply program",
    start: "Start",
    pause: "Pause",
    resume: "Resume",
    stop: "Cancel",
    stopQuestion: "Cancel this wash cycle?",
    stopKeep: "Keep washing",
    stopConfirm: "Cancel cycle",
    question: "What is in the drum?",
    dirt: "How dirty is it?",
    light: "Lightly",
    normal: "Normal",
    heavy: "Heavily",
    show: "Show suggestion",
    separate: "Better wash these separately. Please check the care labels.",
    noMatch: "No program on this machine matches this load.",
    suggestion: "Suggestion: {program}. Check the care labels and settings.",
    applySoil: "Apply soil level",
    locked: "Turn on remote control at the washing machine to operate it here.",
    failed: "The action failed.",
    settings: {
      temperature: "Temperature", spin: "Spin", rinses: "Rinses", soil: "Soil level",
      prewash: "Pre-wash", intensive: "Intensive", bubble: "Bubble soak",
    },
    laundry: {
      shirts: "T-shirts", jeans: "Jeans", socks: "Socks", towels: "Towels", bedding: "Bedding",
      sports: "Sportswear", outdoor: "Outdoor", delicates: "Delicates", wool: "Wool",
    },
    editor: {
      title: "Title", device: "Washing machine", entities: "Entity overrides",
      cycle: "Program", current_program: "Current program (read-only)", temperature: "Temperature", rinses: "Rinses", spin: "Spin speed",
      soil: "Soil level", intensive: "Intensive", bubble: "Bubble soak", prewash: "Pre-wash",
      operation: "Machine state", phase: "Phase", remaining: "Remaining time",
      finish: "Finish time", progress: "Progress in percent", running: "Running",
      remote: "Remote control allowed", start: "Start", pause: "Pause", resume: "Resume", stop: "Stop",
    },
    helper: {
      title: "Leave empty to use the name of the device.",
      device: "Choose any washing machine. Recognised entities are filled automatically; set missing entities below.",
      entities: "Override automatic matches or configure your machine manually.",
    },
  },
  de: {
    name: "Waschpilot",
    description: "Waschprogramme wählen, Empfehlungen erhalten und den Waschgang verfolgen.",
    setup: "Wähle in den Karteneinstellungen deine Waschmaschine aus.",
    noWasher: "Auf diesem Gerät wurde keine Waschmaschine gefunden. Wähle ein anderes Gerät oder trage die Entitäten selbst ein.",
    offline: "Die Waschmaschine ist nicht erreichbar.",
    ready: "Bereit",
    running: "Läuft",
    paused: "Pausiert",
    finished: "Wäsche fertig",
    finishedSince: "Fertig seit {time}",
    finishAt: "Voraussichtlich fertig um {time}",
    remaining: "verbleibend",
    progress: "Waschfortschritt",
    choose: "Programm wählen",
    recommend: "Programm empfehlen",
    back: "Zurück",
    program: "Programm",
    noPrograms: "Die Programmliste ist derzeit nicht verfügbar.",
    apply: "Programm übernehmen",
    start: "Starten",
    pause: "Pause",
    resume: "Fortsetzen",
    stop: "Abbrechen",
    stopQuestion: "Diesen Waschgang abbrechen?",
    stopKeep: "Weiter waschen",
    stopConfirm: "Waschgang abbrechen",
    question: "Was ist in der Trommel?",
    dirt: "Wie stark verschmutzt?",
    light: "Leicht",
    normal: "Normal",
    heavy: "Stark",
    show: "Vorschlag anzeigen",
    separate: "Diese Textilien besser getrennt waschen. Bitte prüfe die Pflegeetiketten.",
    noMatch: "Für diese Ladung gibt es auf dieser Maschine kein passendes Programm.",
    suggestion: "Vorschlag: {program}. Pflegeetiketten und Einstellungen prüfen.",
    applySoil: "Verschmutzungsgrad übernehmen",
    locked: "Aktiviere die Fernsteuerung an der Waschmaschine, um sie hier zu bedienen.",
    failed: "Die Aktion ist fehlgeschlagen.",
    settings: {
      temperature: "Temperatur", spin: "Schleudern", rinses: "Spülgänge", soil: "Verschmutzung",
      prewash: "Vorwäsche", intensive: "Intensiv", bubble: "Schaum-Einweichen",
    },
    laundry: {
      shirts: "T-Shirts", jeans: "Jeans", socks: "Socken", towels: "Handtücher", bedding: "Bettwäsche",
      sports: "Sportwäsche", outdoor: "Outdoor", delicates: "Feinwäsche", wool: "Wolle",
    },
    editor: {
      title: "Titel", device: "Waschmaschine", entities: "Entitäten zuordnen",
      cycle: "Programm", current_program: "Aktuelles Programm (nur Anzeige)", temperature: "Temperatur", rinses: "Spülgänge", spin: "Schleuderdrehzahl",
      soil: "Verschmutzungsgrad", intensive: "Intensiv", bubble: "Schaum-Einweichen", prewash: "Vorwäsche",
      operation: "Maschinenzustand", phase: "Phase", remaining: "Restlaufzeit",
      finish: "Endzeit", progress: "Fortschritt in Prozent", running: "Läuft",
      remote: "Fernsteuerung erlaubt", start: "Starten", pause: "Pause", resume: "Fortsetzen", stop: "Stoppen",
    },
    helper: {
      title: "Leer lassen, um den Namen des Geräts zu verwenden.",
      device: "Wähle eine beliebige Waschmaschine. Erkannte Entitäten werden automatisch zugeordnet; fehlende trägst du unten ein.",
      entities: "Überschreibt automatische Zuordnungen oder richtet deine Maschine manuell ein.",
    },
  },
};

const textFor = (hass) => {
  const language = hass?.locale?.language || hass?.language || globalThis.navigator?.language || "en";
  return TEXT[language.split("-")[0].toLowerCase()] ?? TEXT.en;
};

// The editor form and the card picker get no hass object.
const pageText = () => textFor(globalThis.document?.querySelector("home-assistant")?.hass);

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

// Manufacturer-specific mappings use the actual registry translation keys and domains.
const PROFILES = {
  smartthings: {
    operation: ["sensor:washer_machine_state"], phase: ["sensor:washer_job_state"],
    progress: ["sensor:washer_progress"], finish: ["sensor:completion_time"],
    remote: ["binary_sensor:remote_control"], spin: ["select:spin_level"],
    soil: ["select:soil_level"], temperature: ["select:water_temperature"], bubble: ["switch:bubble_soak"],
  },
  lg_thinq: {
    operation: ["sensor:current_state"], phase: ["sensor:current_state"],
    finish: ["sensor:remain"], remote: ["binary_sensor:remote_control_enabled"],
  },
  home_connect: {
    cycle: ["select:selected_program"], operation: ["sensor:operation_state"],
    finish: ["sensor:program_finish_time"], progress: ["sensor:program_progress"],
    remote: ["binary_sensor:remote_start"], temperature: ["select:washer_temperature"],
    spin: ["select:spin_speed"], prewash: ["switch:prewash"],
    pause: ["button:pause_program"], resume: ["button:resume_program"], stop: ["button:stop_program"],
  },
  miele: {
    current_program: ["sensor:program_id"], operation: ["sensor:status"],
    phase: ["sensor:program_phase"], remaining: ["sensor:remaining_time"], finish: ["sensor:finish"],
    remote: ["binary_sensor:mobile_start"], start: ["button:start"], stop: ["button:stop"], pause: ["button:pause"],
  },
  whirlpool: {
    operation: ["sensor:washer_state"], phase: ["sensor:washer_state"], finish: ["sensor:end_time"],
  },
};

// Generic aliases are deliberately conservative. Never treat an operation-mode
// selector (start/stop) or an active-program selector (may start a cycle) as the program picker.
const GENERIC = {
  cycle: ["select:washer_cycle", "select:washer_program", "select:washing_program", "select:selected_program",
    "select:wash_program", "select:wash_cycle", "select:program", "select:programme", "select:cycle",
    "select:programm", "select:waschprogramm"],
  current_program: ["sensor:current_program", "sensor:active_program", "sensor:program"],
  operation: ["sensor:washer_machine_state", "sensor:washer_state", "sensor:machine_state",
    "sensor:operation_state", "sensor:operating_state", "sensor:operation_status", "sensor:machine_status",
    "sensor:status", "sensor:state", "sensor:maschinenzustand", "sensor:betriebszustand"],
  phase: ["sensor:washer_job_state", "sensor:washing_phase", "sensor:program_phase", "sensor:job_state", "sensor:phase", "sensor:waschphase"],
  running: ["binary_sensor:cycle_active", "binary_sensor:running", "binary_sensor:in_operation", "binary_sensor:lauft", "binary_sensor:laeuft"],
  finish: ["sensor:finish_time", "sensor:estimated_finish", "sensor:program_finish_time", "sensor:end_time", "sensor:finish", "sensor:endzeit", "sensor:fertig_um"],
  remaining: ["sensor:remaining_time", "sensor:remaining_minutes", "sensor:time_remaining", "sensor:completion_minutes", "sensor:remaining", "sensor:restlaufzeit", "sensor:restzeit"],
  progress: ["sensor:progress_percentage", "sensor:progress_percent", "sensor:program_progress"],
  remote: ["binary_sensor:remote_control", "binary_sensor:remote_control_enabled", "binary_sensor:remote_start"],
  temperature: ["select:wash_temperature", "select:washer_temperature", "select:water_temperature"],
  spin: ["select:spin_speed", "select:spin_level"], rinses: ["select:rinse_cycles"],
  soil: ["select:soil_level"], prewash: ["switch:prewash", "switch:pre_wash"],
  bubble: ["switch:bubble_soak"], intensive: ["switch:intensive"],
  start: ["button:start", "button:starten"], pause: ["button:pause"], resume: ["button:resume", "button:fortsetzen"],
  stop: ["button:stop", "button:cancel", "button:abbrechen"],
};

// Select-based actions are only enabled for known integration/translation-key pairs.
// Home Connect's active_program is a command, not the program selection.
const SELECT_COMMANDS = {
  smartthings: { operating_state: { start: "run", resume: "run", pause: "pause", stop: "stop" } },
  lg_thinq: { operation_mode: { start: "start", resume: "start", stop: "cancel" } },
  home_connect: { active_program: { start: null } },
};

const washerWord = /(?:^|[^a-z0-9])(?:washing[ _-]?machine|washer(?:[ _-]?dryer)?|wash(?:tower[ _-]?washer|combo)|waschmaschine|waschtrockner|lave[ _-]?linge|lavadora|lavatrice|wasmachine)(?:[^a-z0-9]|$)/i;
const otherAppliance = /dishwasher|dish[ _-]?washer|geschirrsp[uü]ler|tumble[ _-]?dryer|washtower[ _-]?dryer|(?:^|[^a-z])dryer(?:[^a-z]|$)|wäschetrockner|styler/i;
const domainOf = (entry) => entry.entity_id.split(".")[0];
const entriesFor = (hass, deviceId) => Object.values(hass?.entities ?? {}).filter(
  (entry) => entry.device_id === deviceId && entry.entity_id && !entry.disabled_by
);
const matchesKey = (entry, alias) => {
  const [domain, key] = alias.split(":");
  return domainOf(entry) === domain && entry.translation_key === key;
};

// Use manufacturer-specific metadata when available; names and keys are a fallback.
// Never auto-suggest a generic dryer/dishwasher just because it has a program selector.
const isWasher = (hass, deviceId, entries = entriesFor(hass, deviceId)) => {
  const device = hass?.devices?.[deviceId] ?? {};
  if (entries.some((entry) => entry.platform === "localthings" && domainOf(entry) === "select"
    && ROLES.cycle.key.test(entry.translation_key))) return true;
  if (entries.some((entry) => [
    "sensor:washer_machine_state", "sensor:washer_job_state", "sensor:washer_state",
    "select:washer_temperature", "select:washer_cycle", "select:washer_program", "select:washing_program",
  ].some((alias) => matchesKey(entry, alias))
    || (domainOf(entry) === "select" && /^washer_cycle_/.test(entry.translation_key ?? "")))) return true;
  // LG includes its device type in the model; Miele uses an appliance type as model.
  const metadata = [device.translation_key, device.model, device.name, device.name_by_user].filter(Boolean);
  return metadata.some((value) => washerWord.test(value) && (!otherAppliance.test(value)
    || /washer[ _-]?dryer|waschtrockner|washcombo/i.test(value)));
};

const uniqueMatch = (entries, aliases) => {
  for (const alias of aliases) {
    const matches = entries.filter((entry) => matchesKey(entry, alias));
    if (matches.length === 1) return matches[0].entity_id;
    if (matches.length > 1) return undefined; // ambiguous: require manual mapping
  }
  return undefined;
};

const matchesSuffix = (entry, alias) => {
  const [domain, key] = alias.split(":");
  const objectId = entry.entity_id.split(".")[1] ?? "";
  return !entry.translation_key && domainOf(entry) === domain
    && (objectId === key || objectId.endsWith(`_${key}`));
};

const genericMatch = (hass, entries, role, aliases) => {
  // Reuse translation keys whenever possible. A same-device entity ID suffix
  // is a fallback for integrations without translation keys.
  for (const match of [matchesKey, matchesSuffix]) {
    const candidates = entries.filter((entry) => aliases.some((alias) => match(entry, alias)));
    if (candidates.length === 1) return candidates[0].entity_id;
    if (candidates.length > 1) return undefined;
  }
  // Existing HA entity device classes also apply to any integration.
  const klass = (entry) => hass?.states?.[entry.entity_id]?.attributes?.device_class
    ?? entry.device_class ?? entry.original_device_class;
  if (role === "running") {
    const candidates = entries.filter((entry) => domainOf(entry) === "binary_sensor" && klass(entry) === "running");
    if (candidates.length === 1) return candidates[0].entity_id;
  }
  if (role === "progress") {
    const candidates = entries.filter((entry) => domainOf(entry) === "sensor"
      && (matchesKey(entry, "sensor:progress") || matchesSuffix(entry, "sensor:progress"))
      && hass?.states?.[entry.entity_id]?.attributes?.unit_of_measurement === "%");
    if (candidates.length === 1) return candidates[0].entity_id;
  }
  return undefined;
};

const findEntities = (hass, deviceId, explicitlySelected = false) => {
  const entries = entriesFor(hass, deviceId);
  const local = entries.filter((entry) => entry.platform === "localthings");
  const found = {};
  // Keep the original language-independent discovery for LocalThings.
  if (local.some((entry) => domainOf(entry) === "select" && ROLES.cycle.key.test(entry.translation_key))) {
    for (const [role, { domains, key }] of Object.entries(ROLES)) {
      if (!key) continue;
      const matches = local.filter((entry) => domains.includes(domainOf(entry))
        && (key instanceof RegExp ? key.test(entry.translation_key) : key === entry.translation_key));
      if (matches.length === 1) found[role] = matches[0].entity_id;
    }
    return found;
  }
  // Auto-discovery requires washer evidence; a device the user selected
  // explicitly can be mapped even without a recognisable name or manufacturer.
  if (!explicitlySelected && !isWasher(hass, deviceId, entries)) return found;
  const platforms = [...new Set(entries.map((entry) => entry.platform))];
  const profiles = platforms.filter((platform) => PROFILES[platform]);
  // One device may expose multiple integrations. Prefer an unambiguous single
  // profile; otherwise let the user choose the entities instead of mixing controls.
  for (const platform of profiles.length === 1 && isWasher(hass, deviceId, entries) ? profiles : []) {
    const scoped = entries.filter((entry) => entry.platform === platform);
    const profile = PROFILES[platform] ?? {};
    for (const role of Object.keys(ROLES)) {
      const match = uniqueMatch(scoped, profile[role] ?? []);
      if (match) found[role] ??= match;
    }
    for (const [key, actions] of Object.entries(SELECT_COMMANDS[platform] ?? {})) {
      const id = uniqueMatch(scoped, [`select:${key}`]);
      if (id) for (const role of Object.keys(actions)) found[role] ??= id;
    }
  }
  for (const [role, aliases] of Object.entries(GENERIC)) {
    if (!found[role]) {
      const match = genericMatch(hass, entries, role, aliases);
      if (match) found[role] = match;
    }
  }
  return found;
};

const findWasher = (hass) => {
  const ids = [...new Set(Object.values(hass?.entities ?? {}).map((entry) => entry.device_id).filter(Boolean))];
  const candidates = ids.filter((id) => {
    const found = findEntities(hass, id);
    return ["cycle", "operation", "phase", "running"].some((role) => found[role]);
  });
  return candidates.length === 1 ? candidates[0] : undefined;
};

/** Raw program values for a category, best match first. */
const programsFor = (category, options, { table, custom, label = (value) => value } = {}) => {
  if (custom?.[category]) return custom[category].map(String).filter((value) => options.includes(value));
  if (table) {
    return (table[category] ?? [])
      .map((code) => options.find((option) => option.toLowerCase() === code))
      .filter(Boolean);
  }
  return options
    .map((option) => [option, `${option} ${label(option)}`])
    .filter(([, name]) => !NOT_WASHING.test(name)
      && Object.keys(KEYWORDS).find((key) => KEYWORDS[key].test(name)) === category)
    // "Cotton" before "Cotton Eco", which takes hours longer.
    .sort(([, a], [, b]) => a.length - b.length)
    .map(([option]) => option);
};

/** Categories to try for a load, or null when it should be split up. */
const categoriesFor = (load, dirt) => {
  const special = SEPARATE.find((item) => load.has(item));
  if (special) {
    if (load.size > 1) return null;
    return ["towels", "bedding"].includes(special) ? [special, "cotton"] : [special];
  }
  if (load.has("jeans") && load.size === 1) return ["denim", "daily"];
  return dirt === "heavy" ? ["cotton", "daily"] : ["daily", "cotton"];
};

// Embedded 80px copy of images/logo.png for single-file installs.
const LOGO = "data:image/webp;base64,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";

const STYLES = `
  :host{display:block}
  ha-card{display:block;box-sizing:border-box;height:552px;overflow-x:hidden;overflow-y:auto;scrollbar-width:thin;padding:16px;color:var(--primary-text-color);container-type:inline-size}
  ha-icon{--mdc-icon-size:20px;flex:none}
  p{margin:0}
  .muted{color:var(--secondary-text-color)}
  header{display:flex;align-items:center;gap:12px;min-height:40px}
  header .badge{width:40px;height:40px;flex:none}
  header div{min-width:0}
  h2{margin:0;font-size:1rem;font-weight:500;line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  header p{font-size:.875rem;line-height:1.35}
  h3{margin:16px 0 8px;font-size:.875rem;font-weight:500;color:var(--secondary-text-color)}
  button,select{font:inherit;font-size:.875rem;color:inherit;box-sizing:border-box;min-height:44px;line-height:1.25;
    background:var(--secondary-background-color);border:1px solid transparent;border-radius:12px;padding:8px 14px}
  button{cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px}
  button:focus-visible,select:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}
  button:disabled,select:disabled{opacity:.5;cursor:default}
  button.primary{background:var(--primary-color);color:var(--text-primary-color,#fff);font-weight:500}
  button.danger{background:var(--error-color);color:#fff;font-weight:500}
  .actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
  .actions button{flex:1 1 130px}
  .grid{display:grid;gap:8px;grid-template-columns:repeat(auto-fill,minmax(88px,1fr))}
  .grid.programs{max-height:292px;overflow-y:auto;overscroll-behavior:contain;padding:2px;margin:0 -2px;scrollbar-width:thin}
  .grid button{flex-direction:column;gap:4px;padding:10px 6px;min-height:72px;line-height:1.2;
    font-size:.8125rem;overflow-wrap:anywhere;hyphens:auto}
  .grid ha-icon{--mdc-icon-size:24px;color:var(--secondary-text-color)}
  [aria-pressed=true]{border-color:var(--primary-color);
    background:color-mix(in srgb,var(--primary-color) 16%,var(--card-background-color,#fff))}
  [aria-pressed=true] ha-icon{color:var(--primary-color)}
  .segments{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px}
  .rows{display:grid;gap:0 24px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));margin-top:12px}
  .row{display:flex;align-items:center;gap:12px;min-height:52px;font-size:.875rem}
  .row ha-icon{color:var(--secondary-text-color)}
  .row>span{flex:1;min-width:0}
  .row select{max-width:55%;min-width:0;text-overflow:ellipsis}
  .switch{position:relative;width:48px;min-height:28px;height:28px;padding:0;border-radius:14px;background:var(--disabled-color,#9e9e9e)}
  .switch::after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .15s}
  .switch[aria-checked=true]{background:var(--primary-color)}
  .switch[aria-checked=true]::after{transform:translateX(20px)}
  .chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
  .chip{display:inline-flex;align-items:center;gap:6px;font-size:.8125rem;padding:5px 10px 5px 8px;border-radius:16px;
    background:var(--secondary-background-color)}
  .chip ha-icon{--mdc-icon-size:16px;color:var(--secondary-text-color)}
  .note{display:flex;gap:10px;align-items:flex-start;margin-top:16px;padding:10px 12px;border-radius:12px;
    font-size:.875rem;line-height:1.4;background:color-mix(in srgb,var(--note,var(--primary-color)) 14%,transparent)}
  .note ha-icon{color:var(--note,var(--primary-color))}
  .note.warning{--note:var(--warning-color,#ffa600)}
  .note.error{--note:var(--error-color,#db4437)}
  .center{text-align:center}
  .ring{--progress:0%;width:188px;height:188px;margin:20px auto 14px;display:grid;place-items:center;
    border-radius:50%;position:relative;
    background:conic-gradient(var(--primary-color) var(--progress),var(--divider-color) 0)}
  .ring[hidden]{display:none}
  .drum{position:absolute;inset:7px;overflow:hidden;border-radius:50%;box-sizing:border-box;
    border:9px solid #c9d1d8;outline:4px solid var(--card-background-color,#fff);outline-offset:-1px;
    background:radial-gradient(circle at 50% 45%,#41586d,#14212e 78%);box-shadow:inset 0 0 0 2px #7d8a96}
  .rotor{position:absolute;inset:0;border-radius:50%;
    background:radial-gradient(circle,#0b1620 1.4px,transparent 1.9px) 0 0/13px 13px}
  .rotor::before,.rotor::after{content:"";position:absolute;left:50%;top:50%;width:13px;height:50%;margin-left:-6.5px;
    transform-origin:50% 0;border-radius:7px;background:linear-gradient(transparent 62%,#8a9aa8 62%)}
  .rotor::after{transform:rotate(120deg)}
  .rotor i{position:absolute;left:50%;top:50%;width:13px;height:50%;margin-left:-6.5px;transform-origin:50% 0;
    transform:rotate(240deg);border-radius:7px;background:linear-gradient(transparent 62%,#8a9aa8 62%)}
  .clothes{position:absolute;inset:0}
  .clothes i{position:absolute;width:44%;height:32%;left:28%;bottom:4%;border-radius:46% 54% 42% 58%;background:#e8776d}
  .clothes i:nth-child(2){left:10%;bottom:12%;background:#f1c65b;transform:rotate(38deg)}
  .clothes i:nth-child(3){left:48%;bottom:12%;background:#6fb7a8;transform:rotate(-34deg)}
  .water{position:absolute;left:-40%;width:180%;height:120%;top:100%;border-radius:42%;
    background:#4db4dd80;transition:top 1.5s ease}
  .glass{position:absolute;inset:0;border-radius:50%;
    background:radial-gradient(ellipse 45% 22% at 34% 17%,#ffffff40,transparent),radial-gradient(circle,#0a1622a6 22%,transparent 66%)}
  .wash .water{top:54%;animation:sway 3s ease-in-out infinite alternate}
  .rinse .water{top:42%;animation:sway 2.4s ease-in-out infinite alternate}
  .wash .rotor{animation:rock 6s ease-in-out infinite alternate}
  .rinse .rotor{animation:rock 8s ease-in-out infinite alternate}
  .wash .clothes{animation:tumble 3s ease-in-out infinite alternate}
  .rinse .clothes{animation:tumble 4s ease-in-out infinite alternate}
  .dry .rotor,.dry .clothes{animation:turn 3.2s linear infinite}
  .spin .rotor{animation:turn .9s linear infinite}
  .spin .clothes{animation:turn .7s linear infinite}
  .readout{position:relative;color:#fff;text-align:center;text-shadow:0 1px 6px #071627;line-height:1.1}
  .time{display:block;font-size:2.1rem;font-weight:600;font-variant-numeric:tabular-nums}
  .unit{font-size:.75rem}
  .readout ha-icon{--mdc-icon-size:56px}
  .phase{font-size:1.125rem;font-weight:500}
  .center .muted{font-size:.875rem;margin-top:4px}
  @keyframes turn{to{transform:rotate(360deg)}}
  @keyframes rock{from{transform:rotate(-150deg)}to{transform:rotate(150deg)}}
  @keyframes tumble{from{transform:rotate(-38deg)}to{transform:rotate(38deg)}}
  @keyframes sway{from{transform:rotate(-5deg)}to{transform:rotate(5deg) translateY(-3%)}}
  @media(prefers-reduced-motion:reduce){.drum *{animation:none!important;transition:none!important}}
`;

const Base = globalThis.HTMLElement ?? class {};

class LaundryPilotCard extends Base {
  constructor() {
    super();
    this.view = "home";
    this.load = new Set();
    this.dirt = "normal";
    this.entities = {};
  }

  setConfig(config) {
    for (const key of ["entities", "programs"]) {
      if (config[key] != null && (typeof config[key] !== "object" || Array.isArray(config[key]))) {
        throw new Error(`${CARD_TYPE}: "${key}" must be a mapping.`);
      }
    }
    for (const [category, values] of Object.entries(config.programs ?? {})) {
      if (!Array.isArray(values)) throw new Error(`${CARD_TYPE}: "programs.${category}" must be a list.`);
    }
    this.config = config;
    this.resolve();
    this.render();
  }

  set hass(hass) {
    const previous = this._hass;
    this._hass = hass;
    // formatEntityState is replaced once translations have been loaded.
    const changed = ["entities", "devices", "locale", "formatEntityState"].some((key) => previous?.[key] !== hass[key]);
    if (changed) this.resolve();
    if (changed || Object.values(this.entities).some((id) => previous.states[id] !== hass.states[id])) this.render();
  }

  get hass() { return this._hass; }

  connectedCallback() {
    this.render();
    clearInterval(this.clock);
    this.clock = setInterval(() => this.updateClock(), 5000);
  }

  disconnectedCallback() {
    clearInterval(this.clock);
  }

  resolve() {
    if (!this.config || !this._hass) return;
    const { prefix, device, entities } = this.config;
    this.entities = {};
    if (prefix) {
      for (const [role, { id }] of Object.entries(ROLES)) {
        if (id) this.entities[role] = id.replace(".", `.${prefix}_`);
      }
    }
    if (device) Object.assign(this.entities, findEntities(this._hass, device, true));
    for (const [role, id] of Object.entries(entities ?? {})) if (id) this.entities[role] = id;
  }

  get text() { return textFor(this._hass); }

  state(role) {
    const entity = this._hass.states[this.entities[role]];
    if (!entity || entity.state === "unavailable") return undefined;
    // A button that was never pressed is "unknown" and still works.
    return entity.state !== "unknown" || entity.entity_id.startsWith("button.") ? entity : undefined;
  }

  label(entity, value = entity?.state) {
    if (!entity || value == null) return "–";
    return this._hass.formatEntityState?.(entity, value) ?? value;
  }

  get operation() {
    const machine = this.state("operation")?.state.toLowerCase();
    const phase = this.state("phase")?.state.toLowerCase();
    if (STATES.paused.includes(machine) || (!machine && STATES.paused.includes(phase))) return "paused";
    if (STATES.finished.includes(phase) || STATES.finished.includes(machine)) return "finished";
    if (STATES.running.includes(machine) || this.state("running")?.state === "on") return "running";
    return "idle";
  }

  get locked() {
    return Boolean(this._hass.states[this.entities.remote]) && this.state("remote")?.state !== "on";
  }

  /** Program lists for the machine: `programs` first, then a known Samsung table, then names. */
  get matching() {
    const cycle = this.state("cycle");
    const entry = this._hass.entities?.[this.entities.cycle];
    const table = entry?.platform === "localthings" ? COURSE_TABLES[entry.translation_key] : undefined;
    return { table, custom: this.config.programs, label: (value) => this.label(cycle, value) };
  }

  commandValue(role) {
    const id = this.entities[role];
    const entry = this._hass.entities?.[id];
    const commands = SELECT_COMMANDS[entry?.platform]?.[entry?.translation_key];
    if (!commands || !Object.hasOwn(commands, role)) return undefined;
    // A Home Connect start explicitly uses the already selected program.
    const value = commands[role] ?? this.state("cycle")?.state;
    const entity = this._hass.states[id];
    return entity?.state !== "unavailable" && entity?.attributes.options?.includes(value) ? value : undefined;
  }

  canCommand(role) {
    const id = this.entities[role];
    if (id?.startsWith("select.")) return this.commandValue(role) !== undefined;
    return Boolean(this.state(role));
  }

  async write(role, value) {
    if (this.pending || this.locked) return;
    if (["start", "pause", "resume", "stop"].includes(role)) {
      if (!this.canCommand(role)) return;
      if (this.entities[role]?.startsWith("select.")) value = this.commandValue(role);
    } else if (!this.state(role)) return;
    const entity = this.entities[role];
    const domain = entity.split(".")[0];
    const service = { select: "select_option", button: "press", switch: value ? "turn_on" : "turn_off" }[domain];
    if (!service) return;
    if (domain === "select" && !this._hass.states[entity]?.attributes.options?.includes(value)) return;
    this.pending = role;
    this.error = "";
    this.render();
    try {
      const data = { entity_id: entity };
      if (domain === "select") data.option = value;
      await this._hass.callService(domain, service, data);
      this.confirmStop = false;
    } catch (error) {
      this.error = error?.message || this.text.failed;
    } finally {
      this.pending = null;
      this.render();
    }
  }

  navigate(view) {
    this.error = "";
    this.advice = "";
    this.view = view;
    this.render();
  }

  recommend() {
    const categories = categoriesFor(this.load, this.dirt);
    const cycle = this.state("cycle");
    const options = cycle?.attributes.options ?? [];
    const program = categories?.flatMap((category) => programsFor(category, options, this.matching))[0];
    if (!program) {
      this.advice = categories ? this.text.noMatch : this.text.separate;
      this.render();
      return;
    }
    this.proposed = program;
    this.proposedSoil = this.dirt;
    this.navigate("program");
    this.advice = fill(this.text.suggestion, { program: this.label(cycle, program) });
    this.render();
  }

  node(tag, text, className) {
    const element = document.createElement(tag);
    if (text != null) element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  icon(name) {
    const icon = this.node("ha-icon");
    icon.setAttribute("icon", name);
    return icon;
  }

  button(key, text, action, { icon, style = "", disabled = false, pressed } = {}) {
    const button = this.node("button", null, style);
    button.type = "button";
    button.dataset.key = key;
    button.disabled = disabled || Boolean(this.pending);
    if (pressed != null) button.setAttribute("aria-pressed", String(pressed));
    if (icon) button.append(this.icon(icon));
    button.append(this.node("span", text));
    button.addEventListener("click", action);
    return button;
  }

  append(parent, tag, className, ...children) {
    const element = this.node(tag, null, className);
    element.append(...children.filter(Boolean));
    parent.append(element);
    return element;
  }

  note(parent, text, type = "", icon = "mdi:information-outline") {
    const note = this.append(parent, "div", `note ${type}`, this.icon(icon), this.node("span", text));
    if (type === "error") note.setAttribute("role", "alert");
  }

  setting(parent, role) {
    const entity = this.state(role);
    if (!entity) return;
    const title = this.text.settings[role];
    const disabled = this.locked || Boolean(this.pending);
    let control;
    if (entity.attributes.options?.length) {
      control = this.node("select");
      for (const value of entity.attributes.options) {
        const option = this.node("option", this.label(entity, value));
        option.value = value;
        option.toggleAttribute("selected", value === entity.state);
        control.append(option);
      }
      control.addEventListener("change", () => this.write(role, control.value));
    } else if (this.entities[role].startsWith("switch.")) {
      control = this.node("button", null, "switch");
      control.type = "button";
      control.setAttribute("role", "switch");
      control.setAttribute("aria-checked", String(entity.state === "on"));
      control.addEventListener("click", () => this.write(role, entity.state !== "on"));
    } else return;
    control.disabled = disabled;
    control.dataset.key = role;
    control.setAttribute("aria-label", title);
    this.append(parent, "div", "row", this.icon(SETTINGS[role]), this.node("span", title), control);
  }

  renderHome(body, operation) {
    const text = this.text;
    if (operation === "idle") {
      const chips = this.node("div", null, "chips");
      for (const [role, icon] of Object.entries(SETTINGS)) {
        const entity = this.state(role);
        if (!entity || !this.entities[role].startsWith("select.") || entity.state === "none") continue;
        this.append(chips, "span", "chip", this.icon(icon),
          this.node("span", role === "rinses" ? `${this.label(entity)} ×` : this.label(entity)));
      }
      if (chips.childNodes.length) body.append(chips);
    }
    if (!this.state("cycle")) {
      if (this.canCommand("start")) this.append(body, "div", "actions",
        this.button("start", text.start, () => this.write("start"),
          { style: "primary", icon: "mdi:play", disabled: this.locked }));
      return;
    }
    this.append(body, "div", "actions",
      this.button("choose", text.choose, () => { this.proposed = null; this.navigate("program"); },
        { style: "primary", icon: "mdi:format-list-bulleted" }),
      this.button("recommend", text.recommend, () => this.navigate("assistant"), { icon: "mdi:auto-fix" }));
  }

  renderAssistant(body) {
    const text = this.text;
    body.append(this.node("h3", text.question));
    this.append(body, "div", "grid", ...Object.entries(LAUNDRY).map(([key, icon]) =>
      this.button(`laundry-${key}`, text.laundry[key], () => {
        if (!this.load.delete(key)) this.load.add(key);
        this.advice = "";
        this.render();
      }, { icon, pressed: this.load.has(key) })));
    body.append(this.node("h3", text.dirt));
    this.append(body, "div", "segments", ...["light", "normal", "heavy"].map((key) =>
      this.button(`dirt-${key}`, text[key], () => { this.dirt = key; this.advice = ""; this.render(); },
        { pressed: this.dirt === key })));
    this.append(body, "div", "actions",
      this.button("back", text.back, () => this.navigate("home")),
      this.button("show", text.show, () => this.recommend(), { style: "primary", disabled: !this.load.size }));
  }

  renderProgram(body) {
    const text = this.text;
    const cycle = this.state("cycle");
    const options = cycle?.attributes.options ?? [];
    const selected = this.proposed ?? cycle?.state;
    if (this.advice) this.note(body, this.advice, "", "mdi:auto-fix");
    body.append(this.node("h3", text.program));
    if (options.length) {
      const { matching } = this;
      const icons = new Map(Object.entries(CATEGORY_ICONS).flatMap(([category, icon]) =>
        programsFor(category, options, matching).map((option) => [option, icon])));
      this.append(body, "div", "grid programs", ...options.map((value) =>
        this.button(`program-${value}`, this.label(cycle, value), () => {
          this.proposed = value;
          this.proposedSoil = null;
          this.advice = "";
          this.render();
        }, { icon: icons.get(value) ?? "mdi:washing-machine", pressed: value === selected })));
    } else body.append(this.node("p", text.noPrograms, "muted"));

    const change = Boolean(cycle && selected !== cycle.state);
    if (!change) {
      const rows = this.node("div", null, "rows");
      for (const role of Object.keys(SETTINGS)) this.setting(rows, role);
      if (rows.childNodes.length) body.append(rows);
    }
    const soil = this.state("soil");
    const offerSoil = !change && this.advice && soil?.attributes.options?.includes(this.proposedSoil)
      && soil.state !== this.proposedSoil;
    this.append(body, "div", "actions",
      this.button("back", text.back, () => this.navigate("home")),
      offerSoil && this.button("soil-apply", text.applySoil, () => this.write("soil", this.proposedSoil),
        { disabled: this.locked }),
      change
        ? this.button("apply", text.apply, () => this.write("cycle", selected),
          { style: "primary", icon: "mdi:check", disabled: this.locked || !options.includes(selected) })
        : this.canCommand("start") && this.button("start", text.start, () => this.write("start"),
          { style: "primary", icon: "mdi:play", disabled: this.locked || !cycle }));
  }

  time(timestamp) {
    const { language, time_format: format, time_zone: zone } = this._hass.locale ?? {};
    const options = { hour: "numeric", minute: "2-digit" };
    if (format === "12") options.hour12 = true;
    if (format === "24") options.hourCycle = "h23";
    if (zone === "server") options.timeZone = this._hass.config?.time_zone;
    return new Intl.DateTimeFormat(format === "system" ? undefined : language, options).format(timestamp);
  }

  get finishTime() {
    const timestamp = Date.parse(this.state("finish")?.state);
    return Number.isFinite(timestamp) ? timestamp : null;
  }

  get minutes() {
    if (this.operation === "running" && this.finishTime != null) {
      return Math.max(0, Math.ceil((this.finishTime - Date.now()) / 60000));
    }
    const remaining = this.state("remaining");
    const factor = { min: 1, s: 1 / 60, h: 60 }[remaining?.attributes.unit_of_measurement ?? "min"];
    const value = Number(remaining?.state);
    return remaining && factor && Number.isFinite(value) ? Math.ceil(value * factor) : null;
  }

  updateClock() {
    const time = this.shadowRoot?.querySelector(".time");
    const { minutes } = this;
    if (time && minutes != null) {
      time.textContent = `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
    }
  }

  // The drum stays in the DOM between updates, otherwise its animation would restart each time.
  renderDrum(operation) {
    const { ring, drum, readout } = this.parts;
    ring.hidden = !["running", "paused", "finished"].includes(operation) || this.view !== "home";
    if (ring.hidden) return;
    const phase = this.state("phase")?.state ?? "";
    const motion = operation === "running" && !NO_MOTION.test(phase)
      ? MOTION.find(([pattern]) => pattern.test(phase))?.[1] ?? "" : "";
    if (drum.className !== `drum ${motion}`) drum.className = `drum ${motion}`;
    const value = Number(this.state("progress")?.state ?? NaN);
    const progress = operation === "finished" ? 100 : value;
    const known = progress >= 0 && progress <= 100;
    ring.style.setProperty("--progress", known ? `${progress}%` : "0%");
    for (const [name, content] of Object.entries({
      role: "progressbar", "aria-label": this.text.progress,
      "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(progress),
    })) {
      if (known) ring.setAttribute(name, content);
      else ring.removeAttribute(name);
    }
    if (operation === "finished") readout.replaceChildren(this.icon("mdi:check-bold"));
    else if (this.minutes == null) readout.replaceChildren(this.icon(operation === "paused" ? "mdi:pause" : "mdi:washing-machine"));
    else {
      readout.replaceChildren(this.node("span", null, "time"), this.node("span", this.text.remaining, "unit"));
      this.updateClock();
    }
  }

  renderCycle(body, operation) {
    const text = this.text;
    const caption = this.append(body, "div", "center");
    if (operation === "finished") {
      const since = Date.parse((this.state("phase") ?? this.state("operation"))?.last_changed);
      caption.append(this.node("p", text.finished, "phase"));
      if (Number.isFinite(since)) caption.append(this.node("p", fill(text.finishedSince, { time: this.time(since) }), "muted"));
      return;
    }
    const phase = this.state("phase");
    caption.append(this.node("p", operation === "paused" ? text.paused : phase ? this.label(phase) : text.running, "phase"));
    if (operation === "running" && this.finishTime != null) {
      caption.append(this.node("p", fill(text.finishAt, { time: this.time(this.finishTime) }), "muted"));
    }
    if (this.confirmStop) {
      this.note(body, text.stopQuestion, "warning", "mdi:alert-outline");
      this.append(body, "div", "actions",
        this.button("stop-keep", text.stopKeep, () => { this.confirmStop = false; this.render(); }),
        this.button("stop-confirm", text.stopConfirm, () => this.write("stop"), { style: "danger", disabled: this.locked }));
      return;
    }
    const paused = operation === "paused";
    // LocalThings continues a paused cycle with its start button.
    const samsung = this.config.prefix || this._hass.entities?.[this.entities.start]?.platform === "localthings";
    const role = !paused ? "pause" : !this.canCommand("resume") && samsung ? "start" : "resume";
    const actions = this.append(body, "div", "actions",
      this.canCommand(role) && this.button("toggle", paused ? text.resume : text.pause, () => this.write(role),
        { style: "primary", icon: paused ? "mdi:play" : "mdi:pause", disabled: this.locked }),
      this.canCommand("stop") && this.button("stop", text.stop, () => { this.confirmStop = true; this.render(); },
        { icon: "mdi:stop", disabled: this.locked }));
    if (!actions.childNodes.length) actions.remove();
  }

  /** Text shown instead of the controls while there is nothing to control. */
  get problem() {
    const ids = Object.values(this.entities);
    if (!ids.length) return this.config.device ? "noWasher" : "setup";
    if (!ids.some((id) => this._hass.states[id])) return "noWasher";
    return ["cycle", "operation", "phase", "running"].some((role) => this.state(role)) ? null : "offline";
  }

  get title() {
    const device = this._hass.devices?.[this.config.device];
    return this.config.title || device?.name_by_user || device?.name || this.text.name;
  }

  build() {
    const root = this.attachShadow({ mode: "open" });
    const card = this.node("ha-card");
    const header = this.node("header");
    const badge = this.node("img", null, "badge");
    badge.alt = "";
    badge.src = LOGO;
    header.append(badge);
    const title = this.node("h2");
    const subtitle = this.node("p", null, "muted");
    this.append(header, "div", "", title, subtitle);
    const drum = this.node("div", null, "drum");
    drum.setAttribute("aria-hidden", "true");
    this.append(drum, "div", "rotor", this.node("i"));
    this.append(drum, "div", "clothes", this.node("i"), this.node("i"), this.node("i"));
    this.append(drum, "div", "water");
    this.append(drum, "div", "glass");
    const readout = this.node("div", null, "readout");
    const ring = this.node("div", null, "ring");
    ring.append(drum, readout);
    const body = this.node("div");
    card.append(header, ring, body);
    root.append(this.node("style", STYLES), card);
    this.parts = { card, title, subtitle, ring, drum, readout, body };
  }

  render() {
    if (!this.config || !this._hass) return;
    if (!this.parts) this.build();
    const { text, problem } = this;
    const operation = problem ? "idle" : this.operation;
    if (operation !== this.lastOperation) {
      this.confirmStop = false;
      if (["running", "paused"].includes(operation)) {
        this.view = "home";
        this.proposed = null;
        this.advice = "";
      }
    }
    if (operation !== this.lastOperation || this.view !== this.lastView) {
      this.parts.card.scrollTop = 0;
    }
    this.lastView = this.view;
    this.lastOperation = operation;

    this.parts.title.textContent = this.title;
    const status = { idle: text.ready, running: text.running, paused: text.paused, finished: text.finished }[operation];
    const cycle = this.state("cycle") ?? this.state("current_program");
    this.parts.subtitle.textContent = problem ? "" : [cycle && this.label(cycle), status].filter(Boolean).join(" · ");
    this.renderDrum(problem ? "idle" : operation);

    const body = this.node("div");
    if (problem) this.note(body, text[problem], problem === "setup" ? "" : "warning");
    else {
      if (["running", "paused"].includes(operation)) this.renderCycle(body, operation);
      else if (this.view === "assistant") this.renderAssistant(body);
      else if (this.view === "program") this.renderProgram(body);
      else {
        if (operation === "finished") this.renderCycle(body, operation);
        this.renderHome(body, operation);
      }
      if (this.view === "assistant" && this.advice) this.note(body, this.advice);
      if (this.locked) this.note(body, text.locked, "warning", "mdi:remote-off");
    }
    if (this.error) this.note(body, this.error, "error", "mdi:alert-circle-outline");
    this.replaceBody(body);
  }

  // Replaces the body only when it looks different, and keeps focus and scroll position.
  replaceBody(body) {
    const previous = this.parts.body;
    if (previous.isEqualNode(body)) return;
    const focused = this.shadowRoot.activeElement?.dataset.key;
    const scroll = previous.querySelector(".programs")?.scrollTop;
    previous.replaceWith(body);
    this.parts.body = body;
    const list = body.querySelector(".programs");
    if (list && scroll != null) list.scrollTop = scroll;
    else if (list) {
      const pressed = list.querySelector("[aria-pressed=true]");
      if (pressed) list.scrollTop = pressed.offsetTop - list.offsetTop - 8;
    }
    if (focused) body.querySelector(`[data-key="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
  }

  getCardSize() { return 11; }

  getGridOptions() { return { columns: 12, min_columns: 6, rows: 10 }; }

  static getStubConfig(hass) {
    const device = findWasher(hass);
    return device ? { device } : {};
  }

  static getConfigForm() {
    const text = pageText();
    return {
      schema: [
        { name: "device", selector: { device: {} } },
        { name: "title", selector: { text: {} } },
        {
          name: "entities",
          type: "expandable",
          title: text.editor.entities,
          icon: "mdi:tune",
          schema: Object.entries(ROLES).map(([name, { domains }]) => (
            { name, selector: { entity: { filter: [{ domain: domains }] } } })),
        },
      ],
      computeLabel: (field) => text.editor[field.name],
      computeHelper: (field) => text.helper[field.name],
    };
  }
}

if (globalThis.customElements && !customElements.get(CARD_TYPE)) {
  customElements.define(CARD_TYPE, LaundryPilotCard);
  const text = pageText();
  (window.customCards ||= []).push({
    type: CARD_TYPE,
    name: "Laundry Pilot Card",
    description: text.description,
    preview: true,
    documentationURL: DOCS,
    getEntitySuggestion: (hass, entityId) => {
      const device = hass.entities?.[entityId]?.device_id;
      return device && Object.values(findEntities(hass, device)).includes(entityId)
        ? { config: { type: `custom:${CARD_TYPE}`, device } } : null;
    },
  });
}

export { COURSE_TABLES, LaundryPilotCard, categoriesFor, findEntities, programsFor };
