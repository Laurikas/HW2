// ----------- DOM REFERENCES -----------
const lights = {
  red: document.getElementById("light-red"),
  yellow: document.getElementById("light-yellow"),
  green: document.getElementById("light-green"),
};

const modeSelect = document.getElementById("modeSelect");
const greenInput = document.getElementById("greenTime");
const yellowInput = document.getElementById("yellowTime");
const redInput = document.getElementById("redTime");

const statusPhase = document.getElementById("statusPhase");
const statusCountdown = document.getElementById("statusCountdown");
const statusSystem = document.getElementById("statusSystem");

const btnStart = document.getElementById("btnStart");
const btnStop = document.getElementById("btnStop");
const btnNext = document.getElementById("btnNext");
const btnReset = document.getElementById("btnReset");

// ----------- STATE -----------
let currentPhase = "red"; // "red" | "green" | "yellow"
let running = false;
let phaseTimerId = null;
let countdownTimerId = null;
let blinkTimerId = null;
let remainingSeconds = 0;

// ----------- HELPERS -----------
function getDurations() {
  return {
    green: Math.max(2, Number(greenInput.value) || 6),
    yellow: Math.max(2, Number(yellowInput.value) || 3),
    red: Math.max(2, Number(redInput.value) || 6),
  };
}

function clearAllTimers() {
  if (phaseTimerId) clearTimeout(phaseTimerId);
  if (countdownTimerId) clearInterval(countdownTimerId);
  if (blinkTimerId) clearInterval(blinkTimerId);
  phaseTimerId = null;
  countdownTimerId = null;
  blinkTimerId = null;
}

function setSystemStatus(isRunning) {
  running = isRunning;
  statusSystem.textContent = isRunning ? "Running" : "Stopped";
  statusSystem.classList.toggle("running", isRunning);
  statusSystem.classList.toggle("stopped", !isRunning);
}

function setPhase(phase) {
  currentPhase = phase;

  Object.keys(lights).forEach((key) => {
    lights[key].classList.remove("active", "blink-off");
  });
  lights[phase].classList.add("active");

  const label =
    phase === "red"
      ? "Red – STOP"
      : phase === "green"
      ? "Green – GO"
      : "Yellow – PREPARE";
  statusPhase.textContent = label;
}

function startCountdown(seconds) {
  remainingSeconds = seconds;
  statusCountdown.textContent = remainingSeconds + " s";

  if (countdownTimerId) clearInterval(countdownTimerId);
  countdownTimerId = setInterval(() => {
    remainingSeconds--;
    if (remainingSeconds <= 0) {
      statusCountdown.textContent = "0 s";
      clearInterval(countdownTimerId);
      countdownTimerId = null;
    } else {
      statusCountdown.textContent = remainingSeconds + " s";
    }
  }, 1000);
}

function nextPhaseOrder(phase) {
  if (phase === "red") return "green";
  if (phase === "green") return "yellow";
  return "red";
}

// ----------- MODES -----------
function runAutomaticCycle(startFromCurrent = true) {
  clearAllTimers();
  setSystemStatus(true);

  if (!startFromCurrent) {
    setPhase("red");
  }

  const durations = getDurations();

  function scheduleNextPhase() {
    const phase = currentPhase;
    const phaseDuration = durations[phase];

    startCountdown(phaseDuration);

    phaseTimerId = setTimeout(() => {
      const next = nextPhaseOrder(phase);
      setPhase(next);
      scheduleNextPhase();
    }, phaseDuration * 1000);
  }

  scheduleNextPhase();
}

function runNightMode() {
  clearAllTimers();
  setSystemStatus(true);

  Object.keys(lights).forEach((key) => {
    lights[key].classList.remove("active", "blink-off");
  });

  currentPhase = "yellow";
  statusPhase.textContent = "Night mode – Yellow blinking";
  statusCountdown.textContent = "–";

  let isOn = false;
  blinkTimerId = setInterval(() => {
    isOn = !isOn;
    lights.yellow.classList.add("active");
    lights.yellow.classList.toggle("blink-off", !isOn);
  }, 600);
}

function stopSystem() {
  clearAllTimers();
  setSystemStatus(false);
  statusCountdown.textContent = "–";
}

function resetDefaults() {
  greenInput.value = 6;
  yellowInput.value = 3;
  redInput.value = 6;
  modeSelect.value = "automatic";
  stopSystem();
  setPhase("red");
}

function runManualMode() {
  clearAllTimers();
  setSystemStatus(false);
  statusCountdown.textContent = "–";
  setPhase("red");
}

// ----------- EVENT HANDLERS -----------
btnStart.addEventListener("click", () => {
  const mode = modeSelect.value;
  if (mode === "automatic") {
    runAutomaticCycle(false);
  } else if (mode === "night") {
    runNightMode();
  } else {
    runManualMode();
    setSystemStatus(true);
  }
});

btnStop.addEventListener("click", () => {
  stopSystem();
});

btnNext.addEventListener("click", () => {
  if (modeSelect.value !== "manual") return;
  clearAllTimers();
  setSystemStatus(true);
  const next = nextPhaseOrder(currentPhase);
  setPhase(next);
  statusCountdown.textContent = "Manual step";
});

btnReset.addEventListener("click", () => {
  resetDefaults();
});

modeSelect.addEventListener("change", () => {
  stopSystem();
  if (modeSelect.value === "night") {
    setPhase("yellow");
    statusPhase.textContent = "Night mode – press Start";
  } else if (modeSelect.value === "manual") {
    setPhase("red");
    statusPhase.textContent = "Manual – press Next phase";
  } else {
    setPhase("red");
    statusPhase.textContent = "Automatic – press Start";
  }
});

document.getElementById("preset-normal").addEventListener("click", () => {
  greenInput.value = 6;
  yellowInput.value = 3;
  redInput.value = 6;
});

document.getElementById("preset-rush").addEventListener("click", () => {
  greenInput.value = 10;
  yellowInput.value = 3;
  redInput.value = 6;
});

document.getElementById("preset-school").addEventListener("click", () => {
  greenInput.value = 4;
  yellowInput.value = 3;
  redInput.value = 8;
});


// ----------- INITIAL -----------
resetDefaults();
