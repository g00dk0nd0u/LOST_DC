import { beginMaraSignal, patchTrainerPoint, signalSwitch, tickMaraSignal, crossoverPanel, beginMaraCrossover, tickMaraCrossover, maraCrossoverFlag, maraSignalFlag } from "./game/mara-signal";
import { rackBays, rackDocked, spareRackRect, pushSpareRack, resetSpareRacks, rackPowerRestored, rackPowerFlag, rackRewardFlag } from "./game/spare-rack";
import { mainFloorMap } from "./main-floor-map";
import { expansionAt, expansionRoomAt, expansionFloors, type CampusFloor, type CampusPortal } from "./data/expansion";
import { travelerArt } from "./data/travelers";
import { travelerAt } from "./game/travelers";
import { interiorResident, shopHours } from "./game/interiors";
import { interiorPortrait } from "./render/interior-cast";
import { adventureFor, resolveAdventure } from "./game/adventures";
import { adventureScenes, type AdventureScene } from "./data/adventures";
import { interiors, interiorAt, outsideDoor, type Interior } from "./data/interiors";
import { rescueDialogue, visitorDialogue } from "./data/region-dialogue";
import { byDistrict, districtAt, exits, flagFor, restPoint, routeStatus, stationPoint, weatherFor, type District } from "./data/region";
import { acceptRescue, completeRescueStop, foundFlag, helpFlag, regionalPhase, rescueStep, restInDistrict, visitAllowed } from "./game/region";
import { regionalMap } from "./ui-region";
import { discoveries, items, knownItem } from "./data/items";
import { itemIcon } from "./render/item-icons";
import { isDogSnack, useItem } from "./game/items";
import { gadgetItems, gadgetKindForItem, gadgetStashes, gadgetStashFound, searchGadgetStash, type GadgetKind } from "./data/gadget-stashes";
import { deployGadget, tickGadgets, GADGETS, type PlacedGadget } from "./game/gadget-effects";
import { GamepadInput, type GamepadFrame } from "./game/gamepad";
import { gadgetIcon } from "./render/gadget-icons";
import { companions, type CompanionId } from "./data/companions";
import { Party, enemyCompanion, isFriendly, storyParty } from "./game/party";
declare const __BUILD_ID__: string;
import { experiment } from "./ui-experiment";
import { facility, machineryLevel } from "./game/facility";
import { finishEnding } from "./game/campaign";
import "./style.css";
import "./desktop-readability.css";
import "./gadget-ui.css";
import { View, type Motion } from "./render/scene";
import { Opening, introPoster } from "./render/intro";
import { roomMusic, type Track } from "./data/score";
import { enemyArt, portrait } from "./render/assets";
import {
  rooms,
  actors,
  roomAt,
  doors,
  clearLine,
  blocked,
  type Point,
} from "./data/world";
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
  spendTime,
  move,
  restore,
  decide,
  recover,
  clock,
  recharge,
  failure,
  retry,
  type State,
} from "./game/state";
import { pathfind } from "./game/navigation";
import {
  createChase,
  tickChase,
  toggleDoor,
  doorCenter,
  roomStatus,
  dawnPatrols,
  expansionPatrol,
  districtPatrol,
  distractDog,
  refuge,
  threat,
  region,
} from "./game/chase";
import { SIM } from "./game/tuning";
import { Audio } from "./game/audio";
import { areaAt, elevation, floorNames, stairs, type Area } from "./data/campus";
import { translate, translateInterface, type Language } from "./i18n";
import { chapters, endings, taskWithPower } from "./data/campaign";
import {
  advanceChapter,
  goal as campaignGoal,
  mark,
  provisions,
} from "./game/campaign";
import { presentEnding, presentTask, words } from "./ui-campaign";
const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = `<main class="game-shell">
  <header><a class="brand" href="#" aria-label="LOST_DC home"><span class="brand-icon">ϟ</span><span>LOST_DC</span></a>
    <div class="shift-time"><span id="day">DAY 01</span><strong id="clock">19:14</strong></div>
    <button class="language" id="language" aria-label="Language">EN / JP</button><button class="menu-button" id="pause" aria-label="Pause game"><span class="pause-bars"></span></button></header>
  <section id="world" aria-label="Axonometric game world">
    <canvas id="scene"></canvas><div class="vignette"></div>
    <div class="top-hud"><div class="location"><span id="location">RECEPTION</span></div>
      <div class="fuel"><span>⛽</span> <strong id="fuel">72:00</strong></div></div>
    <div class="objective"><div><b>◆</b><p id="objective"></p></div></div>
    <div class="resource-hud">
      <div><span class="heart">♥</span><span id="hp">82</span><meter id="hp-meter" min="0" max="100" value="82" aria-label="Health"></meter></div>
      <div><span>ϟ</span><span id="stamina">100</span><meter id="stamina-meter" min="0" max="100" value="100" aria-label="Stamina"></meter></div>
      <div id="battery-row"><span>▣</span><span id="battery">100</span><small>NV</small></div>
    </div>
    <div id="alert" role="status"></div>
    <div id="party-members" class="party-members" aria-label="Party" hidden></div>
    <div id="rpg-event" role="status" aria-live="polite"></div>
    <div id="gadget-markers" aria-hidden="true"></div>
    <button id="place-gadget" hidden><span></span><small>PLACE</small></button>
    <div class="controls">
      <div class="action-controls">
        <button id="sprint" aria-label="Hold to sprint">»<small>RUN</small></button>
        <button id="interact"><span>✦</span><small id="interact-label">LOOK</small></button>
        <div class="minor-controls"><button id="night" aria-label="Toggle night vision" aria-pressed="false">◉<small>VISION</small></button></div>
      </div>
      <div id="stick" role="application" aria-label="Movement joystick. Drag to walk."><div class="stick-cross"></div><div id="thumb"></div></div>
    </div><div id="toast" role="status"></div>
  </section>
  <footer><nav aria-label="Game tools"><button id="map">▧ <span>Map</span></button><button id="journal">▤ <span>Journal</span></button><button id="inventory">▣ <span>Pack</span></button><button id="encyclopedia">▥ <span>Notes</span></button></nav><span class="save-status" id="save-status" aria-label="Local save">●</span></footer>
</main><div id="modal-root"></div>`;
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
let language: Language =
  setting("lost-dc.language", "en") === "ja" ? "ja" : "en";
const t = (value: string) => translate(value, language);
const localized = (en: string, ja: string) => (language === "ja" ? ja : en);
let lastToast = "";
let state: State = load() || fresh();
const resumed =
  state.elapsed > 0 || state.stage > 0 || state.history.length > 0;
const loadedDistrict = districtAt(state.x,state.z);
const loadedExpansion = expansionAt(state.x,state.z);
let chase = loadedExpansion ? expansionPatrol(loadedExpansion) : loadedDistrict ? districtPatrol(loadedDistrict) : dawnPatrols(state.campaign.day),
  motion: Motion = { heading: Math.PI / 2, speed: 0, running: false },
  feet = 0,
  winded = false,
  toastTimer = 0,
  capturePending = false,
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
const audio = new Audio();
const gamepad = new GamepadInput();
let gamepadFrame: GamepadFrame | undefined;
let menuAxis = 0;
let menuRepeat = 0;
let equipped: GadgetKind | undefined;
const placedGadgets: PlacedGadget[] = [];
let gadgetChase = chase;
audio.muted = setting("lost-dc.mute", "true") === "true";
audio.volume = Number(setting("lost-dc.volume", ".48"));
audio.setChannels(
  Number(setting("lost-dc.bgm", ".8")),
  Number(setting("lost-dc.sfx", ".8")),
);

const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
if (state.campaign.finished)
  chase.enemies.forEach((e) => {
    e.active = false;
  });
const view = new View($("#scene") as HTMLCanvasElement);
const modalRoot = $("#modal-root");
const party = new Party();
const activeMembers = () => areaAt(state.x, state.z) === "memory" ? [] : state.party;
const companionText = (id: CompanionId) => companions[id].name[language === "ja" ? 1 : 0];
const journeyRemarks = new Set<string>();
let eventTimer = 0;
let lastRemarkAt = 0;
function showParty() {
  const roster = $("#party-members");
  const members = activeMembers();
  const names = members.map(companionText).join(" · ");
  if (roster.textContent !== names) roster.textContent = names;
  roster.hidden = members.length === 0;
  $("#world").dataset.partySize = String(members.length);
}
function rpgEvent(text: string, kind: "item" | "party" | "relief" | "talk") {
  const box = $("#rpg-event");
  box.textContent = text;
  box.dataset.kind = kind;
  if (kind !== "talk") view.reaction(kind === "item" ? "item" : "pleased");
  box.classList.remove("show");
  requestAnimationFrame(() => box.classList.add("show"));
  clearTimeout(eventTimer);
  eventTimer = window.setTimeout(() => box.classList.remove("show"), 3100);
}
function resetParty(heading = motion.heading) {
  party.reset(state, activeMembers(), heading, chase.obstacles);
  lastRemarkAt = 0;
  showParty();
}
function syncParty() {
  const next = storyParty(state);
  if (next.length === state.party.length && next.every((id, index) => id === state.party[index])) return;
  const joined = next.filter((id) => !state.party.includes(id)).map(companionText);
  const left = state.party.filter((id) => !next.includes(id)).map(companionText);
  state.party = next;
  party.setMembers(activeMembers());
  showParty();
  if (joined.length) {
    rpgEvent(localized(`Joined · ${joined.join(", ")}`, `合流 · ${joined.join("、")}`), "party");
    audio.effect("item");
  } else if (left.length) {
    rpgEvent(localized(`Went ahead · ${left.join(", ")}`, `先に移動 · ${left.join("、")}`), "party");
  }
}
function notify(text: string) {
  lastToast = text;
  $("#toast").textContent = t(text);
  $("#toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(
    () => $("#toast").classList.remove("show"),
    3100,
  );
}
function persist() {
  syncParty();
  const ok = save(state);
  $("#save-status").textContent = ok ? "✓" : "!";
  return ok;
}
function close() {
  clearInterval(textTimer);
  modalRoot.innerHTML = "";
  modal = false;
  campaignMusic = false;
  experimentMusic = undefined;
  resetInput();
  last = performance.now();
}
function panel(title: string, kicker: string, body: string) {
  modal = true;
  resetInput();
  modalRoot.innerHTML = `<div class="scrim"><section class="panel" role="dialog" aria-modal="true" aria-label="${title}"><button class="close" aria-label="Close menu">×</button><span class="overline">${kicker}</span><h2>${title}</h2>${body}</section></div>`;
  translateInterface(modalRoot, language);
  $(".close").onclick = close;
  $(".close").focus();
}
let campaignMusic = false;
let onTitle = false;
let finishedIntro = resumed;
let hasSave = resumed;
let newGameDifficulty = setting("lost-dc.new-game-difficulty", "survival") === "survival"
  ? "survival" as const : "story" as const;
let titleTrack: Track = "title";
let filmPlayer: Opening | undefined;
let experimentMusic: Track | undefined;

function showTitle() {
  filmPlayer?.dispose();
  filmPlayer = undefined;
  onTitle = true;
  titleTrack = "title";
  modal = true;
  resetInput();
  const label = localized;
  const first = !hasSave && !finishedIntro;
  modalRoot.innerHTML = `<div class="opening-scrim"><section class="title-card" role="dialog" aria-modal="true" aria-label="${label("Title menu", "タイトルメニュー")}">
    <img class="title-backdrop" src="${introPoster()}" alt="">
    <div class="title-brand"><h1>LOST_DC</h1><p>Seven Days in Kyushu</p></div>
    <div class="title-menu">
      ${first
        ? `<button id="play-with-sound" class="primary">${label("Play opening with sound", "音声ありで再生")}</button>
           <button id="play-muted">${label("Play opening silently", "音声なしで再生")}</button>
           <button id="skip-opening">${label("Skip opening", "オープニングをスキップ")}</button>`
        : `${hasSave ? `<button id="continue-game" class="primary">${label("Continue", "続きから")}</button>` : ""}
           <button id="new-game" ${hasSave ? "" : 'class="primary"'}>${label("New Game", "はじめから")}</button>
           <button id="replay-opening">${label("Replay Opening", "オープニングを再生")}</button>`}
      <button id="title-settings">${label("Settings", "設定")}</button>
      <div class="title-utilities"><button id="title-credits">${label("Credits", "クレジット")}</button>
        <button class="language" id="opening-language" aria-label="Language">EN / JP</button></div>
    </div></section></div>`;
  updateLanguageButtons();
  const button = (id: string, action: () => void) => {
    const control = modalRoot.querySelector<HTMLButtonElement>(id);
    if (control) control.onclick = action;
  };
  $("#opening-language").onclick = () => {
    switchLanguage();
    showTitle();
    $("#opening-language").focus();
  };
  button("#play-with-sound", () => {
    if (audio.muted) audio.toggle();
    saveAudio();
    playOpening();
  });
  button("#play-muted", () => {
    if (!audio.muted) audio.toggle();
    saveAudio();
    playOpening();
  });
  button("#skip-opening", () => {
    finishedIntro = true;
    showTitle();
  });
  button("#replay-opening", playOpening);
  button("#continue-game", () => {
    onTitle = false;
    close();
    if (failure(state)) showFailure();
    else notify("Welcome back. Your shift is right where you left it.");
  });
  button("#new-game", () => {
    if (!hasSave) beginNewGame();
    else {
      panel(
        label("A fresh shift?", "新しい当直を始めますか？"),
        "LOST_DC",
        `<p>${label("Starting over replaces the save on this device.", "はじめから遊ぶと、この端末のセーブを上書きします。")}</p>
        <button class="primary" id="confirm-new-game">${label("Start over", "はじめから遊ぶ")}</button>`,
      );
      $(".close").onclick = showTitle;
      $("#confirm-new-game").onclick = beginNewGame;
    }
  });
  button("#title-settings", titleSettings);
  button("#title-credits", () => {
    titleTrack = "credits";
    panel(
      label("Credits", "クレジット"), "LOST_DC",
      `<p>${label("Story, art and original score by the LOST_DC project.", "物語・アート・音楽制作　LOST_DCプロジェクト")}</p>
      <p>SoundFont · GeneralUser GS, S. Christian Collins</p>
      <button id="credits-done" class="primary">${label("Back to title", "タイトルへ")}</button>`,
    );
    $(".close").onclick = showTitle;
    $("#credits-done").onclick = showTitle;
  });
  modalRoot.querySelector<HTMLButtonElement>(".primary")?.focus();
}
function playOpening() {
  onTitle = false;
  audio.pauseNow();
  modal = true;
  resetInput();
  filmPlayer = new Opening(modalRoot, {
    language: () => language,
    switchLanguage,
    updateLanguageButtons,
    audio,
    saveAudio,
    finish: () => {
      if (filmPlayer?.video.ended) audio.cueMenuAt(11.28);
      finishedIntro = true;
      showTitle();
    },
  });
  filmPlayer.start();
}
function beginNewGame() {
  state = fresh(newGameDifficulty);
  equipped = undefined;
  placedGadgets.length = 0;
  chase = createChase();
  journeyRemarks.clear();
  resetParty();
  path = [];
  hasSave = true;
  onTitle = false;
  state.history.push(...opening.map((beat) => `Opening: ${beat.text}`));
  close();
  persist();
  notify("Find Mara. Drag the stick or tap the floor.");
}
function titleSettings() {
  const label = localized;
  panel(
    label("Settings", "設定"), "LOST_DC",
    `<div class="menu-stack">
    <button id="opening-sound">${t(`Sound ${audio.muted ? "off" : "on"}`)}</button>
    <label>${label("Master volume", "全体音量")}<input id="volume" type="range" min="0" max="100" value="${audio.volume * 100}"></label>
    <label>${label("Music", "音楽")}<input id="bgm" type="range" min="0" max="100" value="${audio.bgm * 100}"></label>
    <label>${label("Effects", "効果音")}<input id="sfx" type="range" min="0" max="100" value="${audio.sfx * 100}"></label>
    <label>${label("Difficulty for new games", "新規プレイの難易度")}<select id="opening-mode"><option value="story">Story</option><option value="survival">Survival</option></select></label>
    <button id="title-settings-done" class="primary">${label("Back to title", "タイトルへ")}</button>
    </div>`,
  );
  bindAudioSettings("#opening-sound");
  const select = $("#opening-mode") as HTMLSelectElement;
  select.value = newGameDifficulty;
  select.onchange = () => {
    newGameDifficulty = select.value === "survival" ? "survival" : "story";
    setSetting("lost-dc.new-game-difficulty", newGameDifficulty);
  };
  $(".close").onclick = showTitle;
  $("#title-settings-done").onclick = showTitle;
}
function talk(c: Conversation) {
  modal = true;
  clearInterval(textTimer);
  resetInput();
  const a = actors.find((a) => a.id === c.speaker);
  const pic = a ? portrait(a, chase.contact ? "startled" :
    state.inventory.includes("Paper crane") && a.id === "mara" || state.recovered && a.id === "eli" ? "pleased" :
    state.hp < 32 ? "tired" : "neutral") : "";
  audio.effect("dialogue");
  modalRoot.innerHTML = `<div class="dialogue-scrim"><section class="dialogue" role="dialog" aria-modal="true" aria-label="${a?.name || "The blackout"}"><div class="dialogue-top">${a ? `<img class="portrait" src="${pic}" alt="${localized(`Portrait of ${a.name}`, `${t(a.name)}の肖像`)}">` : '<span class="opening-mark">ϟ</span>'}<div><span class="overline">${c.eyebrow}</span><h2>${a?.name || "When the valley went quiet."}</h2><small>${a?.role || "DAY 1 — THE BLACKOUT"}</small></div><button class="skip" aria-label="Show full text">»</button></div><p class="dialogue-text"></p><div class="choices"></div><div class="dialogue-foot">${a ? `“${t(a.line)}”` : "An original story. A fictional facility."}<span>TIME IS PAUSED</span></div></section></div>`;
  const textEl = $(".dialogue-text");
  const spoken = t(c.text);
  let i = 0;
  function full() {
    clearInterval(textTimer);
    textEl.textContent = spoken;
  }
  textTimer = window.setInterval(() => {
    i += 2;
    textEl.textContent = spoken.slice(0, i);
    if (i >= spoken.length) clearInterval(textTimer);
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
      if (effect === "puzzle") {
        puzzle();
        return;
      }
      if (effect === "accept") {
        state.stage = 1;
        state.checkpointTime = Math.min(
          state.elapsed,
          SIM.generatorMinutes - 1,
        );
        notify("Objective updated · Find the tile in Data Hall A.");
      }
      if (["neighbors", "team", "ask"].includes(effect || "")) {
        decide(state, effect!);
        notify("Your choice will travel with the team.");
      }
      if (effect === "recover") {
        recover(state);
        audio.effect("recover");
        notify("HP restored. The charging dock is by the vending machine.");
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
  translateInterface(modalRoot, language);
  $(".choices button").focus({ preventScroll: true });
  updateHud();
}
function checkpoint() {
  persist();
  panel(
    "A little light.",
    "DAY 1 / CHAPTER CHECKPOINT",
    `<p class="lead">${localized(`At ${clock(state).time}, a voice answers from the valley.`, `${clock(state).time}、谷の向こうから返事が届いた。`)}</p><p>It isn’t a rescue. Not yet. But it is a person who knows you’re here. In the lounge, someone laughs for the first time since the lights went out.</p><blockquote>${state.choice === "neighbors" ? "Mara adds three names to the head count. Nobody objects." : state.choice === "team" ? "Mara folds the staff list carefully. Outside, Eli takes another cup of soup to the gate." : "Eli goes to the gate with a notebook and two cups of soup. First, he listens."}</blockquote><div class="checkpoint-stats"><span>LINK<br><b>RESTORED</b></span><span>TEAM<br><b>TOGETHER</b></span><span>YOU<br><b>STILL HERE</b></span></div><p class="muted">Your progress is saved. Stay in the lounge or start Day 2.</p><button class="primary" id="keep">Stay a little longer</button><button id="next-day" class="primary">${localized("Begin Day 2", "2日目を始める")}</button>`,
  );
  $("#keep").onclick = close;
  $("#next-day").onclick = nextDay;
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
  if (!state.relay) {
    close();
    notify("Pick up the relay tile in Data Hall A first.");
    return;
  }
  let values = [0, 0, 0];
  const target = [2, 1, 3],
    glyphs = ["—", "I", "II", "III"];
  panel(
    "Give the radio a voice.",
    "AUXILIARY LINK / SIGNAL MATCH",
    `<p>Match the three signals to the marks on Iman’s note. This is a fictional game interface.</p><div class="iman-note">“Two breaths. One step. Three tries. You’ve got this.” — Iman</div><div class="signal-grid">${target.map((t, i) => `<div><small>${localized("SIGNAL", "信号")} ${i + 1} · ${localized("TARGET", "目標")} ${glyphs[t]}</small><button class="signal" data-index="${i}" aria-label="${localized(`Cycle signal ${i + 1}`, `信号${i + 1}を切り替え`)}">○</button></div>`).join("")}</div><p id="signal-status" role="status">Tap a signal to cycle it.</p><button id="send" class="primary">Send the link →</button>`,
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
      if (!restore(state)) {
        close();
        showFailure();
        return;
      }
      state.inventory = state.inventory.filter((item) => item !== "Relay tile");
      audio.effect("link");
      audio.effect("radio");
      persist();
      close();
      notify("AUXILIARY LINK ONLINE · Return to Mara");
      talk(conversation("iman", 2));
    } else
      $("#signal-status").textContent = t(
        "Not quite in sync. Compare the signals with the targets.",
      );
  };
}
function near(point: Point, range: number) {
  return (
    Math.hypot(point.x - state.x, point.z - state.z) < range &&
    clearLine(state, point, chase.obstacles)
  );
}
const campaignUi = () => ({
  state,
  lang: language,
  root: modalRoot,
  persist,
  close,
  panel: (title: string, kicker: string, body: string) => {
    campaignMusic = true;
    panel(title, kicker, body);
  },
  cue: () => audio.effect("dialogue"),
});
function nextDay() {
  if (!advanceChapter(state)) return;
  const expanded=expansionAt(state.x,state.z);
  chase = expanded ? expansionPatrol(expanded) : dawnPatrols(state.campaign.day);
  advance(state, 0, false, false);
  close();
  persist();
  notify(words(chapters[state.campaign.day].title, language));
}
const taskPoint = (room: string) => {
  const [x, z] = rooms.find((candidate) => candidate.id === room)!.entry;
  return { x, z };
};
function openCare() {
  const local = localized;
  panel(
    local("Something warm.", "温かいものを。"),
    local("RECOVERY", "休息"),
    `<p>${local("Eli: Someone needs to test the soup. I’ve twice sacrificed myself for science.", "エリ「誰かスープの味見を。科学のために、もう二度も犠牲になったよ」")}</p>
    <button data-care="meal">${local("Have a meal", "食事を取る")}</button>
    <button data-care="rest">${local("Take a short rest", "ひと休みする")}</button>
    ${roomAt(state.x, state.z)?.id === "bath-common" && facility(state).recovery ? `<button data-care="bath">${local("Use the waste-heat bath", "廃熱のお湯を使う")}</button>` : ""}`,
  );
  modalRoot.querySelectorAll<HTMLButtonElement>("[data-care]").forEach(
    (b) =>
      (b.onclick = () => {
        provisions(state, b.dataset.care as "meal" | "rest" | "bath");
        advance(state, 5, false, false);
        audio.effect("recover");
        rpgEvent(
          b.dataset.care === "bath" ? localized("Warmth returns to your hands.", "手に温かさが戻った。") :
            b.dataset.care === "meal" ? localized("Eli insists this counts as dinner.", "エリはこれで夕食だと言い張っている。") :
            localized("For a moment, the rain is all you hear.", "ひととき、聞こえるのは雨だけだった。"),
          "relief",
        );
        persist();
        close();
      }),
  );
}
function campaignAction() {
  if (state.stage !== 4 || chase.pursuing || state.campaign.finished) return;
  const c = state.campaign;
  const task = campaignGoal(state);
  const room = roomAt(state.x, state.z)?.id;
  const loungeCopy =
    task?.room === "hall" &&
    c.day === 3 &&
    c.flags.includes("passenger-list") &&
    near(taskPoint("lounge"), 1.7);
  if (task && (loungeCopy || near(taskPoint(task.room), 1.7)))
    return {
      label: localized("CONTINUE STORY", "物語を進める"),
      run: () => {
        const kind =
          c.day === 5 && task.room === "bench"
            ? "handheld"
            : c.day === 7 && task.room === "isolation"
              ? "array"
              : null;
        if (
          !kind ||
          c.flags.includes(kind === "array" ? "array-seen" : "console-seen")
        ) {
          presentTask(campaignUi(), task, loungeCopy);
          return;
        }
        const ui = campaignUi();
        experimentMusic = kind === "array" ? "array" : "word";
        experiment(
          kind,
          language,
          ui.panel,
          modalRoot,
          (index) => audio.signal(index, kind === "array"),
          () => {
            mark(c, kind === "array" ? "array-seen" : "console-seen");
            persist();
            experimentMusic = undefined;
            presentTask(ui, task);
          },
        );
      },
    };
  if (!c.finished && c.ending && near(taskPoint(endings[c.ending].room), 1.7))
    return {
      label: localized("EPILOGUE", "終幕"),
      run: () => {
        if (!finishEnding(state)) return;
        chase = createChase();
        chase.enemies.forEach((e) => {
          e.active = false;
        });
        persist();
        if (c.ending) presentEnding(campaignUi(), c.ending);
      },
    };
  if (
    ["lounge", "bath-common", "workshop"].includes(room ?? "") &&
    (c.day > 1 ? !!task || c.day === 7 : false)
  )
    return { label: localized("RECOVER", "休息する"), run: openCare };
  if (room === "stores" && c.day >= 2 && !c.flags.includes("supplies"))
    return {
      label: localized("SHARE SUPPLIES", "備蓄を分ける"),
      run: () => {
        panel(
          localized("The tea tin", "紅茶の缶"),
          t("Spare Parts Store"),
          `<p>${localized("Arai labeled this shelf for anyone stuck on the road. There’s space for another care package.", "アライが道路で立ち往生した人向けに棚を用意した。もう一箱置けそうだ。")}</p><button id="store-share">${localized("Put together a care package", "支援物資を一箱まとめる")}</button>`,
        );
        $("#store-share").onclick = () => {
          mark(c, "supplies");
          mark(c, "clinic");
          c.food = Math.max(0, c.food - 10);
          persist();
          close();
        };
      },
    };
  if (!task && c.day < 7 && (c.day > 1 || room === "lounge"))
    return { label: localized("NEXT DAY", "翌日へ"), run: nextDay };
}
function canUseLanding(label: string) {
  return label === "ENTER RECORD"
    ? state.campaign.flags.includes("memory")
    : label === "STAIRS · B1"
      ? state.campaign.day >= 5
      : true;
}
function roomDiscoveries() {
  const room = roomAt(state.x, state.z)?.id;
  return discoveries.filter((entry) =>
    entry.room === room && !state.campaign.flags.includes(`found-${entry.id}`));
}
function inspectDiscovery(entry: (typeof discoveries)[number]) {
  const title = words(entry.label, language);
  const item = items[entry.item];
  panel(title, localized("A small discovery", "小さな発見"), `
    <p>${words(entry.scene, language)}</p>
    <div class="found-item"><img alt="" src="${itemIcon(entry.item)}">
      <div><strong>${words(item.name, language)}</strong><small>${words(item.detail, language)}</small></div>
    </div>
    <button id="take-discovery" class="primary">${localized("Take it", "持っていく")}</button>`);
  $("#take-discovery").onclick = () => {
    const flag = `found-${entry.id}`;
    if (!state.campaign.flags.includes(flag)) {
      mark(state.campaign, flag);
      state.inventory.push(entry.item);
      state.history.push(`${entry.label[0]}: ${entry.scene[0]}`);
      audio.effect(entry.id === "vending" ? "vending" : "item");
      rpgEvent(localized(`Found · ${item.name[0]}`, `入手 · ${item.name[1]}`), "item");
      persist();
    }
    close();
  };
}
function companionTalk(id: CompanionId) {
  const art = actors.find((a) => a.id === id) ??
    enemyArt[id === "jun" ? "punk" : id === "arai" ? "shopper" : "dog"];
  const remark = companions[id].remark;
  panel(companionText(id), localized("Walking together", "道すがら"), `
    <div class="campaign-scene"><img class="portrait" alt="" src="${portrait(art, "pleased")}">
    <p>${words(remark, language)}</p></div>
    <button id="companion-continue" class="primary">${localized("Keep walking", "歩き続ける")}</button>`);
  audio.effect("dialogue");
  $("#companion-continue").onclick = () => {
    const note = companionText(id) + ": " + words(remark, language);
    if (!state.history.includes(note)) state.history.push(note);
    rpgEvent(companionText(id), "relief");
    close();
    persist();
  };
}
function talkWithVisitor(id: "grandpa" | "thief") {
  const dialogue = visitorDialogue[id];
  panel(words(dialogue.name, language), localized("A moment to talk", "少し立ち話"), `
    <div class="campaign-scene"><img class="portrait" alt="" src="${portrait(enemyArt[id], "pleased")}">
      <p>${words(dialogue.text, language)}</p></div>`);
  audio.effect("dialogue");
}
const exitFrom = (district?: District) => exits(district?.id ?? "campus");
function crossDistrict(exit: ReturnType<typeof exits>[number]) {
  if (chase.contact || routeStatus(exit.link,state.campaign.day,state.campaign.flags)!=="open" ||
      !near(exit.point,1.28)) return;
  if (exit.destination !== "campus" && !visitAllowed(state,byDistrict[exit.destination])) return;
  Object.assign(state, exit.arrival);
  const district = districtAt(state.x,state.z);
  chase = district ? districtPatrol(district) : dawnPatrols(state.campaign.day,1.8);
  resetInput();
  path = [];
  motion.speed = 0;
  motion.heading = district ? Math.atan2(district.origin+18-state.x,17-state.z) : 0;
  resetParty();
  audio.effect("door");
  notify(words(exit.name,language));
  persist();
}
function regionalResident(d: District) {
  const phase = regionalPhase(state,d);
  const step = rescueStep(state);
  const rescueStop = (step===0 || step===3) && d.id==="market" || step===1 && d.id==="station" || step===2 && d.id==="inn";
  audio.effect("dialogue");
  if (rescueStop && phase !== "report") {
    panel(words(d.resident[0],language),words(rescueDialogue.title, language),
      `<p>${words(rescueDialogue.lines[step],language)}</p>${step===0
        ? rescueDialogue.choices.map(choice => `<button id="rescue-${choice.id}">${words(choice.text, language)}</button>`).join("")
        : `<button id="rescue-next" class="primary">${words(rescueDialogue.next, language)}</button>`}`);
    if (step===0) {
      for (const choice of rescueDialogue.choices) $("#rescue-"+choice.id).onclick=()=>{
        if (acceptRescue(state,choice.id)) {
          state.inventory.push(choice.reward);
          persist();
        }
        close();
      };
    } else $("#rescue-next").onclick=()=>{
      if (completeRescueStop(state,d.id)) {
        if (step===3) {
          state.inventory.push("Plum jelly");
          state.history.push(words(rescueDialogue.complete, language));
        }
        persist();
      }
      close();
    };
    return;
  }
  const line = phase==="report"||phase==="done" ? d.report : d.resident[1];
  panel(words(d.resident[0],language),words(d.name,language),
    `<p>${words(line,language)}</p><button id="regional-speak" class="primary">${phase==="offer" ? localized("I’ll take a look","見てくるよ") : localized("Keep going","先へ進む")}</button>`);
  $("#regional-speak").onclick=()=>{
    if (phase==="offer") mark(state.campaign,helpFlag(d));
    if (phase==="report") {
      mark(state.campaign,flagFor(d.id));
      state.inventory.push(d.reward);
      state.history.push(words(d.report,language));
      audio.effect("item");
      if(knownItem(d.reward)) rpgEvent(localized("Found · ","入手 · ")+words(items[d.reward].name,language),"item");
    }
    persist();
    close();
  };
}
function inspectRegional(d: District) {
  panel(words(d.objective[0],language),words(d.name,language), `<p>${words(d.objective[1],language)}</p>
    <button id="regional-find" class="primary">${localized("Remember this","覚えておく")}</button>`);
  $("#regional-find").onclick=()=>{
    mark(state.campaign,foundFlag(d));
    audio.effect("item");
    persist();
    close();
  };
}
function regionalAction(d?: District) {
  const gate = state.stage===4 && exitFrom(d).find(exit=>near(exit.point,1.28));
  if (gate && !chase.contact) {
    const status = routeStatus(gate.link,state.campaign.day,state.campaign.flags);
    if (status==="open") return { label: words(gate.link.name,language), run:()=>crossDistrict(gate) };
    if (status==="closed"||status==="unmarked")
      return {label:localized("CHECK ROAD","道を調べる"),run:()=>notify(status==="closed"
        ? localized("Flooded today. Take another route.","本日は増水で通行止め。別の道へ。")
        : localized("A local guide can mark this route.","地元の人に道を教えてもらえそうだ。"))};
  }
  if (!d) return;
  if (!chase.contact) {
    if (near(stationPoint(d,d.resident),1.75))
      return { label:localized("TALK","話す"),run:()=>regionalResident(d) };
    if (regionalPhase(state,d)==="search" && near(stationPoint(d,d.objective),1.6))
      return { label:localized("INSPECT","調べる"),run:()=>inspectRegional(d) };
    if (d.rest && near(restPoint(d),1.8))
      return { label:localized("REST","休む"),run:()=>{
        restInDistrict(state);
        audio.effect("recover");
        rpgEvent(localized("A quiet moment.","ひと休み。"),"relief");
        persist();
      }};
  }
  return { label:"LOOK",run:()=>notify(words(d.name,language)) };
}
function crossBuilding(interior: Interior, entering: boolean) {
  const follower = chase.enemies.find(enemy => enemy.active && enemy.mode === "pursuit" &&
    Math.hypot(enemy.x-state.x,enemy.z-state.z)<4 && enemy.spec.id !== "dog");
  Object.assign(state, entering ? interior.entrance : interior.exit);
  const district = districtAt(state.x, state.z);
  const next = district ? districtPatrol(district) : createChase(1.8);
  if (entering) next.enemies.forEach(enemy => { enemy.active = false; });
  const pursuer = follower && next.enemies.find(enemy => enemy.spec.id === follower.spec.id);
  if (pursuer) {
    const spot = [
      {x:state.x+2.3,z:state.z}, {x:state.x-2.3,z:state.z},
      {x:state.x,z:state.z+2.3}, {x:state.x,z:state.z-2.3},
    ].find(point => !blocked(point.x,point.z));
    if (spot) {
      Object.assign(pursuer, spot, {active:true, mode:"search", timer:0, repath:0,
        memory:{x:state.x,z:state.z}, scanBase:null, scanTime:0, path:[], reaction:.6});
      next.contact = true;
      next.shield = 1.4;
    }
  }
  chase = next;
  resetInput();
  path = [];
  motion.speed = 0;
  motion.heading = entering ? Math.PI : 0;
  resetParty();
  audio.effect("door");
  notify(entering ? words(interior.name, language) : words(byDistrict[interior.district].name, language));
  persist();
}
function presentAdventure(interior: Interior, scene: AdventureScene) {
  const w = (copy: readonly [string,string]) => words(copy,language);
  const speaker = scene.companion[0].split(":")[0].toLowerCase();
  const picture = state.party.some(id => id === speaker) ? `<p class="adventure-companion">${w(scene.companion)}</p>` : "";
  const face = `<img class="portrait" alt="" src="${portrait(interiorPortrait(interior))}">`;
  const choices = scene.choices.map((choice,index) =>
    `<button data-adventure-choice="${index}">${w(choice.text)}</button>`).join("");
  const symbols = scene.puzzle?.symbols ?? [];
  const cardValues = scene.puzzle?.solution.map(() => 0) ?? [];
  const cards = scene.puzzle ? `<div class="signal-grid">${cardValues.map((_,index)=>
    `<button data-card="${index}">${w(symbols[0])}</button>`).join("")}</div><p id="adventure-feedback" role="status"></p>` : "";
  panel(words(interior.resident,language),words(interior.name,language),
    `<div class="campaign-scene">${face}<p class="lead">${w(scene.scene)}</p></div>${picture}${cards}<div class="menu-stack">${choices}</div>`);
  modalRoot.querySelectorAll<HTMLButtonElement>("[data-card]").forEach(button=>{
    button.onclick=()=>{
      const index=Number(button.dataset.card);
      cardValues[index]=(cardValues[index]+1)%symbols.length;
      button.textContent=w(symbols[cardValues[index]]);
    };
  });
  modalRoot.querySelectorAll<HTMLButtonElement>("[data-adventure-choice]").forEach(button=>{
    button.onclick=()=>{
      if (scene.puzzle && !scene.puzzle.solution.every((value,index)=>value===cardValues[index])) {
        $("#adventure-feedback").textContent=localized("The marks are out of order. Compare them with the note.","印の順番が違う。メモと比べよう。");
        return;
      }
      const index=Number(button.dataset.adventureChoice);
      const choice=scene.choices[index];
      if (!resolveAdventure(state,scene,index,cardValues)) return;
      audio.effect("item");
      persist();
      panel(words(interior.resident,language),words(interior.name,language),
        `<p class="lead">${w(choice.response)}</p><button id="adventure-return" class="primary">${localized("Keep exploring","探索に戻る")}</button>`);
      $("#adventure-return").onclick=close;
    };
  });
}
function indoorAction(interior: Interior) {
  const visitor=travelerAt(state);
  if (!chase.contact && visitor?.room === interior && near(visitor,1.7))
    return {label:localized("TALK", "話す"),run:()=>{
      panel(words(visitor.name,language),words(interior.name,language),
        `<div class="campaign-scene"><img class="portrait" alt="" src="${portrait(travelerArt)}"><p>${words(visitor.text,language)}</p></div>`);
      audio.effect("dialogue");
    }};
  if (near({x:interior.origin+10,z:14},1.5))
    return {label:localized("LEAVE", "外へ"),run:()=>crossBuilding(interior,false)};
  if (!chase.contact && near(interiorResident(interior,state.campaign.day),1.8))
    return {label:localized("TALK", "話す"),run:()=>{
      const adventure=adventureFor(state,interior.id);
      if (adventure) { presentAdventure(interior,adventure); return; }
      const line = interior.conversation[state.campaign.day >= 5 ? 1 : 0];
      panel(words(interior.resident,language),words(interior.name,language),
        `<div class="campaign-scene"><img class="portrait" alt="" src="${portrait(interiorPortrait(interior))}"><p>${words(line,language)}</p></div>`);
      audio.effect("dialogue");
    }};
  if (!chase.contact && interior.theme === "inn" && near({x:interior.origin+12,z:10},1.35))
    return {label:localized("REST", "休む"),run:()=>{
      restInDistrict(state);
      audio.effect("recover");
      rpgEvent(localized("A quiet moment by the bath.","湯のそばでひと休み。"),"relief");
      persist();
    }};
  if (!chase.contact && near({x:interior.origin+14,z:7},1.8))
    return {label:localized("INSPECT", "調べる"),run:()=>{
      panel(words(interior.discovery,language),words(interior.name,language),`<p>${words(interior.detail,language)}</p>`);
      audio.effect("dialogue");
      const record = words(interior.discovery,language)+": "+words(interior.detail,language);
      if(!state.history.includes(record)) {state.history.push(record);persist();}
    }};
  return {label:"LOOK",run:()=>notify(words(interior.name,language))};
}
const originalPassage = {x:27.5,z:11};
function visitExpansion(destination: CampusFloor | undefined, arrival: Point) {
  if (chase.contact) { notify(localized("Find cover before using the passage.", "追跡を振り切ってから通路へ。")); return; }
  Object.assign(state,arrival);
  chase = destination ? expansionPatrol(destination) : dawnPatrols(state.campaign.day,1.8);
  path=[];
  resetInput();
  motion.speed=0;
  motion.heading=0;
  resetParty();
  audio.effect("door");
  persist();
  notify(destination ? localized(destination.name,destination.nameJa) : localized("Central Corridor", "中央廊下"));
}
function expansionPortal(floor: CampusFloor, portal: CampusPortal) {
  const destination=expansionFloors.find(item=>item.id===portal.destination);
  if (state.campaign.day<portal.day || (destination && state.campaign.day<destination.day)) {
    notify(localized(`This route opens on day ${portal.day}.`, `この通路は${portal.day}日目に開きます。`));
    return;
  }
  visitExpansion(destination,portal.arrival);
}
function expansionAction(floor: CampusFloor) {
  const portal=floor.portals.find(item=>near(item.point,1.15));
  if (portal) return {label:localized("PASSAGE", "通路へ"),run:()=>expansionPortal(floor,portal)};
  if (!chase.contact && near(floor.resident.point,1.6)) return {label:localized("TALK", "話す"),run:()=>{
    const line=state.campaign.day>=5 ? floor.resident.later : floor.resident.dialogue;
    panel(words(floor.resident.name,language),localized(floor.name,floor.nameJa),`<p>${words(line,language)}</p>`);
    audio.effect("dialogue");
  }};
  if (!chase.contact && near(floor.discovery.point,1.45)) return {label:localized("INSPECT", "調べる"),run:()=>{
    panel(words(floor.discovery.name,language),localized(floor.name,floor.nameJa),`<p>${words(floor.discovery.text,language)}</p>
      <button id="campus-discovery" class="primary">${localized("Keep the note", "メモを残す")}</button>`);
    $("#campus-discovery").onclick=()=>{
      if (!state.found.includes(floor.discovery.id)) {
        state.found.push(floor.discovery.id);
        state.history.push(words(floor.discovery.text,language));
        audio.effect("item");
        rpgEvent(localized("A small discovery.", "小さな発見。"),"item");
        persist();
      }
      close();
    };
  }};
  if (!chase.contact && expansionRoomAt(state.x,state.z)?.safe)
    return {label:localized("RECOVER", "休息"),run:openCare};
  const room=expansionRoomAt(state.x,state.z);
  return {label:localized("LOOK", "調べる"),run:()=>notify(room ? localized(room.description,room.descriptionJa) : localized(floor.name,floor.nameJa))};
}
function expansionMap(selected?: CampusFloor) {
  if (chase.contact) { notify("Shake the pursuit before checking the map."); return; }
  const current=expansionAt(state.x,state.z);
  const floor=selected ?? current ?? expansionFloors[0];
  const available=(f:CampusFloor)=>state.stage>=1 && state.campaign.day>=f.day;
  const options=expansionFloors.map(item=>`<button data-expanded-floor="${item.id}" aria-pressed="${item===floor}" ${available(item)?"":"disabled"}>${localized(item.buildingName,item.buildingNameJa)} · ${item.level}</button>`).join("");
  const roomButtons=floor.rooms.map(room=>{
    const found=state.found.includes(room.id);
    return `<button data-expanded-room="${room.id}" class="map-room ${found?"":"unseen"}" ${current===floor?"":"disabled"}><small>${room.tag}</small>${found ? localized(room.name,room.nameJa) : localized("Undiscovered room", "未発見の部屋")}<span>${current===floor ? localized("WALK HERE", "歩く") : localized("OTHER FLOOR", "別の階")}</span></button>`;
  }).join("");
  const targetIndex=expansionFloors.indexOf(floor), currentIndex=current?expansionFloors.indexOf(current):-1;
  const direction=Math.sign(targetIndex-currentIndex);
  const next=current && direction ? current.portals.find(item=>item.destination===expansionFloors[currentIndex+direction]?.id) : undefined;
  panel(localized("Campus map", "キャンパス地図"),localized(floor.name,floor.nameJa),`<div class="floor-tabs">${options}</div>
    <p>${localized("Explore rooms and follow the marked passages between floors.", "部屋を探索し、案内された通路で階を移動できます。")}</p>
    <div class="map-grid">${roomButtons}</div>
    ${!current ? `<button id="campus-route">${localized("Walk to the campus passage", "キャンパス通路へ")}</button>` : ""}
    ${next ? `<button id="campus-next">${localized("Walk to the next passage", "次の通路へ")}</button>` : ""}
    ${current ? `<button id="campus-back">${localized("Passages from this floor", "この階の通路")}</button>` : ""}
    <p class="muted">${localized(floor.buildingName,floor.buildingNameJa)} · ${floor.level} · ${floor.rooms.length} ${localized("rooms", "室")}</p>`);
  modalRoot.querySelectorAll<HTMLButtonElement>("[data-expanded-floor]").forEach(button=>button.onclick=()=>{
    const destination=expansionFloors.find(item=>item.id===button.dataset.expandedFloor);
    if (destination) expansionMap(destination);
  });
  const walk=(point:Point)=>{
    const route=pathfind([state.x,state.z],[point.x,point.z],chase.obstacles);
    if (!route.length && Math.hypot(state.x-point.x,state.z-point.z)>.5) { notify("No clear route from here."); return; }
    path=route; close();
  };
  modalRoot.querySelectorAll<HTMLButtonElement>("[data-expanded-room]").forEach(button=>button.onclick=()=>{
    const room=floor.rooms.find(item=>item.id===button.dataset.expandedRoom);
    if(room) walk({x:room.entry[0],z:room.entry[1]});
  });
  const entry=modalRoot.querySelector<HTMLButtonElement>("#campus-route");
  if (entry) entry.onclick=()=>walk(originalPassage);
  const nextButton=modalRoot.querySelector<HTMLButtonElement>("#campus-next");
  if (nextButton && next) nextButton.onclick=()=>walk(next.point);
  const back=modalRoot.querySelector<HTMLButtonElement>("#campus-back");
  if (back && current) back.onclick=()=>{
    panel(localized("Passages", "通路"),current.name,current.portals.map((item,index)=>
      `<button data-campus-portal="${index}" ${state.campaign.day<item.day?"disabled":""}>${item.name}</button>`).join(""));
    modalRoot.querySelectorAll<HTMLButtonElement>("[data-campus-portal]").forEach(button=>button.onclick=()=>walk(current.portals[Number(button.dataset.campusPortal)].point));
  };
}
function gadgetArea() {
  return elevation(state.x, state.z) === 0 && !districtAt(state.x, state.z) &&
    !interiorAt(state.x, state.z) && !expansionAt(state.x, state.z);
}
function availableDrawers() {
  if (!gadgetArea() || state.stage < 1 || chase.contact || state.campaign.finished) return [];
  const room = roomAt(state.x, state.z)?.id;
  return gadgetStashes.filter(stash => stash.room === room && !gadgetStashFound(state, stash.id) &&
    near(stash, 1.1) && clearLine(state, stash, chase.obstacles));
}
function lootDrawer(id: string) {
  if (!availableDrawers().some(stash => stash.id === id)) return;
  const kind = searchGadgetStash(state, id);
  if (!kind) return;
  if (!equipped) equipped = kind;
  audio.effect("item");
  rpgEvent(localized(`Found · ${gadgetItems[kind].label.en}`, `入手 · ${gadgetItems[kind].label.ja}`), "item");
  persist();
  updateGadgetHud();
}
function updateGadgetHud() {
  const button = $("#place-gadget") as HTMLButtonElement;
  if (equipped && !state.inventory.includes(gadgetItems[equipped].name)) equipped = undefined;
  const ready = !!equipped && !onTitle && !modal && gadgetArea() && !state.campaign.finished;
  button.hidden = !ready;
  if (!equipped || !ready) return;
  const name = gadgetItems[equipped].label[language];
  const key = equipped + "_" + language;
  if (button.dataset.label === key) return;
  button.dataset.label = key;
  button.setAttribute("aria-label", localized(`Place ${name}`, `${name}を置く`));
  button.title = localized(`Place ${name} (G)`, `${name}を置く（G）`);
  button.firstElementChild!.innerHTML = gadgetIcon(equipped);
  button.lastElementChild!.textContent = localized("PLACE", "置く");
}
function placeEquipped() {
  if (modal || capturePending || onTitle || state.campaign.finished || !equipped || !gadgetArea()) return;
  const item = gadgetItems[equipped];
  const slot = state.inventory.indexOf(item.name);
  if (slot < 0) { equipped = undefined; updateGadgetHud(); return; }
  if (blocked(state.x, state.z, .06, chase.obstacles) || !deployGadget(placedGadgets, equipped, state)) {
    notify(localized("Can’t place it here. Try clear ground away from a refuge or another gadget.", "ここには置けない。安全地帯やほかの道具から少し離れて置こう。"));
    return;
  }
  state.inventory.splice(slot, 1);
  audio.effect("door", .82);
  rpgEvent(equipped === "flash"
    ? localized("Beacon armed · 5 sec", "ビーコン設置 · 5秒後に起動")
    : localized(`Placed · ${item.label.en}`, `設置 · ${item.label.ja}`), "item");
  persist();
  updateGadgetHud();
}
$("#place-gadget").onclick = placeEquipped;
const gadgetMarkers = new Map<string, HTMLElement>();
function paintGadgetMarkers() {
  const holder = $("#gadget-markers");
  const { left, top } = $("#world").getBoundingClientRect();
  const markers: { key: string; point: Point; html: string; style: string }[] = [];
  if (gadgetArea() && !onTitle && !modal) {
    const room = roomAt(state.x, state.z)?.id;
    for (const stash of gadgetStashes) {
      if (state.stage < 1 || stash.room !== room || gadgetStashFound(state, stash.id) ||
          !near(stash, 3.5) || !clearLine(state, stash, chase.obstacles)) continue;
      markers.push({ key: "stash:" + stash.id, point: stash, html: "▤", style: "drawer" });
    }
    for (const gadget of placedGadgets) {
      if (!near(gadget, 15) || !clearLine(state, gadget, chase.obstacles)) continue;
      const countdown = gadget.kind === "flash" ? `<small>${Math.max(1, Math.ceil(GADGETS.flashDelay - gadget.age))}</small>` : "";
      markers.push({ key: "placed:" + gadget.id, point: gadget, html: gadgetIcon(gadget.kind) + countdown, style: "placed" });
    }
  }
  const wanted = new Set(markers.map(m => m.key));
  for (const [key, node] of gadgetMarkers) if (!wanted.has(key)) { node.remove(); gadgetMarkers.delete(key); }
  for (const m of markers) {
    let node = gadgetMarkers.get(m.key);
    if (!node) {
      node = document.createElement("span");
      node.className = "gadget-marker " + m.style;
      holder.append(node);
      gadgetMarkers.set(m.key, node);
    }
    if (node.dataset.art !== m.html) { node.innerHTML = m.html; node.dataset.art = m.html; }
    const [x, y] = view.screen(m.point, m.style === "drawer" ? .55 : .26);
    node.style.left = x - left + "px";
    node.style.top = y - top + "px";
  }
}
function showSignalTrainer() {
  const symbols = [
    localized("Circle","丸"), localized("Triangle","三角"), localized("Square","四角"),
  ];
  const expected = [2,0,1];
  let matched = 0;
  panel(localized("Patch-panel trainer","パッチ盤の訓練台"),localized("Meet-Me Room","通信接続室"),
    `<p>${localized("The shift card reads: square → circle → triangle. Tap the matching sockets.",
      "引き継ぎカードには「四角 → 丸 → 三角」。同じ順にソケットを押してください。")}</p>
    <p id="patch-progress" role="status">○ ○ ○</p>
    <div class="menu-stack">${symbols.map((symbol,index)=>`<button data-patch="${index}">${symbol}</button>`).join("")}</div>`);
  modalRoot.querySelectorAll<HTMLButtonElement>("[data-patch]").forEach(button=>{
    button.onclick = () => {
      if (Number(button.dataset.patch) !== expected[matched]) {
        matched = 0;
        $("#patch-progress").textContent = localized("Try again · ○ ○ ○","やり直し · ○ ○ ○");
        return;
      }
      matched++;
      $("#patch-progress").textContent = "● ".repeat(matched) + "○ ".repeat(3-matched);
      audio.signal(matched,false);
      if (matched !== expected.length) return;
      state.campaign.flags.push("patch-trainer");
      state.inventory.push(gadgetItems.radio.name);
      persist();
      close();
      audio.openingCue("rack-powered");
      notify(localized("The trainer drawer opened. Pocket radio acquired.", "訓練台の引き出しが開き、携帯ラジオを入手。"));
    };
  });
}

function canReturnMaraFavor() {
  return state.stage === 1 && state.campaign.flags.includes(maraSignalFlag) &&
    !state.campaign.flags.includes(maraCrossoverFlag) && !chase.maraSignal && !chase.maraCrossover;
}
function openMaraCrossover() {
  panel(localized("Staff crossover", "職員用連絡口"),localized("Network Operations","運用室"),
    `<p>${localized("Mara is waiting on the Reception side with a spare cell. Light the guide before releasing the practice latch.",
      "受付側でマーラが予備セルを持って待っています。案内灯をつけてから訓練用ラッチを開けます。")}</p>
    <p id="crossover-status" role="status"></p>
    <div class="menu-stack">
      <button id="crossover-lamp" aria-pressed="false">${localized("Light the guide","案内灯をつける")}</button>
      <button id="crossover-release">${localized("Release latch","ラッチを開ける")}</button>
    </div>`);
  let lit = false;
  $("#crossover-lamp").onclick = () => {
    lit = true;
    $("#crossover-lamp").setAttribute("aria-pressed","true");
    $("#crossover-status").textContent = localized("Guide lit. Mara can see the crossing.", "案内灯が点灯。マーラが通路を確認できました。");
    audio.signal(1,false);
  };
  $("#crossover-release").onclick = () => {
    if (!lit) {
      $("#crossover-status").textContent = localized("Light the guide first.", "先に案内灯をつけてください。");
      return;
    }
    chase.maraCrossover = beginMaraCrossover();
    close();
    audio.effect("door");
    notify(localized("The crossing is ready. Watch the doorway.", "連絡口の準備ができました。入口に注目。"));
  };
}

function action() {
  const expansion=expansionAt(state.x,state.z);
  if (expansion) return expansionAction(expansion);
  if (state.stage>=1 && near(originalPassage,1.0))
    return {label:localized("CAMPUS", "構内へ"),run:()=>visitExpansion(expansionFloors[0],{x:expansionFloors[0].x+24,z:18})};
  const interior = interiorAt(state.x,state.z);
  if (interior) return indoorAction(interior);
  const district = districtAt(state.x,state.z);
  const building = district && interiors.find(room => room.district===district.id && near(outsideDoor(room),1.3));
  if (building) {
    const hours=shopHours(building,state.campaign.day,Math.floor(SIM.startMinute+state.elapsed)%1440);
    if (hours && !hours.available && !state.campaign.finished)
      return {label:localized("CLOSED", "営業時間外"),run:()=>{
        if (chase.contact) { notify(localized("The shop is closed. Keep moving!", "閉店中だ。先へ進もう！")); return; }
        const opening = `${Math.floor(hours.open/60)}:00`;
        const closing = `${Math.floor(hours.close/60)}:00`;
        panel(words(building.name,language),localized("Opening hours", "営業時間"),
          `<p>${localized(`The door is closed. Open ${opening}–${closing}. Waiting passes in-game time.`,`閉店中です。営業時間は${opening}〜${closing}。待つとゲーム内の時間が進みます。`)}</p>
          <button id="wait-opening" class="primary">${localized("Wait until opening", "開店まで待つ")}</button>`);
        $("#wait-opening").onclick=()=>{
          spendTime(state,hours.wait);
          persist();
          close();
          notify(localized("The shop is open.","店が開きました。"));
        };
      }};
    return {label:localized("ENTER", "入る"),run:()=>crossBuilding(building,true)};
  }
  const localAction = regionalAction(districtAt(state.x,state.z));
  if (localAction) return localAction;
  const door = doors.find(
    (d) =>
      Math.hypot(doorCenter(d).x - state.x, doorCenter(d).z - state.z) < 1.55,
  );
  const staff = actors.find((a) => !state.party.includes(a.id as CompanionId) && near(a, 2.45));
  const stair = stairs.find((s) => canUseLanding(s.label) && near(s, 1.1));
  if (stair)
    return {
      label: stair.label,
      run: () => {
        state.x = stair.to.x;
        state.z = stair.to.z;
        path = [];
        motion.speed = 0;
        motion.heading = stair.heading;
        resetParty(stair.heading);
        audio.effect("door");
        persist();
        notify(floorNames[stair.area]);
      },
    };
  if (door && chase.contact)
    return {
      label: chase.doors[door.id] ? "OPEN DOOR" : "SHUT DOOR",
      run: () => useDoor(door.id),
    };
  if (state.stage >= 1 && !chase.contact && !state.campaign.flags.includes("patch-trainer") &&
      roomAt(state.x,state.z)?.id === "mmr" && near(patchTrainerPoint,1.42))
    return {label:localized("PATCH TRAINER","パッチ盤の訓練"),run:showSignalTrainer};
  if (canReturnMaraFavor() && near(crossoverPanel,1.15))
    return {label:localized("HELP MARA CROSS","マーラを通す"),run:openMaraCrossover};
  if (state.stage === 1 && !chase.contact && !chase.maraSignalUsed && !chase.doors["door-5-9"] &&
      near(signalSwitch,.9)) return {label:localized("SIGNAL MARA","マーラに合図"),run:()=>{
    chase.maraSignalUsed = true;
    chase.maraSignal = beginMaraSignal();
    audio.effect("handheld",.9,.32);
    notify(localized("Mara will draw their attention to this doorway. Take the far side of the corridor.",
      "マーラがこの入口へ注意を引きます。通路の反対側へ。"));
  }};
  if (chase.spareRacks?.some(rack=>near(rack,1.22)) && !state.campaign.flags.includes(rackRewardFlag)) {
    if (rackPowerRestored(state.campaign.flags)) return {label:localized("OPEN LIT CABINET","点灯した棚を開ける"),run:()=>{
      state.campaign.flags.push(rackRewardFlag);
      state.inventory.push(gadgetItems.flash.name);
      state.battery = 100;
      audio.effect("link");
      notify(localized("Service cabinet open. Flashlight charged and flash beacon acquired.",
        "保守棚が開きました。ライトを充電し、フラッシュビーコンを入手。"));
      persist();
    }};
    return {label:localized("RESET BOTH RACKS","ラック2台を戻す"),run:()=>{
      if (rackBays.some(bay=>near(bay.home,1.05))) {
        notify(localized("Stand clear of both starting bays.", "ラック2台の初期位置から離れてください。"));
        return;
      }
      panel(localized("Reset both racks?", "ラック2台を戻しますか？"),localized("Data Hall A","データホールA"),
        `<p>${localized("Both racks will return to their starting marks.","両方のラックを初期位置へ戻します。")}</p>
        <button id="confirm-rack-reset">${localized("Reset racks","ラックを戻す")}</button>`);
      $("#confirm-rack-reset").onclick = () => {
        chase.spareRacks = resetSpareRacks();
        close();
        notify(localized("Both racks reset. Match A1 and A2 to the marked sockets.",
          "ラックを戻しました。A1・A2をそれぞれ同じ番号の接続位置へ。"));
      };
    }};
  }
  if (state.stage === 1 && !state.relay && near(SIM.relay, 1.65))
    return {
      label: "TAKE TILE",
      run: () => {
        state.relay = true;
        state.inventory.push("Relay tile");
        audio.effect("item");
        notify(localized(
          "Relay tile found. Wait behind the cabinet if followed, then use the map to reach Iman in Auxiliary Power.",
          "中継タイルを入手。追われていたら盤の陰でやり過ごし、地図から補助電源室のイマンへ。"
        ));
        persist();
      },
    };
  if (near(SIM.charger, 1.45) && !chase.contact && !state.campaign.finished)
    return {
      label: "RECHARGE",
      run: () => {
        if (state.battery === 100) {
          notify("The monocular is fully charged.");
          return;
        }
        if (!facility(state).essentials) {
          if (state.campaign.flags.includes("dock-spare-used")) {
            notify(
              localized(
                "The dock is offline and its spare cell is gone.",
                "充電台は停電中。予備電池も使い切った。",
              ),
            );
            return;
          }
          mark(state.campaign, "dock-spare-used");
        }
        recharge(state);
        audio.effect("vending");
        persist();
        notify("Battery charged. 12 in-game minutes passed.");
      },
    };
  const activity = campaignAction();
  if (activity) return activity;
  if (staff && !chase.contact)
    return {
      label: localized(
        `TALK · ${staff.name.split(" ")[0].toUpperCase()}`,
        `${t(staff.name.split(" ")[0])}と話す`,
      ),
      run: () => talk(conversation(staff.id, state.stage, state.relay)),
    };
  if (!chase.contact) {
    const friendly = chase.enemies.find((e) => {
      const id = enemyCompanion[e.spec.id];
      return isFriendly(state, e.spec.id) && (!id || !activeMembers().includes(id)) && near(e, 1.55);
    });
    if (friendly) {
      const id = friendly.spec.id;
      const companion = enemyCompanion[id];
      if (companion) return {
        label: localized(`TALK · ${companionText(companion).toUpperCase()}`, `${companionText(companion)}と話す`),
        run: () => companionTalk(companion),
      };
      if (id === "grandpa" || id === "thief") return {
        label: id === "grandpa" ? localized("TALK · KOGA", "古賀と話す") : localized("TALK · COLLECTOR", "台車の男と話す"),
        run: () => talkWithVisitor(id),
      };
    }
    const drawer = availableDrawers()[0];
    if (drawer) return { label: localized("SEARCH DRAWER", "引き出しを調べる"), run: () => lootDrawer(drawer.id) };
    const discovery = roomDiscoveries().find(({point: [x,z]}) => near({x,z}, 1.5));
    if (discovery) return { label: localized("INSPECT", "調べる"), run: () => inspectDiscovery(discovery) };
  }
  if (door)
    return {
      label: chase.doors[door.id] ? "OPEN DOOR" : "SHUT DOOR",
      run: () => useDoor(door.id),
    };
  const dog = chase.enemies.find((e) => e.spec.id === "dog")!;
  if (!isFriendly(state, "dog") && state.inventory.some(isDogSnack) && near(dog, 5.79))
    return { label: "OFFER SNACK", run: offerSnack };
  return {
    label: "LOOK",
    run: () =>
      notify(
        roomAt(state.x, state.z)?.description ||
          "Wait for the beam to turn. Run when it sees you.",
      ),
  };
}
function useDoor(id: string) {
  if (!toggleDoor(chase, id, state)) {
    notify("Step clear of the doorway.");
    return;
  }
  path = [];
  audio.effect("door");
  notify(
    chase.doors[id] ? "Door shut. It opens again in a moment." : "Door open.",
  );
}
function offerSnack(preference?: string) {
  if (isFriendly(state, "dog")) {
    notify(localized("Mugi is already on your side.", "ムギはもう味方だ。"));
    return;
  }
  if (!distractDog(chase, state, preference)) {
    notify("Mugi has to be close enough to notice the cracker.");
    return;
  }
  audio.effect("item");
  persist();
  notify("Mugi has urgent cracker business.");
}
function interact() {
  if (!modal && !capturePending) action().run();
}
$("#interact").onclick = interact;
function toggleNight() {
  if (modal || capturePending) return;
  if (!state.night && state.battery <= 0) {
    notify("Battery empty. Use the Staff Lounge charging dock.");
    return;
  }
  state.night = !state.night;
  if (state.night) {
    state.nvUsed = true;
    notify("Night vision on · battery drains while active");
  }
  updateHud();
}
$("#night").onclick = toggleNight;
$("#pause").onclick = pause;
function saveAudio() {
  setSetting("lost-dc.mute", String(audio.muted));
  setSetting("lost-dc.volume", String(audio.volume));
  setSetting("lost-dc.bgm", String(audio.bgm));
  setSetting("lost-dc.sfx", String(audio.sfx));
}
function bindAudioSettings(button: string) {
  $(button).onclick = () => {
    audio.toggle();
    saveAudio();
    $(button).textContent = t(`Sound ${audio.muted ? "off" : "on"}`);
  };
  $("#volume").oninput = (e) => {
    audio.setLevel(Number((e.target as HTMLInputElement).value) / 100);
    saveAudio();
  };
  for (const key of ["bgm", "sfx"] as const)
    $(`#${key}`).oninput = (e) => {
      const value = Number((e.target as HTMLInputElement).value) / 100;
      audio.setChannels(
        key === "bgm" ? value : audio.bgm,
        key === "sfx" ? value : audio.sfx,
      );
      saveAudio();
    };
}
function updateLanguageButtons() {
  document
    .querySelectorAll<HTMLButtonElement>(".language")
    .forEach((button) => {
      button.innerHTML =
        language === "en"
          ? "<b>EN</b><span>JP</span>"
          : "<span>EN</span><b>JP</b>";
      button.setAttribute("aria-label", t("Language"));
    });
}
function switchLanguage() {
  language = language === "en" ? "ja" : "en";
  document.documentElement.lang = language;
  setSetting("lost-dc.language", language);
  translateInterface(app, language);
  updateLanguageButtons();
  showParty();
  $("#toast").textContent = t(lastToast);
  updateHud();
}
$("#language").onclick = switchLanguage;
function pause() {
  panel(
    "Take a breath.",
    "LOST_DC / PAUSED",
    `<p>Nothing moves while you’re away. Your shift can wait.</p><div class="menu-stack"><button id="resume" class="primary">Resume shift</button><button id="save">Save progress</button><button class="language" id="pause-language" aria-label="Language">EN / JP</button><button id="audio">Sound ${audio.muted ? "off" : "on"}</button><label>Volume<input id="volume" type="range" min="0" max="100" value="${audio.volume * 100}"></label><label>${localized("Music", "音楽")}<input id="bgm" type="range" min="0" max="100" value="${audio.bgm * 100}"></label><label>${localized("Effects", "効果音")}<input id="sfx" type="range" min="0" max="100" value="${audio.sfx * 100}"></label><label>Difficulty<select id="difficulty"><option value="story">Story</option><option value="survival">Survival</option></select></label><label>Text speed<select id="text-speed"><option value="40">Unhurried</option><option value="24">Standard</option><option value="5">Fast</option></select></label><label><input id="motion" type="checkbox" ${document.body.classList.contains("reduce-motion") ? "checked" : ""}> Reduce visual motion</label>${state.campaign.finished ? `<button id="revisit-ending">${localized("Revisit the ending", "結末を見返す")}</button>` : ""}<button id="title-return">${localized("Title menu", "タイトルへ")}</button><button id="restart">Start a new shift…</button></div><p id="build-id" class="muted">${__BUILD_ID__}</p><p class="muted">Local saves stay in this browser. Keyboard: WASD / arrows to walk, E to talk, N for night vision, Shift to run, Esc to pause. Pinch or scroll to zoom.</p>`,
  );
  updateLanguageButtons();
  $("#pause-language").onclick = () => {
    switchLanguage();
    pause();
    $("#pause-language").focus();
  };
  $("#resume").onclick = close;
  const revisit = modalRoot.querySelector<HTMLButtonElement>("#revisit-ending");
  if (revisit)
    revisit.onclick = () => {
      const ending = state.campaign.ending;
      if (ending) presentEnding(campaignUi(), ending);
    };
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
  bindAudioSettings("#audio");
  ($("#difficulty") as HTMLSelectElement).value = state.difficulty;
  $("#difficulty").onchange = (e) => {
    state.difficulty =
      (e.target as HTMLSelectElement).value === "survival"
        ? "survival"
        : "story";
    persist();
  };
  $("#title-return").onclick = () => {
    persist();
    showTitle();
  };
  $("#restart").onclick = () => {
    panel(
      "A fresh shift?",
      "REPLACE LOCAL SAVE",
      `<p>This replaces your current chapter progress on this device.</p><button id="confirm-restart" class="primary">Start over</button>`,
    );
    $("#confirm-restart").onclick = () => {
      state = fresh(state.difficulty);
      chase = createChase();
      journeyRemarks.clear();
      resetParty();
      path = [];
      persist();
      hasSave = false;
      finishedIntro = false;
      showTitle();
    };
  };
}
function showRegionalMap(localView = false) {
  if (chase.pursuing) return notify("Shake the pursuit before checking the map.");
  regionalMap({ s:state, lang:language, root:modalRoot, panel, campus:()=>campusMap(),
    go:(x,z)=>{
      const trail=pathfind([state.x,state.z],[x,z],chase.obstacles);
      if(!trail.length && Math.hypot(x-state.x,z-state.z)>.5) return false;
      path=trail;
      close();
      return true;
    },
  },localView);
}
function campusMap(area: Area = areaAt(state.x, state.z)) {
  if (chase.pursuing) {
    notify("Shake the pursuit before checking the map.");
    return;
  }
  const current = areaAt(state.x, state.z);
  const connected =
    current === area ||
    [current, area].every((id) => id === "yard" || id === "ground");
  const stops = rooms.filter(
    (r) => areaAt(r.x + r.w / 2, r.z + r.d / 2) === area,
  );
  const tabs = (
    ["yard", "ground", "second", "third", "lower", "memory"] as const
  )
    .filter(
      (id) =>
        (id !== "memory" || state.campaign.flags.includes("memory")) &&
        (id !== "lower" || state.campaign.day >= 5),
    )
    .map(
      (id) =>
        `<button data-area="${id}" aria-pressed="${id === area}">${t(floorNames[id])}</button>`,
    )
    .join("");
  const currentRoom = roomAt(state.x, state.z);
  const location = currentRoom ? t(currentRoom.name) : current === "ground"
    ? localized("Staff corridor", "職員通路") : t(floorNames[current]);
  const destination: [number,number] | undefined = state.campaign.day !== 1 ? undefined :
    [[5,7],state.relay ? [25,16] : [32.5,3.5],[5,7],[5,16]][state.stage] as [number,number] | undefined;
  const herePoint: [number,number] | undefined = current === "ground" ? [state.x,state.z] : undefined;
  const trail = area === "ground" && herePoint && destination ? pathfind(herePoint,destination,chase.obstacles) : [];
  const roomGrid = stops.map(r=>mapRoom(r,connected)).join("");
  const levelOrder: Area[] = ["memory", "lower", "ground", "second", "third"];
  const here = current === "yard" ? "ground" : current;
  const there = area === "yard" ? "ground" : area;
  const adjacent =
    levelOrder[
      levelOrder.indexOf(here) +
        Math.sign(levelOrder.indexOf(there) - levelOrder.indexOf(here))
    ];
  const access = stairs.find(
    (s) =>
      canUseLanding(s.label) &&
      areaAt(s.x, s.z) === here &&
      s.area === adjacent,
  );
  panel(
    "Know your way back.",
    floorNames[area],
    `<div class="floor-tabs">${tabs}${state.stage>=1 ? `<button id="open-expanded-campus">${localized("Campus buildings", "構内の建物")}</button>` : ""}${state.stage===4 && state.campaign.day>=2 ? `<button id="open-region">${localized("Valley map","広域地図")}</button>` : ""}</div>
     <p>${connected ? t("Tap a room to walk there. Shut doors open again after a few seconds.") : t("Use the service stairs to change floors.")}</p>
     <p class="muted">◇ ${localized("Your location", "現在地")} · ${location}</p>
     ${area === "ground" && state.stage < 4 ? `<p><b>${localized("Destination", "目的地")}</b> · ${[
       localized("Mara at Reception", "受付のマーラ"),
       state.relay ? localized("Iman in Auxiliary Power", "補助電源室のイマン") : localized("Green network cabinet in Data Hall A", "データホールAの緑の通信盤"),
       localized("Mara at Reception", "受付のマーラ"), localized("Eli in the Staff Lounge", "職員休憩室のエリ"),
     ][state.stage]}</p>` : ""}
     ${area === "ground" ? `<button id="open-floor-detail">${localized("Explore floor plan", "地図を全画面で見る")}</button>${mainFloorMap(herePoint,destination,trail)}<div class="plan-key">${localized(
       "A–D · Halls | EA / UA / MA · Electrical, UPS, cooling for A (likewise B–D) | SA · Service A → west exit",
       "A〜D ホール｜EA・UA・MA はA用の電気・UPS・冷却（B〜Dも同様）｜SA 保守前室A → 西出口")}
       <br>${localized("AP · Apron → LD · Dock → UP · Unpacking → ST · Staging → FG · Freight gallery",
       "AP 搬入前庭 → LD 荷捌き → UP 開梱 → ST 仮置き → FG 機材搬送路")}
       <br>${localized("Bay 2 open (green) · Bays 1 & 3 offline (red)", "中央の2番口は開放（緑）・1番口と3番口は停電閉鎖（赤）")}</div>` : ""}
     <div class="map-grid">${roomGrid}</div>
     ${connected && area === "ground" && state.stage === 1 && !state.relay ? `<button id="relay-route">${localized("Walk to the relay aisle", "中継器の通路へ歩く")}</button>` : ""}
     ${connected && area === "ground" && state.stage === 1 && !chase.maraSignalUsed ?
       `<button id="mara-route">${localized("Walk to Mara’s signal point","マーラの合図地点へ歩く")}</button>` : ""}
     ${connected && area === "ground" && state.stage === 1 && state.campaign.flags.includes(maraSignalFlag) && !state.campaign.flags.includes(maraCrossoverFlag) ?
       `<button id="crossover-route">${localized("Walk to the staff crossover","職員用連絡口へ歩く")}</button>` : ""}
     ${connected && area === "ground" && state.stage >= 1 && !state.campaign.flags.includes("patch-trainer") ?
       `<button id="patch-route">${localized("Walk to the patch trainer","パッチ盤の訓練台へ歩く")}</button>` : ""}
     ${connected && area === "ground" && state.stage >= 1 && !state.campaign.flags.includes(rackRewardFlag) ?
       `<button id="rack-route">${localized("Walk to Hall A rack A1","ホールAのラックA1へ歩く")}</button><button id="rack-route-two">${localized("Walk to Hall A rack A2","ホールAのラックA2へ歩く")}</button>` : ""}
     ${!connected && access ? '<button id="stairs-route" class="primary">Walk to the stairs</button>' : ""}
`,
  );
  modalRoot
    .querySelectorAll<HTMLButtonElement>("[data-area]")
    .forEach((b) => (b.onclick = () => campusMap(b.dataset.area as Area)));
  const detail = modalRoot.querySelector<HTMLButtonElement>("#open-floor-detail");
  if (detail) detail.onclick = () => {
    const dialog = document.createElement("dialog");
    dialog.className = "floor-detail";
    dialog.setAttribute("aria-label", detail.textContent!);
    const goal = destination && roomAt(...destination);
    dialog.innerHTML = `<header><strong>${t(floorNames.ground)}</strong>
      <button data-zoom aria-pressed="false">${localized("Zoom in","拡大")}</button>
      <button data-back>${localized("Back to map","地図一覧へ")}</button>
      <button data-play>${localized("Resume game","ゲームへ")}</button></header>
      <div class="floor-scroll">${mainFloorMap(herePoint,destination,trail)}</div>
      <footer><span>● ${localized("Here","現在地")} · ${location}</span>
      ${goal ? `<span>◆ ${localized("Goal","目的地")} · ${t(goal.name)}</span>` : ""}
      <output>${localized("Tap a room","部屋をタップ")}</output>
      <button data-go disabled>${localized("Walk here","ここへ歩く")}</button></footer>`;
    document.body.append(dialog);
    dialog.showModal();
    dialog.onclose = () => dialog.remove();
    const find = (selector: string) => dialog.querySelector<HTMLButtonElement>(selector)!;
    find("[data-back]").onclick = () => dialog.close();
    find("[data-play]").onclick = () => { dialog.close(); close(); };
    const svg = dialog.querySelector("svg")!;
    const zoom = find("[data-zoom]");
    zoom.onclick = () => {
      const enlarged = dialog.classList.toggle("zoomed");
      zoom.setAttribute("aria-pressed", String(enlarged));
      zoom.textContent = enlarged ? localized("Zoom out","縮小") : localized("Zoom in","拡大");
    };
    const walk = find("[data-go]");
    svg.onclick = event => {
      const matrix = svg.getScreenCTM();
      if (!matrix) return;
      const point = new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
      const room = stops.find(r => point.y >= r.x && point.y < r.x+r.w && point.x >= r.z && point.x < r.z+r.d);
      if (!room) return;
      dialog.querySelector("output")!.textContent = t(room.name);
      walk.disabled = !connected;
      walk.onclick = () => {
        dialog.close();
        modalRoot.querySelector<HTMLButtonElement>(`[data-room="${room.id}"]`)?.click();
      };
    };
  };
  const expandedMap=modalRoot.querySelector<HTMLButtonElement>("#open-expanded-campus");
  if(expandedMap) expandedMap.onclick=()=>expansionMap();
  const valley=modalRoot.querySelector<HTMLButtonElement>("#open-region");
  if(valley) valley.onclick=()=>showRegionalMap();
  for (const [selector,target] of [["#mara-route",signalSwitch],["#crossover-route",crossoverPanel],["#patch-route",patchTrainerPoint],["#rack-route",{x:42,z:11}]] as const) {
    const button = modalRoot.querySelector<HTMLButtonElement>(selector);
    if (button) button.onclick = () => {
      path = pathfind([state.x,state.z],[target.x,target.z],chase.obstacles);
      close();
      if (selector === "#rack-route") notify(localized("Push A1 onto the amber socket and A2 onto the blue socket.",
        "A1を橙色、A2を青色の接続位置へ押してください。"));
    };
  }
  const secondRackRoute = modalRoot.querySelector<HTMLButtonElement>("#rack-route-two");
  if (secondRackRoute) secondRackRoute.onclick = () => {
    const target = rackBays[1].approach;
    path = pathfind([state.x,state.z],[target.x,target.z],[...chase.obstacles,...(chase.spareRacks ?? []).map(spareRackRect)]);
    close();
  };
  const relay = modalRoot.querySelector<HTMLButtonElement>("#relay-route");
  if (relay)
    relay.onclick = () => {
      path = pathfind([state.x, state.z], [SIM.relayAlcove.x, SIM.relayAlcove.z], chase.obstacles);
      close();
    };
  const button = modalRoot.querySelector<HTMLButtonElement>("#stairs-route");
  if (button && access)
    button.onclick = () => {
      path = pathfind(
        [state.x, state.z],
        [access.x, access.z],
        chase.obstacles,
      );
      close();
      notify(
        path.length
          ? "Walking to the stairs. Use the star button at the landing."
          : "Use the star button at the landing.",
      );
    };
  modalRoot.querySelectorAll<HTMLButtonElement>("[data-room]").forEach(
    (b) =>
      (b.onclick = () => {
        const r = rooms.find((r) => r.id === b.dataset.room)!;
        path = pathfind([state.x, state.z], r.entry, chase.obstacles);
        close();
        notify(
          path.length
            ? localized(
                `Walking to ${r.name} · use the stick to stop`,
                `${t(r.name)}へ移動中。スティックで中断できます。`,
              )
            : "No clear route from here.",
        );
      }),
  );
}
$("#map").onclick = () => {
  if (expansionAt(state.x,state.z)) { expansionMap(); return; }
  if (chase.pursuing) { notify("Shake the pursuit before checking the map."); return; }
  const inside=interiorAt(state.x,state.z);
  if (inside) {
    panel(words(inside.name,language),localized("Room map", "室内地図"),
      `<p>${localized("Choose a place to walk. Your companions follow through the door.", "行き先を選ぶと歩きます。仲間もドアを通ってついてきます。")}</p>
      <div class="menu-stack"><button data-inside="resident">${words(inside.resident,language)}</button>
      <button data-inside="discovery">${words(inside.discovery,language)}</button>
      <button data-inside="exit">${localized("Exit", "出口")}</button></div>`);
    const destinations: Record<string, [number,number]> = {
      resident:[interiorResident(inside,state.campaign.day).x,interiorResident(inside,state.campaign.day).z+1], discovery:[inside.origin+14,7], exit:[inside.origin+10,14],
    };
    modalRoot.querySelectorAll<HTMLButtonElement>("[data-inside]").forEach(button=>{
      button.onclick=()=>{
        const destination=destinations[button.dataset.inside!];
        const trail=pathfind([state.x,state.z],destination,chase.obstacles);
        if(!trail.length && Math.hypot(destination[0]-state.x,destination[1]-state.z)>.5) {
          notify(localized("No clear path. Try another direction.","通れる道がありません。別の方向を試してください。"));
          return;
        }
        path=trail;
        close();
      };
    });
  } else if (districtAt(state.x,state.z)) showRegionalMap(true);
  else campusMap();
};
function mapRoom(r: (typeof rooms)[number], connected: boolean) {
  const status = roomStatus(r.id, state, chase);
  return `<button data-room="${r.id}" class="map-room ${status} ${roomAt(state.x, state.z)?.id === r.id ? "current" : ""}" ${status === "unavailable" || !connected ? "disabled" : ""}><small>${r.tag}</small>${r.name}<span>${!connected ? "OTHER FLOOR" : status === "available" ? "WALK HERE" : status.toUpperCase()}</span></button>`;
}
$("#journal").onclick = () => {
  if (chase.contact) return notify("Read the journal once you’re clear.");
  panel(
    "The shift so far.",
    "QUEST & CONVERSATION JOURNAL",
    `${state.stage === 4 ? `<p class="lead">${campaignObjective() || ""}</p><p>${localized("Food", "食料")} ${Math.round(state.campaign.food)}% · ${localized("Fatigue", "疲労")} ${Math.round(state.campaign.fatigue)}%</p>` : ""}<ol class="quest-list">${objectives.map((o, i) => `<li class="${i < state.stage ? "done" : i === state.stage ? "active" : ""}">${i < state.stage ? "✓ " : ""}${t(o)}</li>`).join("")}</ol><h3>Conversation history</h3><div class="history"></div><p class="muted">Choices affect trust and the chapter’s closing scene. A missing signature is evidence of uncertainty, not guilt.</p>`,
  );
  const service = facility(state);
  const status = document.createElement("p");
  status.className = "muted";
  status.textContent = localized(
    `Essentials ${service.essentials ? "on" : "off"} · cooling ${service.cooling ? "on" : "off"} · radio ${service.communications ? "on" : "off"} · IT ${service.it ? "on" : "off"}`,
    `最低限の電力 ${service.essentials ? "有" : "無"}・冷却 ${service.cooling ? "有" : "無"}・無線 ${service.communications ? "有" : "無"}・計算機 ${service.it ? "有" : "無"}`,
  );
  const h = $(".history");
  h.before(status);
  const pending = adventureScenes.filter(scene => scene.requires && state.campaign.day >= scene.day &&
    state.campaign.flags.includes("adventure-"+scene.requires) &&
    !state.campaign.flags.includes("adventure-"+scene.id));
  if (pending.length) {
    const heading=document.createElement("h3");
    heading.textContent=localized("Around the valley", "谷の出来事");
    h.before(heading);
    for (const scene of pending) {
      const room=interiors.find(item=>item.id===scene.room);
      if (!room) continue;
      const note=document.createElement("p");
      note.textContent=localized(`Continue at ${words(room.name,language)}`,`${words(room.name,language)}で続きを聞く`)+
        (scene.requiresParty && !state.party.includes(scene.requiresParty) ? localized(` · with ${companionText(scene.requiresParty)}`, ` · ${companionText(scene.requiresParty)}と一緒に`) : "");
      h.before(note);
    }
  }
  if (!state.history.length) h.textContent = t("The story is just beginning.");
  for (const entry of state.history) {
    const p = document.createElement("p");
    const divider = entry.indexOf(": ");
    const adventureLine = language === "ja" && adventureScenes.flatMap(scene => scene.choices)
      .flatMap(choice => [choice.text, choice.response]).find(line => line[0] === entry);
    p.textContent = adventureLine ? adventureLine[1] :
      language === "ja" && divider >= 0
        ? `${t(entry.slice(0, divider))}：${t(entry.slice(divider + 2))}`
        : entry;
    h.append(p);
  }
};
function openPack() {
  if (chase.contact) {
    offerSnack();
    return;
  }
  const nearby = roomDiscoveries();
  const walking = activeMembers();
  const drawers = availableDrawers();
  const gadgets = (Object.keys(gadgetItems) as GadgetKind[]).map(kind => ({
    kind, count: state.inventory.filter(name => name === gadgetItems[kind].name).length,
  })).filter(item => item.count);
  panel("What you carry.", "PACK", `
    ${gadgets.length ? `<h3>${localized("Gadgets", "道具")}</h3><div class="gadget-grid">${gadgets.map(({kind,count}) => {
      const item = gadgetItems[kind];
      return `<button class="gadget-slot" data-equip-gadget="${kind}" aria-pressed="${equipped === kind}">${gadgetIcon(kind)}<small>×${count}</small><strong>${item.label[language]}</strong><span>${item.description[language]}</span><b>${equipped === kind ? localized("Equipped", "装備中") : localized("Equip", "装備")}</b></button>`;
    }).join("")}</div><p class="muted">${localized("Equip now, then close the pack and press PLACE, G, or X / □.", "装備したら持ち物を閉じて「置く」、Gキー、または X / □ で設置。")}</p>` : ""}
    ${drawers.length ? `<div class="pack-actions">${drawers.map(stash => `<button data-drawer="${stash.id}">${localized("Search", "調べる")} · ${stash.label[language]}</button>`).join("")}</div>` : ""}
    <ul class="pack-list">${state.inventory.map((name, i) => {
      if (gadgetKindForItem(name)) return "";
      const item = knownItem(name) ? items[name] : undefined;
      const usable = item && item.kind !== "keepsake";
      return `<li>${knownItem(name) ? `<img alt="" src="${itemIcon(name)}">` : "<span>▣</span>"}
        <div><strong>${item ? words(item.name, language) : t(name)}</strong>
        ${item ? `<small>${words(item.detail, language)}</small>` : ""}</div>
        ${usable ? `<button data-use="${i}">${item.kind === "treat" ? localized("Offer", "渡す") : localized("Use", "使う")}</button>` : ""}</li>`;
    }).join("")}</ul>
    ${state.inventory.includes("Half a rice cracker") ? `<button id="snack">${localized("Offer Mugi a cracker", "ムギにせんべいを渡す")}</button>` : ""}
    ${nearby.length ? `<h3>${localized("Look nearby", "周囲を調べる")}</h3>
      <div class="pack-actions">${nearby.map((entry, i) => `<button data-discovery="${i}">${words(entry.label, language)}</button>`).join("")}</div>` : ""}
    ${walking.length ? `<h3>${localized("Walking with you", "同行中")}</h3>
      <div class="pack-actions">${walking.map((id, i) => `<button data-companion="${i}">${companionText(id)}</button>`).join("")}</div>` : ""}`);
  modalRoot.querySelectorAll<HTMLButtonElement>("[data-equip-gadget]").forEach(button => {
    button.onclick = () => {
      equipped = button.dataset.equipGadget as GadgetKind;
      close();
      audio.effect("item", .82);
      updateGadgetHud();
      rpgEvent(localized(`Equipped · ${gadgetItems[equipped].label.en}`, `装備 · ${gadgetItems[equipped].label.ja}`), "item");
    };
  });
  modalRoot.querySelectorAll<HTMLButtonElement>("[data-drawer]").forEach(button => {
    button.onclick = () => { const id = button.dataset.drawer!; close(); lootDrawer(id); };
  });
  modalRoot.querySelectorAll<HTMLButtonElement>("[data-use]").forEach((button) => {
    button.onclick = () => {
      const name = state.inventory[Number(button.dataset.use)];
      if (!name || !knownItem(name)) return;
      if (isDogSnack(name)) {
        offerSnack(name);
        close();
        return;
      }
      if (useItem(state, name) === "used") {
        const item = items[name];
        close();
        audio.effect(item.kind === "cell" ? "link" : "recover");
        rpgEvent(localized(`Used · ${item.name[0]}`, `使用 · ${item.name[1]}`), "item");
        persist();
      } else {
        button.textContent = localized("Already full", "満タン");
      }
    };
  });
  modalRoot.querySelectorAll<HTMLButtonElement>("[data-discovery]").forEach((button) => {
    button.onclick = () => inspectDiscovery(nearby[Number(button.dataset.discovery)]);
  });
  modalRoot.querySelectorAll<HTMLButtonElement>("[data-companion]").forEach((button) => {
    button.onclick = () => companionTalk(walking[Number(button.dataset.companion)]);
  });
  const snack = modalRoot.querySelector<HTMLButtonElement>("#snack");
  if (snack) snack.onclick = () => { offerSnack("Half a rice cracker"); close(); };
}
$("#inventory").onclick = openPack;
$("#encyclopedia").onclick = () => {
  if (chase.contact) return notify("Read the notes once you’re clear.");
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
    [
      "GIS",
      "Gas-insulated switchgear is electrical equipment that uses insulated compartments. This fictional yard is part of the environment.",
    ],
    [
      "Campus fuel",
      "The oil tank is the campus’s reserve. The game tracks its generator time as one shared countdown.",
    ],
  ];
  panel(
    "Little things worth knowing.",
    "FACILITY FIELD NOTES",
    entries
      .map(
        ([t, d]) =>
          `<details><summary>${translate(t, language)} ${state.stage >= 2 || t === "NOC" || (t === "GIS" && state.found.includes("gis")) || (t === "Campus fuel" && state.found.includes("fuel")) ? "" : translate("· undiscovered", language)}</summary><p>${state.stage >= 2 || t === "NOC" || (t === "GIS" && state.found.includes("gis")) || (t === "Campus fuel" && state.found.includes("fuel")) ? d : "Restore the auxiliary link to unlock this note."}</p></details>`,
      )
      .join("") +
      '<p class="muted">No real switching procedures. No current product specifications are claimed in this slice.</p>',
  );
};
const stick = $("#stick"),
  thumb = $("#thumb"),
  run = $("#sprint"),
  canvas = $("#scene");
let stickId = -1,
  runId = -1,
  pinch = 0,
  tapStart: [number, number] | null = null;
const pointers = new Map<number, [number, number]>();
function resetInput() {
  const oldStick = stickId,
    oldRun = runId;
  stickId = runId = -1;
  keys.clear();
  sprinting = false;
  axis = { x: 0, y: 0 };
  thumb.style.transform = "";
  run.classList.remove("held");
  if (stick.hasPointerCapture(oldStick)) stick.releasePointerCapture(oldStick);
  if (run.hasPointerCapture(oldRun)) run.releasePointerCapture(oldRun);
  const active = [...pointers.keys()];
  pointers.clear();
  pinch = 0;
  tapStart = null;
  for (const id of active)
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
}
function stickMove(e: PointerEvent) {
  if (e.pointerId !== stickId) return;
  const b = stick.getBoundingClientRect(),
    x = e.clientX - b.left - b.width / 2,
    y = e.clientY - b.top - b.height / 2;
  const radius = b.width * 0.35,
    len = Math.hypot(x, y),
    fraction = Math.max(0, Math.min(1, (len / radius - 0.07) / 0.93));
  axis = {
    x: len ? (x / len) * fraction : 0,
    y: len ? (y / len) * fraction : 0,
  };
  thumb.style.transform = `translate(${axis.x * radius}px,${axis.y * radius}px)`;
}
stick.onpointerdown = (e) => {
  if (modal || stickId >= 0) return;
  stickId = e.pointerId;
  stick.setPointerCapture(stickId);
  path = [];
  stickMove(e);
};
stick.onpointermove = stickMove;
stick.onpointerup =
  stick.onpointercancel =
  stick.onlostpointercapture =
    (e) => {
      if (e.pointerId !== stickId) return;
      stickId = -1;
      axis = { x: 0, y: 0 };
      thumb.style.transform = "";
    };
run.onpointerdown = (e) => {
  if (modal || runId >= 0) return;
  runId = e.pointerId;
  run.setPointerCapture(runId);
  sprinting = true;
  run.classList.add("held");
};
run.onpointerup =
  run.onpointercancel =
  run.onlostpointercapture =
    (e) => {
      if (e.pointerId !== runId) return;
      runId = -1;
      sprinting = false;
      run.classList.remove("held");
    };
function distance() {
  const [a, b] = pointers.values();
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}
canvas.onpointerdown = (e) => {
  if (modal) return;
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  canvas.setPointerCapture(e.pointerId);
  tapStart = pointers.size === 1 ? [e.clientX, e.clientY] : null;
  if (pointers.size === 2) pinch = distance();
};
canvas.onpointermove = (e) => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  if (pointers.size === 2) {
    const d = distance();
    if (pinch > 0) {
      view.zoom = Math.max(0.75, Math.min(1.75, (view.zoom * d) / pinch));
      view.resize();
    }
    pinch = d;
  }
};
canvas.onpointerup = (e) => {
  if (
    pointers.has(e.pointerId) &&
    pointers.size === 1 &&
    tapStart &&
    stickId < 0 &&
    !modal &&
    Math.hypot(e.clientX - tapStart[0], e.clientY - tapStart[1]) < 9
  ) {
    const to = view.ground(e.clientX, e.clientY);
    if (to) path = pathfind([state.x, state.z], to, chase.obstacles);
  }
  pointers.delete(e.pointerId);
  tapStart = null;
};
canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
  pointers.delete(e.pointerId);
  tapStart = null;
};
canvas.onwheel = (e) => {
  e.preventDefault();
  view.zoom = Math.max(0.75, Math.min(1.75, view.zoom - e.deltaY * 0.001));
  view.resize();
};
window.onkeydown = (e) => {
  if (!modal && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key))
    e.preventDefault();
  if (capturePending) return;
  if (e.key === "Escape") {
    if (filmPlayer) filmPlayer.pause();
    else if (onTitle) showTitle();
    else if (modal) close();
    else pause();
    return;
  }
  if (modal) return;
  keys.add(e.key.toLowerCase());
  path = [];
  if (!e.repeat && e.key.toLowerCase() === "e") interact();
  if (!e.repeat && e.key.toLowerCase() === "n") toggleNight();
  if (!e.repeat && e.key.toLowerCase() === "g") placeEquipped();
};
window.onkeyup = (e) => keys.delete(e.key.toLowerCase());
window.onblur = () => {
  inactive = true;
  gamepad.reset();
  gamepadFrame = undefined;
  menuAxis = 0;
  filmPlayer?.pause();
  audio.pauseNow();
  resetInput();
  persist();
};
window.onfocus = () => {
  inactive = false;
  last = performance.now();
};
document.addEventListener("visibilitychange", () => {
  inactive = document.hidden;
  if (inactive) {
    gamepad.reset();
    gamepadFrame = undefined;
    menuAxis = 0;
    filmPlayer?.pause();
    audio.pauseNow();
    persist();
    resetInput();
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
const hud = Object.fromEntries(
  [
    "objective",
    "hp",
    "battery",
    "stamina",
    "fuel",
    "location",
    "clock",
    "day",
    "alert",
    "night",
    "interact-label",
    "interact",
    "hp-meter",
    "stamina-meter",
  ].map((id) => [id, $("#" + id)]),
);
function label(id: string, value: string) {
  const text = t(value);
  if (hud[id].textContent !== text) hud[id].textContent = text;
}
function campaignObjective() {
  if (state.campaign.day === 1) return null;
  const c = state.campaign;
  if (c.finished) return localized("Campaign complete", "物語完結");
  const task = campaignGoal(state);
  if (c.day === 3 && task?.room === "hall" && c.flags.includes("passenger-list"))
    return localized(
      "Check Data Hall A rack or meet Iman in the Staff Lounge.",
      "データホールのラックか、職員休憩室のイマンを訪ねる。",
    );
  if (task)
    return words(
      taskWithPower(task, c.day, facility(state)).objective,
      language,
    );
  if (c.ending) {
    const room = rooms.find((r) => r.id === endings[c.ending!].room)!;
    return localized(
      `Reach ${room.name} to finish your shift.`,
      `${t(room.name)}で最後の当直を終える。`,
    );
  }
  return localized(
    "When ready, use the star to begin the next day.",
    "準備ができたら星ボタンで翌日へ。",
  );
}
function updateHud() {
  const world = $("#world");
  updateGadgetHud();
  const walking = path.length ? "true" : "false";
  if (world.dataset.walking !== walking) world.dataset.walking = walking;
  const goal =
    campaignObjective() ??
    (state.stage === 1 && !state.relay
      ? "Restore the link · find Data Hall A relay tile"
      : objectives[state.stage]);
  label("objective", goal);
  label("hp", String(Math.ceil(state.hp)));
  label("battery", String(Math.ceil(state.battery)));
  label("stamina", String(Math.ceil(state.stamina)));
  for (const [id, value] of [
    ["hp-meter", state.hp],
    ["stamina-meter", state.stamina],
  ] as const) {
    const meter = hud[id] as HTMLMeterElement;
    if (meter.value !== Math.ceil(value)) meter.value = Math.ceil(value);
  }
  const time = clock(state);
  const power = facility(state);
  label(
    "fuel",
    power.source === "reserve"
      ? localized(
          `RES ${Math.ceil(power.backupHours)}h`,
          `予備 ${Math.ceil(power.backupHours)}h`,
        )
      : power.source === "external"
        ? localized("GRID", "外部電源")
        : power.source === "offline" && state.stage >= 2
          ? localized("OFFLINE", "停電")
          : time.fuel,
  );
  const memory = areaAt(state.x, state.z) === "memory";
  const delayed = state.stage === 4 && time.day !== state.campaign.day;
  label(
    "clock",
    memory
      ? "—:—"
      : delayed
        ? localized(
            `D${time.day} · ${time.time}`,
            `暦${time.day} · ${time.time}`,
          )
        : time.time,
  );
  hud.clock.title = localized(
    `Campus calendar · day ${time.day}`,
    `施設の暦・${time.day}日目`,
  );
  label(
    "day",
    localized(
      `DAY ${String(state.stage === 4 ? state.campaign.day : time.day).padStart(2, "0")}`,
      `${state.stage === 4 ? state.campaign.day : time.day}日目`,
    ),
  );
  const district = areaAt(state.x, state.z);
  const localDistrict=districtAt(state.x,state.z);
  const inside = interiorAt(state.x,state.z);
  const expanded = expansionAt(state.x,state.z);
  const room = expanded ? ((expansionRoomAt(state.x,state.z) ? localized(expansionRoomAt(state.x,state.z)!.name,expansionRoomAt(state.x,state.z)!.nameJa) : localized(expanded.name,expanded.nameJa))) : inside ? words(inside.name,language) : localDistrict ? words(localDistrict.name,language) : t(
    roomAt(state.x, state.z)?.name ||
      (district === "ground" ? "Central Corridor" : floorNames[district]),
  );
  label(
    "location",
    (district === "second" ? "2F · " : district === "third" ? "3F · " : "") +
      room.toUpperCase(),
  );
  hud.night.classList.toggle("active", state.night);
  hud.night.setAttribute("aria-pressed", String(state.night));
  const option = action();
  label("interact-label", option.label);
  hud.interact.classList.toggle("available", option.label !== "LOOK");
  const pursuers = chase.enemies.filter((e) => e.mode === "pursuit");
  const searching = chase.enemies.some(threat);
  const suspicious = chase.enemies.some(
    (e) => e.mode === "suspicious" || e.mode === "alert",
  );
  const level = Math.ceil(chase.heat[region(state)] * 3);
  const message = pursuers.length
    ? localized(
        `! RUN · ${pursuers.length} ON YOUR HEELS${level >= 2 ? " · HEAT " + level : ""}`,
        `！逃げろ　追跡 ${pursuers.length}${level >= 2 ? `・警戒 ${level}` : ""}`,
      )
    : searching
      ? "… LOST SIGHT · SEARCHING"
      : chase.escaped > 0
        ? "✦ CLEAR · CATCH YOUR BREATH"
        : suspicious
          ? "? SOMEONE NOTICED"
          : winded
            ? "OUT OF BREATH"
            : "";
  label("alert", message);
  hud.alert.classList.toggle("visible", !!message);
  hud.alert.classList.toggle("relief", chase.escaped > 0 && !searching);
  document.body.classList.toggle("in-chase", searching);
}
function showFailure() {
  const reason = failure(state);
  if (!reason || capturePending) return;
  capturePending = true;
  persist();
  panel(
    reason === "power" ? "The lights ran out." : "Tagged!",
    "TRY AGAIN",
    `<p>${reason === "power" ? "The emergency generators are empty. Return to the last story checkpoint." : "You made it back to the crew. Take a breath. You’ll lose 25 in-game minutes, but your mission progress stays."}</p><button id="retry" class="primary">Retry from checkpoint</button>`,
  );
  $(".close").hidden = true;
  $("#retry").onclick = () => {
    retry(state, reason);
    chase = dawnPatrols(state.campaign.day, SIM.attemptShield);
    resetParty();
    path = [];
    capturePending = false;
    audio.effect("recover");
    close();
    persist();
    notify("Back with the crew. Try another route.");
  };
  $("#retry").focus();
}
function step(dt: number) {
  if (failure(state)) {
    showFailure();
    return;
  }
  const sx =
    axis.x + (gamepadFrame?.axis.x ?? 0) +
    (keys.has("d") || keys.has("arrowright") ? 1 : 0) -
    (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
  const sy =
    axis.y + (gamepadFrame?.axis.y ?? 0) +
    (keys.has("s") || keys.has("arrowdown") ? 1 : 0) -
    (keys.has("w") || keys.has("arrowup") ? 1 : 0);
  let dx = (sx + sy) * Math.SQRT1_2,
    dz = (sy - sx) * Math.SQRT1_2;
  let distance = Infinity;
  if (Math.hypot(dx, dz) > 0.05) path = [];
  else if (path.length) {
    while (
      path.length &&
      Math.hypot(path[0][0] - state.x, path[0][1] - state.z) < 0.001
    )
      path.shift();
    if (path.length) {
      dx = path[0][0] - state.x;
      dz = path[0][1] - state.z;
      distance = Math.hypot(dx, dz);
      dx /= distance;
      dz /= distance;
    }
  }
  if (state.stage > 0 && !chase.spareRacks && roomAt(state.x,state.z)?.id === "hall") {
    const racks = resetSpareRacks(rackPowerRestored(state.campaign.flags));
    if (!blocked(state.x,state.z,.24,racks.map(spareRackRect))) chase.spareRacks = racks;
  }
  const before = { x: state.x, z: state.z },
    len = Math.hypot(dx, dz);
  if (state.stamina <= 0.1) winded = true;
  if (winded && state.stamina >= SIM.sprintRestart) winded = false;
  const sprint = (sprinting || keys.has("shift") || (gamepadFrame?.run ?? false)) && !winded;
  if (len > 0.05) {
    const speed = Math.min(distance, (sprint ? SIM.run : SIM.walk) * dt);
    const delta = {x:(dx/Math.max(1,len))*speed,z:(dz/Math.max(1,len))*speed};
    const racks = chase.spareRacks ?? [];
    const next = {x:state.x+delta.x,z:state.z+delta.z};
    const index = racks.findIndex(rack=>blocked(next.x,next.z,.24,[spareRackRect(rack)]));
    if (index >= 0 && !blocked(next.x,next.z,.24) && !path.length) {
      const rack = racks[index], bay = rackBays[index];
      if (pushSpareRack(rack,bay,state,delta,chase.obstacles) && rackDocked(rack,bay)) {
        if (racks.every((candidate,i)=>rackDocked(candidate,rackBays[i]))) {
          state.campaign.flags.push(rackPowerFlag);
          audio.openingCue("rack-powered");
          notify(localized("Both racks docked. Open the lit cabinet.", "2台のラックが接続。点灯した保守棚を開けてください。"));
          persist();
        } else {
          audio.signal(1,false);
          notify(localized(`${bay.id} docked. One rack remains.`, `${bay.id} 接続。残り1台。`));
        }
      }
    }
    move(state,delta.x,delta.z,[...chase.obstacles,...racks.map(spareRackRect)]);
    motion.heading = Math.atan2(dx, dz);
  }
  const moved = Math.hypot(before.x - state.x, before.z - state.z);
  if (path.length && len > 0.05 && moved < 0.001) {
    path = [];
    notify("That path is blocked. Try another door.");
  }
  motion.speed = moved / dt;
  motion.running = sprint && moved > 0.001;
  feet += moved;
  if (feet > (sprint ? 1.05 : 0.82)) {
    audio.effect(
      sprint
        ? "run"
        : areaAt(state.x, state.z) === "yard"
          ? "wet-step"
          : "walk",
    );
    feet = 0;
  }
  advance(state, dt, moved > 0.001, sprint);
  if (chase.maraSignal) {
    const result = tickMaraSignal(chase.maraSignal,chase,dt);
    if (result === "signal") {
      if (!state.campaign.flags.includes(maraSignalFlag)) {
        state.campaign.flags.push(maraSignalFlag);
        persist();
      }
      audio.effect("door",.82,.55);
      rpgEvent(localized("Mara knocked at Reception. Go!", "マーラが受付の扉を叩いた。今だ！"), "talk");
    } else if (result === "finished") delete chase.maraSignal;
  }
  if (chase.maraCrossover) {
    const result = tickMaraCrossover(chase.maraCrossover,chase,dt);
    if (result === "crossed") {
      state.campaign.flags.push(maraCrossoverFlag);
      state.battery = Math.max(state.battery,90);
      audio.openingCue("rack-powered");
      notify(localized("Mara crossed and handed you a spare cell.", "マーラが連絡口を通り、予備セルを渡してくれました。"));
      persist();
    } else if (result === "finished") delete chase.maraCrossover;
  }
  if (!state.campaign.finished)
    tickChase(chase, state, dt, motion.running, (cue) => {
      if (cue === "light-tag-ready") {
        audio.openingCue("wind-up");
        rpgEvent(localized("The Collector is lining up a tag. Move or take cover!", "回収屋が狙っている。動くか、物陰へ！"), "talk");
      } else if (cue === "light-tag-release") {
        audio.openingCue("tag-pulse");
      } else if (cue === "arrival") {
        audio.effect("notice", .72);
        rpgEvent(localized("Footsteps outside. Someone else is coming in.", "外で足音。また誰かが入ってくる。"), "talk");
      } else if (cue === "rally") {
        audio.effect("notice", .88);
        rpgEvent(localized("They called for backup.", "声を聞いた敵が集まってくる。"), "talk");
      } else audio.effect(cue);
      if (cue === "escape")
        rpgEvent(activeMembers().length ? localized("Everybody made it.", "みんな、逃げ切った。") :
          localized("That was close.", "危なかった。"), "relief");
    });
  if (gadgetChase !== chase || !gadgetArea()) {
    placedGadgets.length = 0;
    gadgetChase = chase;
  }
  if (placedGadgets.length && !state.campaign.finished) tickGadgets(placedGadgets, chase, state, dt, cue => {
    if (cue === "slip") {
      audio.effect("recover", .86);
      rpgEvent(localized("Someone slipped.", "敵が滑った。"), "talk");
    } else if (cue === "flash") {
      audio.effect("link", .9);
      // No bright whole-screen flash: feedback stays confined to this notice.
      rpgEvent(localized("The beacon went off. Now’s your chance!", "ビーコンが起動。今がチャンス！"), "talk");
    } else {
      audio.effect("notice", .57);
      rpgEvent(localized("The radio crackled.", "ラジオが鳴った。"), "talk");
    }
  });
  party.step(state, activeMembers(), motion.heading, motion.running,
    chase.contact && !chase.pursuing && moved < .01, chase.obstacles, dt);
  if (moved > .01 && !chase.contact && party.travelled - lastRemarkAt > 17) {
    const speaker = activeMembers().find((id) => !journeyRemarks.has(state.campaign.day + id));
    if (speaker) {
      lastRemarkAt = party.travelled;
      journeyRemarks.add(state.campaign.day + speaker);
      rpgEvent(companionText(speaker) + " · " + words(companions[speaker].remark, language), "talk");
    }
  }
  showFailure();
  const r = roomAt(state.x, state.z);
  if (r && !state.found.includes(r.id)) {
    state.found.push(r.id);
    notify(
      r.id === "hall" && !state.relay && state.stage === 1
        ? "Relay tile is near the green network cabinet."
        : expansionRoomAt(state.x,state.z) ? localized(expansionRoomAt(state.x,state.z)!.description,expansionRoomAt(state.x,state.z)!.descriptionJa) : r.description,
    );
  }
  autosave += dt;
  if (autosave > 10) {
    persist();
    autosave = 0;
  }
}
function operateGamepad(now: number) {
  gamepadFrame = inactive ? undefined : gamepad.poll();
  if (!gamepadFrame?.connected || manualPause) return;
  const { pressed, axis: stick } = gamepadFrame;
  if (modal) {
    if ((pressed.back || pressed.pause) && !capturePending) {
      if (filmPlayer) filmPlayer.pause();
      else {
        const back = modalRoot.querySelector<HTMLButtonElement>("#title-settings-done, #credits-done, button.close:not([hidden])");
        if (back) back.click();
        else if (onTitle) showTitle();
      }
      return;
    }
    const controls = Array.from(modalRoot.querySelectorAll<HTMLElement>("button:not([disabled]), select:not([disabled]), input:not([disabled])"))
      .filter(el => !el.hidden && !!el.getClientRects().length);
    const active = document.activeElement as HTMLElement | null;
    const index = controls.indexOf(active!);
    const vertical = Math.abs(stick.y) >= Math.abs(stick.x);
    const move = vertical ? stick.y : stick.x;
    const dir = Math.abs(move) > .55 ? Math.sign(move) : 0;
    if (!dir) menuAxis = 0;
    else if (menuAxis !== dir || now > menuRepeat) {
      menuRepeat = now + (menuAxis === dir ? 175 : 315);
      menuAxis = dir;
      if (!vertical && active instanceof HTMLSelectElement) {
        const next = Math.max(0, Math.min(active.options.length - 1, active.selectedIndex + dir));
        if (next !== active.selectedIndex) {
          active.selectedIndex = next;
          active.dispatchEvent(new Event("change", { bubbles: true }));
        }
      } else if (controls.length) {
        const node = controls[(index + dir + controls.length) % controls.length];
        node.focus();
        node.scrollIntoView({ block: "nearest" });
      }
    }
    if (pressed.interact) {
      const target = controls.includes(document.activeElement as HTMLElement) ? document.activeElement as HTMLElement :
        controls.find(el => el.classList.contains("primary")) ?? controls[0];
      target?.click();
    }
    return;
  }
  menuAxis = 0;
  if (capturePending) return;
  if (pressed.pause || pressed.back) pause();
  else if (pressed.pack) openPack();
  else if (pressed.interact) interact();
  else if (pressed.vision) toggleNight();
  else if (pressed.gadget) placeEquipped();
}
let nextHud = 0;
let drewPaused = false;
function frame(now: number) {
  const elapsed = (now - last) / 1000;
  const dt = Math.min(0.15, elapsed);
  last = now;
  operateGamepad(now);
  const paused = modal || inactive || manualPause;
  if (!paused) {
    // Render easing uses a short delta; the fixed-clock simulation retains slow frames.
    acc += Math.min(0.5, elapsed);
    while (acc >= SIM.step && !modal) {
      step(SIM.step);
      acc -= SIM.step;
    }
  } else acc = 0;
  if (!paused) view.balanceResolution(elapsed);
  if (!inactive && (!paused || !drewPaused || view.needsFrame)) {
    view.draw(state, chase, motion, dt, undefined, party.poses);
    paintGadgetMarkers();
    drewPaused = paused;
  }
  if (!filmPlayer) {
    const district = areaAt(state.x, state.z);
    const room = roomAt(state.x, state.z)?.id;
    const localDistrict=districtAt(state.x,state.z);
    const inside=interiorAt(state.x,state.z);
    const expanded=expansionAt(state.x,state.z);
    const regionalWeather=localDistrict && weatherFor(localDistrict,state.campaign.day);
    const outdoor = localDistrict ? localDistrict.setting==="open" : district === "yard" || room === "terrace";
    const track: Track = onTitle
      ? titleTrack
      : chase.pursuing
        ? "run"
        : chase.contact || chase.enemies.some((e) => e.mode === "suspicious" || e.mode === "alert")
          ? "watching"
          : state.campaign.finished
            ? "intelligence"
            : experimentMusic ?? (
                state.campaign.day === 7 && campaignMusic
                  ? "morning"
                  : expanded
                    ? expanded.level === "B1" ? "beneath" : expanded.level === "Roof" ? "rain" : "corridors"
                  : inside
                    ? inside.theme === "factory" || inside.theme === "campus" ? "workroom"
                      : inside.theme === "station" || inside.theme === "inn" ? "waiting"
                      : inside.theme === "restaurant" || inside.theme === "shop" ? "arcade" : "light"
                  : localDistrict
                    ? localDistrict.setting==="below" ? "beneath"
                      : localDistrict.id==="factory" || localDistrict.id==="annex" ? "workroom"
                      : localDistrict.id==="market" ? "arcade"
                      : localDistrict.id==="station" || localDistrict.id==="inn" ? "waiting"
                      : localDistrict.id==="forest" || localDistrict.id==="river" ? "rain"
                      : localDistrict.rest ? "light" : "people"
                  : district === "memory"
                    ? "ethan"
                    : district === "lower"
                      ? room === "bath-common" ? "light" : "beneath"
                      : outdoor
                        ? state.campaign.day >= 3 ? "people" : "rain"
                        : roomMusic(room) ?? "corridors"
              );
    audio.update(
      track,
      inactive || manualPause || (modal && !onTitle && !campaignMusic),
      onTitle || district === "memory" || inside || expanded ? false : localDistrict ? regionalWeather==="rain" ? "field" : regionalWeather==="roof" ? "roof" : false : outdoor ? "field" : "roof",
      onTitle || inside || expanded || localDistrict || district === "memory" ? 0 : machineryLevel(facility(state), room),
    );
  }
  if (now >= nextHud) {
    updateHud();
    nextHud = now + 100;
  }
  requestAnimationFrame(frame);
}
// Safari grants touch activation on release and mouse activation on press.
function wakeSound(event: PointerEvent | KeyboardEvent) {
  if (!event.isTrusted) return;
  if (event instanceof KeyboardEvent) {
    if (event.repeat || event.altKey || event.metaKey || event.ctrlKey) return;
  } else if (
    event.button !== 0 ||
    (event.type === "pointerdown") !== (event.pointerType === "mouse")
  )
    return;
  void audio.unlock();
}
window.addEventListener("pointerdown", wakeSound, {
  capture: true,
  passive: true,
});
window.addEventListener("pointerup", wakeSound, {
  capture: true,
  passive: true,
});
window.addEventListener("keydown", wakeSound, { capture: true });
document.documentElement.lang = language;
translateInterface(app, language);
updateLanguageButtons();
resetParty();
requestAnimationFrame(frame);
showTitle();
// The test harness is opt-in and excluded from normal play; no production shortcuts in the UI.
if (import.meta.env.DEV && new URLSearchParams(location.search).has("test"))
  Object.assign(window, {
    __game: {
      get state() {
        return state;
      },
      get party() { return party.poses; },
      get guard() {
        return chase.enemies[0];
      },
      get chase() {
        return chase;
      },
      get inputs() {
        return { axis, sprinting, motion };
      },
      get audioGain() {
        return audio.outputGain;
      },
      get openingAudioPlaying() {
        return audio.openingPlaying;
      },
      get musicPlaying() {
        return audio.playing;
      },
      get audioRunning() {
        return audio.running;
      },
      get failure() {
        return failure(state);
      },
      screen: (p: Point, height?: number) => view.screen(p, height),
      freeze: () => {
        manualPause = true;
      },
      renderFrame: () => view.draw(state, chase, motion, 0, undefined, party.poses),
      resetChase: () => {
        chase = createChase();
      },
      walkTo: (x: number, z: number) => {
        path = pathfind([state.x, state.z], [x, z], chase.obstacles);
      },
      get metrics() {
        return {
          renderedFrames: view.renderer.info.render.frame,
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
        path = pathfind([state.x, state.z], [x, z], chase.obstacles);
      },
      get path() {
        return path;
      },
    },
  });
