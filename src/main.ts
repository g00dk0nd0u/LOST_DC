import "./style.css";
import { View } from "./render/scene";
import { portrait } from "./render/assets";
import { rooms, actors, roomAt } from "./data/world";
import {
  opening,
  conversation,
  objectives,
  type Conversation,
} from "./data/dialogue";
import {
  fresh,
  load,
  save,
  advance,
  move,
  restore,
  decide,
  recover,
  guardStart,
  tickGuard,
  type State,
} from "./game/state";
import { pathfind } from "./game/navigation";
const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = `<main class="game-shell"><header><a class="brand" href="#" aria-label="Last Shift home"><span class="brand-icon">ϟ</span><div>LAST SHIFT<small>SEVEN DAYS IN KYUSHU</small></div></a><div class="chapter-heading"><span class="overline">DAY 01 <i></i> THE BLACKOUT</span><p>A little light goes a long way.</p></div><button class="menu-button" id="pause" aria-label="Pause game"><span class="pause-bars"></span></button></header><section id="world" aria-label="Axonometric game world"><canvas id="scene"></canvas><div id="room-labels"></div><div class="vignette"></div><div class="scene-grain"></div><div class="top-hud"><div class="location"><span class="live-dot"></span><span id="location">RECEPTION</span><small>KYUSHU CAMPUS · LEVEL 01</small></div><div class="fuel"><span>EMERGENCY POWER</span><strong id="fuel">72:00 <small>HRS</small></strong><div class="fuel-track"><i></i></div></div></div><div class="objective"><span>YOUR NEXT MOVE</span><div><b>◇</b><p id="objective"></p></div></div><div class="resource-hud"><div><span class="heart">♥</span><span id="hp">68</span><small>HP</small></div><div><span>↯</span><span id="stamina">100</span><small>STA</small></div><div><span>▰</span><span id="battery">100</span><small>NV</small></div></div><div id="alert" role="status"></div><div class="controls"><div class="stick-area"><div id="stick" role="application" aria-label="Movement joystick. Drag to walk."><div class="stick-cross"></div><div id="thumb"></div></div><span class="control-label">MOVE <small> / WASD</small></span></div><div class="right-controls"><div class="minor-controls"><button id="night" aria-label="Toggle night vision">◉<small>NIGHT VISION</small></button><button id="sprint" aria-label="Hold to sprint">»<small>HOLD TO RUN</small></button></div><button id="interact"><span>✦</span><small id="interact-label">LOOK AROUND</small></button></div></div><div id="toast" role="status"></div><div class="scene-footer"><span>TAP THE FLOOR TO WALK</span><span id="clock">19:14</span></div></section><footer><div class="chapter-progress"><span>01 <i>/ 07</i></span><small>THE BLACKOUT</small></div><nav aria-label="Game tools"><button id="map">▧ <span>Map</span></button><button id="journal">▤ <span>Journal</span></button><button id="inventory">▣ <span>Pack</span></button><button id="encyclopedia">▥ <span>Field notes</span></button></nav><span class="save-status" id="save-status">● LOCAL SAVE</span></footer></main><div id="modal-root"></div>`;
function setting(key: string, fallback: string) {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}
function setSetting(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    notify("Settings cannot be saved in this browser.");
  }
}
let state: State = load() || fresh();
const resumed = state.elapsed > 0 || state.stage > 0;
let guard = guardStart(),
  path: [number, number][] = [],
  axis = { x: 0, y: 0 },
  keys = new Set<string>(),
  sprinting = false,
  modal = false,
  inactive = false,
  manualPause = false,
  acc = 0,
  last = performance.now(),
  autosave = 0,
  textTimer: number | undefined,
  textSpeed = Number(setting("last-shift.text-speed", "24"));
let audio: AudioContext | undefined, osc: OscillatorNode | undefined;
const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
const view = new View($("#scene") as HTMLCanvasElement, $("#room-labels"));
const modalRoot = $("#modal-root");
function notify(text: string) {
  $("#toast").textContent = text;
  $("#toast").classList.add("show");
  window.setTimeout(() => $("#toast").classList.remove("show"), 3500);
}
function persist() {
  const ok = save(state);
  $("#save-status").textContent = ok ? "● SAVED LOCALLY" : "! SAVE UNAVAILABLE";
  return ok;
}
function close() {
  clearInterval(textTimer);
  modalRoot.innerHTML = "";
  modal = false;
  keys.clear();
  axis = { x: 0, y: 0 };
  last = performance.now();
}
function panel(title: string, kicker: string, body: string) {
  modal = true;
  keys.clear();
  axis = { x: 0, y: 0 };
  modalRoot.innerHTML = `<div class="scrim"><section class="panel" role="dialog" aria-modal="true" aria-label="${title}"><button class="close" aria-label="Close menu">×</button><span class="overline">${kicker}</span><h2>${title}</h2>${body}</section></div>`;
  $(".close").onclick = close;
  $(".close").focus();
}
function talk(c: Conversation) {
  modal = true;
  clearInterval(textTimer);
  keys.clear();
  axis = { x: 0, y: 0 };
  const a = actors.find((a) => a.id === c.speaker);
  const pic = a ? portrait(a, true) : "";
  modalRoot.innerHTML = `<div class="dialogue-scrim"><section class="dialogue" role="dialog" aria-modal="true" aria-label="${a?.name || "The blackout"}"><div class="dialogue-top">${a ? `<img class="portrait" src="${pic}" alt="Portrait of ${a.name}">` : '<span class="opening-mark">ϟ</span>'}<div><span class="overline">${c.eyebrow}</span><h2>${a?.name || "When the valley went quiet."}</h2><small>${a?.role || "DAY 1 — THE BLACKOUT"}</small></div><button class="skip" aria-label="Show full text">»</button></div><p class="dialogue-text"></p><div class="choices"></div><div class="dialogue-foot">${a ? `“${a.line}”` : "An original story. A fictional facility."}<span>TIME IS PAUSED</span></div></section></div>`;
  const textEl = $(".dialogue-text");
  let i = 0;
  function full() {
    clearInterval(textTimer);
    textEl.textContent = c.text;
  }
  textTimer = window.setInterval(() => {
    i += 2;
    textEl.textContent = c.text.slice(0, i);
    if (i >= c.text.length) clearInterval(textTimer);
  }, textSpeed);
  $(".skip").onclick = full;
  for (const choice of c.choices) {
    const b = document.createElement("button");
    b.textContent = choice.label;
    b.onclick = () => {
      full();
      state.history.push(
        `${a?.name || "Opening"}: ${c.text}`,
        `You: ${choice.label}`,
      );
      const effect = choice.effect;
      if (effect === "begin") {
        close();
        notify("Find Mara. Drag the stick or tap the floor.");
        return;
      }
      if (effect === "puzzle") {
        puzzle();
        return;
      }
      if (effect === "accept") {
        state.stage = 1;
        notify("Objective updated · Find Iman in Auxiliary Power");
      }
      if (["neighbors", "team", "ask"].includes(effect || "")) {
        decide(state, effect!);
        notify("Your choice will travel with the team.");
      }
      if (effect === "recover") {
        recover(state);
        notify("HP and night-vision battery restored.");
        persist();
      }
      if (choice.reply) {
        state.history.push(`${a?.name}: ${choice.reply}`);
        talk({
          speaker: c.speaker,
          eyebrow: c.eyebrow,
          text: choice.reply,
          choices: [
            {
              label:
                state.stage === 4 ? "End the shift" : "Back to the facility",
              effect: state.stage === 4 ? "checkpoint" : "exit",
              reply: "",
            },
          ],
        });
      } else {
        close();
        if (effect === "checkpoint") checkpoint();
        persist();
      }
    };
    $(".choices").append(b);
  }
  $(".choices button").focus();
  updateHud();
}
function checkpoint() {
  persist();
  panel(
    "A little light.",
    "DAY 1 / CHAPTER CHECKPOINT",
    `<p class="lead">At 19:38, a voice answers from the valley.</p><p>It isn’t a rescue. Not yet. But it is a person who knows you’re here. In the lounge, someone laughs for the first time since the lights went out.</p><blockquote>${state.choice === "neighbors" ? "Mara adds three names to the head count. Nobody objects." : state.choice === "team" ? "Mara folds the staff list carefully. Outside, Eli takes another cup of soup to the gate." : "Eli goes to the gate with a notebook and two cups of soup. First, he listens."}</blockquote><div class="checkpoint-stats"><span>LINK<br><b>RESTORED</b></span><span>TEAM<br><b>TOGETHER</b></span><span>YOU<br><b>STILL HERE</b></span></div><p class="muted">The opening chapter ends here. Your progress is saved. Days 2–7 are planned for a future milestone.</p><button class="primary" id="keep">Stay a little longer</button>`,
  );
  $("#keep").onclick = close;
}
function puzzle() {
  if (state.stage !== 1) {
    notify(
      state.stage < 1
        ? "Talk to Mara first."
        : "The auxiliary link is already restored.",
    );
    close();
    return;
  }
  let values = [0, 0, 0];
  const target = [2, 1, 3],
    glyphs = ["—", "I", "II", "III"];
  panel(
    "Give the radio a voice.",
    "AUXILIARY LINK / SIGNAL MATCH",
    `<p>Match the three signals to the marks on Iman’s note. This is a fictional game interface.</p><div class="iman-note">“Two breaths. One step. Three tries. You’ve got this.” — Iman</div><div class="signal-grid">${target.map((t, i) => `<div><small>SIGNAL ${i + 1} · TARGET ${glyphs[t]}</small><button class="signal" data-index="${i}" aria-label="Cycle signal ${i + 1}">○</button></div>`).join("")}</div><p id="signal-status" role="status">Tap a signal to cycle it.</p><button id="send" class="primary">Send the link →</button>`,
  );
  document.querySelectorAll<HTMLButtonElement>(".signal").forEach(
    (b) =>
      (b.onclick = () => {
        const i = Number(b.dataset.index);
        values[i] = (values[i] + 1) % 4;
        b.textContent = glyphs[values[i]];
        b.classList.toggle("matched", values[i] === target[i]);
      }),
  );
  $("#send").onclick = () => {
    if (values.every((v, i) => v === target[i])) {
      restore(state);
      persist();
      close();
      notify("AUXILIARY LINK ONLINE · Return to Mara");
      talk(conversation("iman", 2));
    } else
      $("#signal-status").textContent =
        "Not quite in sync. Compare the signals with the targets.";
  };
}
function interact() {
  if (modal) return;
  const closest = actors
    .map((a) => ({ ...a, dist: Math.hypot(a.x - state.x, a.z - state.z) }))
    .sort((a, b) => a.dist - b.dist)[0];
  if (closest.dist < 2.5) {
    talk(conversation(closest.id, state.stage));
    return;
  }
  notify(
    roomAt(state.x, state.z)?.description ||
      "The corridor carries every sound. Watch the visitor’s flashlight.",
  );
}
$("#interact").onclick = interact;
function toggleNight() {
  state.night = !state.night && state.battery > 0;
  if (state.night) {
    state.nvUsed = true;
    notify("Night vision on · battery drains while active");
  }
  updateHud();
}
$("#night").onclick = toggleNight;
$("#pause").onclick = pause;
function pause() {
  panel(
    "Take a breath.",
    "LAST SHIFT / PAUSED",
    `<p>Nothing moves while you’re away. Your shift can wait.</p><div class="menu-stack"><button id="resume" class="primary">Resume shift</button><button id="save">Save progress</button><button id="audio">Ambient audio: ${audio?.state === "running" ? "on" : "off"}</button><label>Text speed<select id="text-speed"><option value="40">Unhurried</option><option value="24">Standard</option><option value="5">Fast</option></select></label><label><input id="motion" type="checkbox" ${document.body.classList.contains("reduce-motion") ? "checked" : ""}> Reduce visual motion</label><button id="restart">Start a new shift…</button></div><p class="muted">Local saves stay in this browser. Keyboard: WASD / arrows to walk, E to talk, N for night vision, Shift to run, Esc to pause. Pinch or scroll to zoom.</p>`,
  );
  $("#resume").onclick = close;
  $("#save").onclick = () =>
    notify(
      persist()
        ? "Progress saved on this device."
        : "Storage unavailable. Keep this tab open.",
    );
  ($("#text-speed") as HTMLSelectElement).value = String(textSpeed);
  $("#text-speed").onchange = (e) => {
    textSpeed = Number((e.target as HTMLSelectElement).value);
    setSetting("last-shift.text-speed", String(textSpeed));
  };
  $("#motion").onchange = (e) =>
    document.body.classList.toggle(
      "reduce-motion",
      (e.target as HTMLInputElement).checked,
    );
  $("#audio").onclick = () => {
    if (!audio) {
      audio = new AudioContext();
      osc = audio.createOscillator();
      const gain = audio.createGain();
      gain.gain.value = 0.015;
      osc.type = "sine";
      osc.frequency.value = 73.42;
      osc.connect(gain).connect(audio.destination);
      osc.start();
    } else if (audio.state === "running") audio.suspend();
    else audio.resume();
    $("#audio").textContent =
      `Ambient audio: ${audio.state === "running" ? "on" : "off"}`;
  };
  $("#restart").onclick = () => {
    panel(
      "A fresh shift?",
      "REPLACE LOCAL SAVE",
      `<p>This replaces your current chapter progress on this device.</p><button id="confirm-restart" class="primary">Start over</button>`,
    );
    $("#confirm-restart").onclick = () => {
      state = fresh();
      guard = guardStart();
      path = [];
      persist();
      talk(opening);
    };
  };
}
$("#map").onclick = () => {
  panel(
    "Know your way back.",
    "KYUSHU CAMPUS / LEVEL 01",
    `<p>Tap a room to walk there. Doors connect through the central corridor. The visitor is patrolling that corridor.</p><div class="map-grid">${rooms.slice(0, 3).map(mapRoom).join("")}<div class="map-corridor">← CENTRAL CORRIDOR → <span>⚠ Visitor reported</span></div>${rooms.slice(3).map(mapRoom).join("")}</div><p class="muted">◇ Your location: ${roomAt(state.x, state.z)?.name || "Central Corridor"}. Room travel follows collision-aware paths.</p>`,
  );
  document.querySelectorAll<HTMLElement>("[data-room]").forEach(
    (b) =>
      (b.onclick = () => {
        const r = rooms.find((r) => r.id === b.dataset.room)!;
        path = pathfind([state.x, state.z], r.entry);
        close();
        notify(
          path.length
            ? `Walking to ${r.name} · use the stick to stop`
            : "No clear route from here.",
        );
      }),
  );
};
function mapRoom(r: (typeof rooms)[number]) {
  return `<button data-room="${r.id}" class="map-room ${roomAt(state.x, state.z)?.id === r.id ? "current" : ""}"><small>${r.tag}</small>${r.name}<span>WALK HERE ↗</span></button>`;
}
$("#journal").onclick = () => {
  panel(
    "The shift so far.",
    "QUEST & CONVERSATION JOURNAL",
    `<ol class="quest-list">${objectives.map((o, i) => `<li class="${i < state.stage ? "done" : i === state.stage ? "active" : ""}">${i < state.stage ? "✓ " : ""}${o}</li>`).join("")}</ol><h3>Conversation history</h3><div class="history"></div><p class="muted">Choices affect trust and the chapter’s closing scene. A missing signature is evidence of uncertainty, not guilt.</p>`,
  );
  const h = $(".history");
  if (!state.history.length) h.textContent = "The story is just beginning.";
  for (const entry of state.history) {
    const p = document.createElement("p");
    p.textContent = entry;
    h.append(p);
  }
};
$("#inventory").onclick = () =>
  panel(
    "What you carry.",
    "PACK / 3 OF 8 SLOTS",
    `<ul class="pack-list">${state.inventory.map((v, i) => `<li><span>0${i + 1}</span>${v}</li>`).join("")}</ul><p>A radio with no signal. A monocular with a little charge. A snack that has seen better days. Enough to begin.</p><p class="muted">Food, water, fatigue and expanded inventory management are planned. This chapter uses HP, stamina, battery and generator time.</p>`,
  );
$("#encyclopedia").onclick = () => {
  const entries = [
    [
      "NOC",
      "The Network Operations Center is where staff monitor systems and coordinate responses. Monitoring and restoring are different jobs.",
    ],
    [
      "MMR",
      "A Meet-Me Room brings network connections together. In this fictional chapter, an auxiliary link supports emergency communications.",
    ],
    [
      "UPS",
      "An uninterruptible power supply briefly bridges a power interruption. It is not an unlimited energy source.",
    ],
    [
      "Generator",
      "Generators provide backup power while fuel lasts. Utility restoration is a separate event.",
    ],
    [
      "Cooling",
      "IT equipment produces heat. Power alone does not make racks safe to operate indefinitely.",
    ],
  ];
  panel(
    "Little things worth knowing.",
    "FACILITY FIELD NOTES",
    entries
      .map(
        ([t, d]) =>
          `<details><summary>${t} ${state.stage >= 2 || t === "NOC" ? "" : "· undiscovered"}</summary><p>${state.stage >= 2 || t === "NOC" ? d : "Restore the auxiliary link to unlock this note."}</p></details>`,
      )
      .join("") +
      '<p class="muted">No real switching procedures. No current product specifications are claimed in this slice.</p>',
  );
};
const stick = $("#stick"),
  thumb = $("#thumb");
let stickId = -1;
stick.onpointerdown = (e) => {
  if (modal) return;
  stickId = e.pointerId;
  stick.setPointerCapture(e.pointerId);
  path = [];
  stickMove(e);
};
function stickMove(e: PointerEvent) {
  if (e.pointerId !== stickId) return;
  const r = stick.getBoundingClientRect(),
    x = e.clientX - r.left - r.width / 2,
    y = e.clientY - r.top - r.height / 2,
    len = Math.max(1, Math.hypot(x, y) / 35);
  axis = { x: x / len / 35, y: y / len / 35 };
  thumb.style.transform = `translate(${x / len}px,${y / len}px)`;
}
stick.onpointermove = stickMove;
stick.onpointerup = stick.onpointercancel = () => {
  stickId = -1;
  axis = { x: 0, y: 0 };
  thumb.style.transform = "";
};
$("#sprint").onpointerdown = (e) => {
  sprinting = true;
  $("#sprint").setPointerCapture(e.pointerId);
};
$("#sprint").onpointerup = $("#sprint").onpointercancel = () =>
  (sprinting = false);
const pointers = new Map<number, [number, number]>();
let pinch = 0,
  down: [number, number] = [0, 0];
const canvas = $("#scene");
canvas.onpointerdown = (e) => {
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  down = [e.clientX, e.clientY];
  canvas.setPointerCapture(e.pointerId);
  if (pointers.size === 2) pinch = distance();
};
function distance() {
  const v = [...pointers.values()];
  return Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]);
}
canvas.onpointermove = (e) => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  if (pointers.size === 2) {
    const d = distance();
    view.zoom = Math.max(0.7, Math.min(1.7, (view.zoom * d) / pinch));
    pinch = d;
    view.resize();
  }
};
canvas.onpointerup = (e) => {
  if (
    pointers.size === 1 &&
    Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 8 &&
    !modal
  ) {
    const to = view.ground(e.clientX, e.clientY);
    if (to) path = pathfind([state.x, state.z], to);
  }
  pointers.delete(e.pointerId);
};
canvas.onpointercancel = (e) => pointers.delete(e.pointerId);
canvas.onwheel = (e) => {
  e.preventDefault();
  view.zoom = Math.max(0.7, Math.min(1.7, view.zoom - e.deltaY * 0.001));
  view.resize();
};
window.onkeydown = (e) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key))
    e.preventDefault();
  if (e.key === "Escape") {
    if (modal) close();
    else pause();
  }
  if (modal) return;
  keys.add(e.key.toLowerCase());
  path = [];
  if (!e.repeat && e.key.toLowerCase() === "e") interact();
  if (!e.repeat && e.key.toLowerCase() === "n") toggleNight();
};
window.onkeyup = (e) => keys.delete(e.key.toLowerCase());
window.onblur = () => {
  inactive = true;
  keys.clear();
  axis = { x: 0, y: 0 };
  sprinting = false;
  persist();
  audio?.suspend();
};
window.onfocus = () => {
  inactive = false;
  last = performance.now();
};
document.addEventListener("visibilitychange", () => {
  inactive = document.hidden;
  if (inactive) {
    persist();
    keys.clear();
    axis = { x: 0, y: 0 };
  }
  last = performance.now();
});
window.addEventListener("pagehide", persist);
window.addEventListener("resize", () => view.resize());
new ResizeObserver(() => view.resize()).observe($("#world"));
document.addEventListener("render-lost", () => {
  manualPause = true;
  panel(
    "The view needs a restart.",
    "GRAPHICS CONTEXT INTERRUPTED",
    "<p>Your progress has been saved. Reload this page to resume.</p>",
  );
  persist();
});
function updateHud() {
  $("#objective").textContent = objectives[state.stage];
  $("#hp").textContent = String(Math.round(state.hp));
  $("#battery").textContent = String(Math.floor(state.battery));
  $("#stamina").textContent = String(Math.round(state.stamina));
  $("#fuel").innerHTML =
    `${Math.floor(state.fuel)}:${String(Math.floor((state.fuel % 1) * 60)).padStart(2, "0")} <small>HRS</small>`;
  $("#location").textContent = (
    roomAt(state.x, state.z)?.name || "Central Corridor"
  ).toUpperCase();
  $("#night").classList.toggle("active", state.night);
  const minutes = Math.floor(state.elapsed / 15);
  $("#clock").textContent =
    `${19 + Math.floor((14 + minutes) / 60)}:${String((14 + minutes) % 60).padStart(2, "0")}`;
  const near = actors.find(
    (a) => Math.hypot(a.x - state.x, a.z - state.z) < 2.5,
  );
  $("#interact-label").textContent = near
    ? `TALK · ${near.name.split(" ")[0].toUpperCase()}`
    : "LOOK AROUND";
  $("#interact").classList.toggle("available", !!near);
  $("#alert").textContent = [
    "pursuit",
    "alert",
    "suspicious",
    "search",
  ].includes(guard.mode)
    ? (
        {
          pursuit: "! Spotted · move away from the visitor",
          alert: "! That visitor is looking your way",
          suspicious: "? Something caught their attention",
          search: "… The visitor is searching",
        } as Record<string, string>
      )[guard.mode]
    : "";
  $("#alert").classList.toggle("visible", !!$("#alert").textContent);
}
function step(dt: number) {
  let sx =
      axis.x +
      (keys.has("d") || keys.has("arrowright") ? 1 : 0) -
      (keys.has("a") || keys.has("arrowleft") ? 1 : 0),
    sy =
      axis.y +
      (keys.has("s") || keys.has("arrowdown") ? 1 : 0) -
      (keys.has("w") || keys.has("arrowup") ? 1 : 0);
  let dx = (sx + sy) * 0.707,
    dz = (sy - sx) * 0.707;
  let moving = Math.hypot(dx, dz) > 0.05;
  if (moving) path = [];
  else if (path.length) {
    const p = path[0],
      dist = Math.hypot(p[0] - state.x, p[1] - state.z);
    if (dist < 0.12) path.shift();
    else {
      dx = (p[0] - state.x) / dist;
      dz = (p[1] - state.z) / dist;
      moving = true;
    }
  }
  const sprint = (sprinting || keys.has("shift")) && state.stamina > 5;
  const len = Math.max(1, Math.hypot(dx, dz)),
    speed = (sprint ? 4.2 : 2.9) * dt;
  if (moving) move(state, (dx / len) * speed, (dz / len) * speed);
  advance(state, dt, moving, sprint);
  tickGuard(guard, state, dt);
  const r = roomAt(state.x, state.z);
  if (r && !state.found.includes(r.id)) {
    state.found.push(r.id);
    notify(r.description);
  }
  autosave += dt;
  if (autosave > 10) {
    persist();
    autosave = 0;
  }
}
function frame(now: number) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!modal && !inactive && !manualPause) {
    acc += dt;
    while (acc >= 1 / 30) {
      step(1 / 30);
      acc -= 1 / 30;
    }
  } else acc = 0;
  view.draw(state, guard, dt);
  updateHud();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
if (resumed) {
  notify("Welcome back. Your shift is right where you left it.");
} else talk(opening);
// The test harness is opt-in and excluded from normal play; no production shortcuts in the UI.
if (import.meta.env.DEV && new URLSearchParams(location.search).has("test"))
  Object.assign(window, {
    __game: {
      get state() {
        return state;
      },
      get guard() {
        return guard;
      },
      get metrics() {
        return {
          drawCalls: view.renderer.info.render.calls,
          triangles: view.renderer.info.render.triangles,
          buffer: [view.canvas.width, view.canvas.height],
        };
      },
      step,
      interact,
      close,
      restore: () => restore(state),
      persist,
      setState: (s: Partial<State>) => Object.assign(state, s),
      walk: (x: number, z: number) => {
        path = pathfind([state.x, state.z], [x, z]);
      },
      get path() {
        return path;
      },
    },
  });
