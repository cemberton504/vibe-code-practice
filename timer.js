"use strict";

const clock = document.querySelector("#clock");
const dial = document.querySelector("#dial");
const timerStatus = document.querySelector("#status");
const toggle = document.querySelector("#toggle");
const presets = document.querySelectorAll("[data-minutes]");
const minutesInput = document.querySelector("#minutes");

let duration = 5 * 60_000;
let remaining = duration;
let deadline = 0;
let intervalId = null;
let phase = "idle";

function render() {
  const seconds = Math.ceil(remaining / 1_000);
  const minutesPart = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secondsPart = String(seconds % 60).padStart(2, "0");
  clock.textContent = `${minutesPart}:${secondsPart}`;
  dial.style.setProperty("--progress", `${(remaining / duration) * 100}%`);
}

function setPhase(nextPhase, label, buttonLabel) {
  phase = nextPhase;
  timerStatus.textContent = label;
  timerStatus.toggleAttribute("data-finished", phase === "finished");
  toggle.textContent = buttonLabel;
}

function stopTicking() {
  window.clearInterval(intervalId);
  intervalId = null;
}

function tick() {
  remaining = Math.max(0, deadline - performance.now());
  render();

  if (remaining === 0) {
    stopTicking();
    setPhase("finished", "Time’s up!", "Start again");
  }
}

function reset() {
  stopTicking();
  remaining = duration;
  setPhase("idle", "Ready", "Start");
  render();
}

function selectDuration(minutes) {
  duration = minutes * 60_000;
  for (const preset of presets) {
    preset.setAttribute("aria-pressed", String(Number(preset.dataset.minutes) === minutes));
  }
  reset();
}

toggle.addEventListener("click", () => {
  if (phase === "running") {
    tick();
    if (phase === "running") {
      stopTicking();
      setPhase("paused", "Paused", "Resume");
    }
    return;
  }

  if (phase === "finished") {
    remaining = duration;
  }

  deadline = performance.now() + remaining;
  setPhase("running", "Running", "Pause");
  intervalId = window.setInterval(tick, 100);
  tick();
});

document.querySelector("#reset").addEventListener("click", reset);

for (const preset of presets) {
  preset.addEventListener("click", () => {
    minutesInput.value = "";
    selectDuration(Number(preset.dataset.minutes));
  });
}

document.querySelector("#custom").addEventListener("submit", (event) => {
  event.preventDefault();
  if (minutesInput.reportValidity()) {
    selectDuration(minutesInput.valueAsNumber);
  }
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && phase === "running") {
    tick();
  }
});

render();
