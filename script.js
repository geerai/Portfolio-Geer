const BPM = 55;
const TOTAL_ROWS = 32;
const SECONDS_PER_ROW = 60 / BPM / 2;
const NOTE_DURATION_SECONDS = 1.04;
const PREVIEW_DURATION_SECONDS = 1.16;

// 15 columns: C4, D4, E4, F4, G4, A4, B4, C5, D5, E5, F5, G5, A5, B5, C6
const PUNCH_CELLS = [
  { row: 0, col: 5, note: "A4", freq: 440.0, role: "bass", gain: 0.65, label: "Am7" },
  { row: 0, col: 14, note: "C6", freq: 1046.5, role: "melody", gain: 1.0, label: "Fly" },
  { row: 3, col: 13, note: "B5", freq: 987.77, role: "melody", gain: 1.0, label: "me" },
  { row: 4, col: 12, note: "A5", freq: 880.0, role: "melody", gain: 1.0, label: "to" },
  { row: 5, col: 11, note: "G5", freq: 783.99, role: "melody", gain: 1.0, label: "the" },
  { row: 7, col: 10, note: "F5", freq: 698.46, role: "melody", gain: 1.0, label: "moon" },
  { row: 8, col: 1, note: "D4", freq: 293.66, role: "bass", gain: 0.65, label: "Dm7" },
  { row: 11, col: 11, note: "G5", freq: 783.99, role: "melody", gain: 1.0, label: "And" },
  { row: 12, col: 12, note: "A5", freq: 880.0, role: "melody", gain: 1.0, label: "let" },
  { row: 13, col: 14, note: "C6", freq: 1046.5, role: "melody", gain: 1.0, label: "me" },
  { row: 15, col: 13, note: "B5", freq: 987.77, role: "melody", gain: 1.0, label: "play" },
  { row: 16, col: 4, note: "G4", freq: 392.0, role: "bass", gain: 0.65, label: "G7" },
  { row: 19, col: 12, note: "A5", freq: 880.0, role: "melody", gain: 1.0, label: "a-" },
  { row: 20, col: 11, note: "G5", freq: 783.99, role: "melody", gain: 1.0, label: "-mong" },
  { row: 21, col: 10, note: "F5", freq: 698.46, role: "melody", gain: 1.0, label: "the" },
  { row: 23, col: 9, note: "E5", freq: 659.25, role: "melody", gain: 1.0, label: "stars" },
  { row: 24, col: 0, note: "C4", freq: 261.63, role: "bass", gain: 0.65, label: "Cmaj7" },
];

const paperInteraction = document.querySelector("#paperInteraction");
const musicBox = document.querySelector("#musicBox");
const playControl = document.querySelector("#playControl");
const playControlText = playControl.querySelector(".play-control__text");
const playbackStatus = document.querySelector("#playbackStatus");
const menuToggle = document.querySelector("#menuToggle");
const siteMenu = document.querySelector("#siteMenu");
const menuLinks = [...siteMenu.querySelectorAll('a[href^="#"]')];
const menuGroups = [...siteMenu.querySelectorAll(".menu-group")];
const pageMain = document.querySelector("main");
const hoverPointer = window.matchMedia("(hover: hover) and (pointer: fine)");

musicBox.style.setProperty("--playback-duration", `${TOTAL_ROWS * SECONDS_PER_ROW}s`);

let audioContext;
let masterGain;
let isPlaying = false;
let playbackToken = 0;
let visualTimers = [];
let scheduledSources = [];

function createPunchCell(cell, index) {
  const button = document.createElement("button");
  button.className = "punch-cell";
  button.type = "button";
  button.dataset.index = String(index);
  button.dataset.role = cell.role;
  button.dataset.tooltip = cell.role === "melody" ? cell.label : "";
  button.style.setProperty("--col", cell.col);
  button.style.setProperty("--row", cell.row);
  button.setAttribute(
    "aria-label",
    `${cell.note}，第 ${cell.row + 2} 行，${cell.label}${cell.role === "bass" ? "，低音" : ""}`,
  );

  button.addEventListener("click", async () => {
    await ensureAudio();
    previewCell(button, cell);
  });

  return button;
}

const punchButtons = PUNCH_CELLS.map((cell, index) => {
  const button = createPunchCell(cell, index);
  paperInteraction.append(button);
  return button;
});

async function ensureAudio() {
  if (!audioContext) {
    audioContext = new AudioContext();
    masterGain = audioContext.createGain();
    masterGain.gain.value = 0.42;
    masterGain.connect(audioContext.destination);
  }

  if (audioContext.state === "suspended") {
    await audioContext.resume();
  }
}

function scheduleMusicBoxNote(cell, startTime, duration = NOTE_DURATION_SECONDS) {
  const noteGain = audioContext.createGain();
  const peak = Math.max(0.0001, cell.gain * (cell.role === "bass" ? 0.36 : 0.26));
  const release = cell.role === "bass" ? duration * 1.45 : duration;

  noteGain.gain.setValueAtTime(0.0001, startTime);
  noteGain.gain.exponentialRampToValueAtTime(peak, startTime + 0.008);
  noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + release);
  noteGain.connect(masterGain);

  const partials = cell.role === "bass"
    ? [
        { ratio: 1, level: 1 },
        { ratio: 2, level: 0.22 },
        { ratio: 3, level: 0.08 },
      ]
    : [
        { ratio: 1, level: 1 },
        { ratio: 2, level: 0.3 },
        { ratio: 4, level: 0.1 },
      ];

  partials.forEach(({ ratio, level }) => {
    const oscillator = audioContext.createOscillator();
    const partialGain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(cell.freq * ratio, startTime);
    oscillator.detune.setValueAtTime(ratio === 1 ? 0 : ratio * 1.2, startTime);
    partialGain.gain.value = level;
    oscillator.connect(partialGain);
    partialGain.connect(noteGain);
    oscillator.start(startTime);
    oscillator.stop(startTime + release + 0.04);
    scheduledSources.push(oscillator);
  });
}

function setCellActive(button, active) {
  button.classList.toggle("is-active", active);
}

function previewCell(button, cell) {
  const now = audioContext.currentTime + 0.01;
  scheduleMusicBoxNote(cell, now, PREVIEW_DURATION_SECONDS);
  button.classList.remove("is-previewing");
  requestAnimationFrame(() => button.classList.add("is-previewing"));
  window.setTimeout(() => button.classList.remove("is-previewing"), 360);
}

function addVisualTimer(callback, delay) {
  const timer = window.setTimeout(callback, delay);
  visualTimers.push(timer);
}

function updatePlayingUi(playing) {
  isPlaying = playing;
  musicBox.classList.toggle("is-playing", playing);
  playControl.setAttribute("aria-pressed", String(playing));
  playControl.setAttribute(
    "aria-label",
    playing ? "Stop Fly Me to the Moon" : "Play Fly Me to the Moon",
  );
  playControlText.textContent = playing ? "Stop" : "Play it now!";
  if (!playing) {
    punchButtons.forEach((button) => setCellActive(button, false));
  }
}

function stopPlayback({ announce = true } = {}) {
  playbackToken += 1;
  visualTimers.forEach((timer) => window.clearTimeout(timer));
  visualTimers = [];

  scheduledSources.forEach((source) => {
    try {
      source.stop();
    } catch {
      // The source may already have finished naturally.
    }
  });
  scheduledSources = [];
  updatePlayingUi(false);

  if (announce) {
    playbackStatus.textContent = "Playback stopped";
  }
}

async function startPlayback() {
  stopPlayback({ announce: false });
  await ensureAudio();

  const token = playbackToken;
  const audioStart = audioContext.currentTime + 0.08;
  updatePlayingUi(true);
  playbackStatus.textContent = "Playing at 55 BPM";

  PUNCH_CELLS.forEach((cell) => {
    scheduleMusicBoxNote(cell, audioStart + cell.row * SECONDS_PER_ROW);
  });

  for (let row = 0; row < TOTAL_ROWS; row += 1) {
    const rowDelay = (0.08 + row * SECONDS_PER_ROW) * 1000;
    addVisualTimer(() => {
      if (token !== playbackToken) return;

      punchButtons.forEach((button, index) => {
        const cell = PUNCH_CELLS[index];
        setCellActive(button, cell.row === row);
      });
    }, rowDelay);

    addVisualTimer(() => {
      if (token !== playbackToken) return;
      punchButtons.forEach((button, index) => {
        if (PUNCH_CELLS[index].row === row) setCellActive(button, false);
      });
    }, rowDelay + Math.min(420, SECONDS_PER_ROW * 1000 * 0.86));
  }

  addVisualTimer(() => {
    if (token !== playbackToken) return;
    updatePlayingUi(false);
    playbackStatus.textContent = "Playback complete";
    scheduledSources = [];
  }, (0.08 + TOTAL_ROWS * SECONDS_PER_ROW) * 1000);
}

playControl.addEventListener("click", () => {
  if (isPlaying) {
    stopPlayback();
  } else {
    startPlayback();
  }
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && isPlaying) stopPlayback({ announce: false });
});

function setMenuOpen(open) {
  document.body.classList.toggle("menu-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close portfolio index" : "Open portfolio index");
  siteMenu.setAttribute("aria-hidden", String(!open));
  pageMain.toggleAttribute("inert", open);

  if (open) {
    menuLinks[0].focus({ preventScroll: true });
  } else if (siteMenu.contains(document.activeElement)) {
    menuToggle.focus({ preventScroll: true });
  }

  if (!open) {
    menuGroups.forEach((group) => setMenuGroupExpanded(group, false));
  }
}

function setMenuGroupExpanded(group, expanded) {
  group.classList.toggle("is-expanded", expanded);
  group.querySelector(":scope > .menu-heading").setAttribute("aria-expanded", String(expanded));
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(!document.body.classList.contains("menu-open"));
});

menuGroups.forEach((group) => {
  const heading = group.querySelector(":scope > .menu-heading");

  group.addEventListener("pointerenter", () => {
    if (hoverPointer.matches) setMenuGroupExpanded(group, true);
  });

  group.addEventListener("pointerleave", () => {
    if (hoverPointer.matches && !group.contains(document.activeElement)) {
      setMenuGroupExpanded(group, false);
    }
  });

  group.addEventListener("focusin", () => setMenuGroupExpanded(group, true));
  group.addEventListener("focusout", (event) => {
    if (!group.contains(event.relatedTarget) && !group.matches(":hover")) {
      setMenuGroupExpanded(group, false);
    }
  });

  heading.addEventListener("click", (event) => {
    if (!hoverPointer.matches && !group.classList.contains("is-expanded")) {
      event.preventDefault();
      menuGroups.forEach((otherGroup) => setMenuGroupExpanded(otherGroup, otherGroup === group));
    }
  });
});

menuLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    if (!event.defaultPrevented) setMenuOpen(false);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && document.body.classList.contains("menu-open")) {
    setMenuOpen(false);
  }
});
