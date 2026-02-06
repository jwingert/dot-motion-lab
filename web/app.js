const config = {
  coherenceLevels: [0.1, 0.2, 0.4, 0.8],
  dots: 250,
  dotRadius: 2,
  dotSpeed: 2.0,
  stimMs: 1500,
  itiMs: 600,
  trialsPerLevel: 10,
};

const state = {
  running: false,
  trialIndex: 0,
  trials: [],
  currentTrial: null,
  dots: [],
  frameId: null,
  blockTrials: [],
  trialTimeoutId: null,
};

const ui = {
  startBtn: document.getElementById("startBtn"),
  resetBtn: document.getElementById("resetBtn"),
  exportBtn: document.getElementById("exportBtn"),
  overlay: document.getElementById("overlay"),
  trialCount: document.getElementById("trialCount"),
  coherenceLabel: document.getElementById("coherenceLabel"),
  accuracyLabel: document.getElementById("accuracyLabel"),
  rtLabel: document.getElementById("rtLabel"),
  statusPill: document.getElementById("statusPill"),
  resultsTable: document.getElementById("resultsTable"),
  stimCanvas: document.getElementById("stimulusCanvas"),
  plotCanvas: document.getElementById("plotCanvas"),
  stimMsInput: document.getElementById("stimMsInput"),
  itiMsInput: document.getElementById("itiMsInput"),
  trialsInput: document.getElementById("trialsInput"),
  dotsInput: document.getElementById("dotsInput"),
  speedInput: document.getElementById("speedInput"),
  coherenceInput: document.getElementById("coherenceInput"),
};

const stimCtx = ui.stimCanvas.getContext("2d");
const plotCtx = ui.plotCanvas.getContext("2d");

function initDots() {
  state.dots = Array.from({ length: config.dots }, () => ({
    x: Math.random() * ui.stimCanvas.width,
    y: Math.random() * ui.stimCanvas.height,
    dx: 0,
    dy: 0,
  }));
}

function buildBlockTrials() {
  const trials = [];
  config.coherenceLevels.forEach((coh) => {
    for (let i = 0; i < config.trialsPerLevel; i += 1) {
      trials.push({
        coherence: coh,
        direction: Math.random() < 0.5 ? "left" : "right",
      });
    }
  });
  for (let i = trials.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [trials[i], trials[j]] = [trials[j], trials[i]];
  }
  state.blockTrials = trials;
  state.trialIndex = 0;
  updateTrialCount();
}

function updateTrialCount() {
  ui.trialCount.textContent = `${Math.min(state.trialIndex, state.blockTrials.length)} / ${state.blockTrials.length}`;
}

function setOverlay(text, visible) {
  ui.overlay.textContent = text;
  ui.overlay.classList.toggle("hidden", !visible);
}

function setStatus(text) {
  ui.statusPill.textContent = text;
}

function startBlock() {
  if (state.running) return;
  applySettingsFromInputs();
  buildBlockTrials();
  setStatus("Running");
  setOverlay("Focus", true);
  state.running = true;
  state.trials = [];
  startNextTrial();
}

function startNextTrial() {
  if (state.trialIndex >= state.blockTrials.length) {
    finishBlock();
    return;
  }
  const trialSeed = state.blockTrials[state.trialIndex];
  state.currentTrial = {
    trial_index: state.trialIndex + 1,
    coherence: trialSeed.coherence,
    direction: trialSeed.direction,
    response: "none",
    correct: 0,
    rt_ms: 0,
    stim_ms: config.stimMs,
    started_at_iso: new Date().toISOString(),
    startedAt: performance.now(),
    response: "none",
    responseAt: null,
  };
  ui.coherenceLabel.textContent = trialSeed.coherence.toFixed(2);
  ui.rtLabel.textContent = "-";
  setOverlay("", false);
  initDots();
  scheduleTrialTimeout();
  renderFrame();
}

function scheduleTrialTimeout() {
  if (state.trialTimeoutId) {
    clearTimeout(state.trialTimeoutId);
  }
  state.trialTimeoutId = setTimeout(() => {
    if (!state.running || !state.currentTrial) return;
    finalizeTrial();
  }, config.stimMs);
}

function finalizeTrial() {
  if (!state.currentTrial) return;
  const rt =
    state.currentTrial.responseAt === null
      ? 0
      : Math.round(state.currentTrial.responseAt - state.currentTrial.startedAt);
  state.currentTrial.rt_ms = state.currentTrial.response === "none" ? 0 : rt;
  state.currentTrial.correct =
    state.currentTrial.response !== "none" &&
    state.currentTrial.response === state.currentTrial.direction
      ? 1
      : 0;
  ui.rtLabel.textContent =
    state.currentTrial.response === "none"
      ? "timeout"
      : `${state.currentTrial.rt_ms} ms`;
  state.trials.push({
    trial_index: state.currentTrial.trial_index,
    coherence: state.currentTrial.coherence,
    direction: state.currentTrial.direction,
    response: state.currentTrial.response,
    correct: state.currentTrial.correct,
    rt_ms: state.currentTrial.rt_ms,
    stim_ms: state.currentTrial.stim_ms,
    started_at_iso: state.currentTrial.started_at_iso,
  });
  state.currentTrial = null;
  state.trialIndex += 1;
  updateTrialCount();
  updateSummary();
  setOverlay("...", true);
  setTimeout(startNextTrial, config.itiMs);
}

function finishBlock() {
  state.running = false;
  cancelAnimationFrame(state.frameId);
  setStatus("Complete");
  setOverlay("Block Complete", true);
}

function renderFrame() {
  state.frameId = requestAnimationFrame(renderFrame);
  if (!state.currentTrial) {
    drawBlank();
    return;
  }
  const direction = state.currentTrial.direction;
  const coh = state.currentTrial.coherence;
  const signalCount = Math.floor(config.dots * coh);

  drawBlank();
  for (let i = 0; i < state.dots.length; i += 1) {
    const dot = state.dots[i];
    if (i < signalCount) {
      dot.dx = direction === "left" ? -config.dotSpeed : config.dotSpeed;
      dot.dy = 0;
    } else {
      const angle = Math.random() * Math.PI * 2;
      dot.dx = Math.cos(angle) * config.dotSpeed;
      dot.dy = Math.sin(angle) * config.dotSpeed;
    }
    dot.x += dot.dx;
    dot.y += dot.dy;
    wrapDot(dot);
    drawDot(dot);
  }
}

function drawBlank() {
  stimCtx.clearRect(0, 0, ui.stimCanvas.width, ui.stimCanvas.height);
  stimCtx.fillStyle = "#0c0b0a";
  stimCtx.fillRect(0, 0, ui.stimCanvas.width, ui.stimCanvas.height);
}

function drawDot(dot) {
  stimCtx.beginPath();
  stimCtx.fillStyle = "#f4ede3";
  stimCtx.arc(dot.x, dot.y, config.dotRadius, 0, Math.PI * 2);
  stimCtx.fill();
}

function wrapDot(dot) {
  if (dot.x < 0) dot.x = ui.stimCanvas.width;
  if (dot.x > ui.stimCanvas.width) dot.x = 0;
  if (dot.y < 0) dot.y = ui.stimCanvas.height;
  if (dot.y > ui.stimCanvas.height) dot.y = 0;
}

function updateSummary() {
  if (state.trials.length === 0) {
    ui.accuracyLabel.textContent = "-";
  } else {
    const correct = state.trials.reduce((sum, t) => sum + t.correct, 0);
    ui.accuracyLabel.textContent = `${Math.round((correct / state.trials.length) * 100)}%`;
  }
  updateTable();
  drawPlot();
}

function groupByCoherence() {
  const map = new Map();
  state.trials.forEach((trial) => {
    if (!map.has(trial.coherence)) {
      map.set(trial.coherence, { total: 0, correct: 0 });
    }
    const entry = map.get(trial.coherence);
    entry.total += 1;
    entry.correct += trial.correct;
  });
  return map;
}

function updateTable() {
  ui.resultsTable.innerHTML = "";
  const groups = groupByCoherence();
  config.coherenceLevels.forEach((coh) => {
    const row = document.createElement("tr");
    const entry = groups.get(coh) || { total: 0, correct: 0 };
    const accuracy = entry.total ? entry.correct / entry.total : 0;
    row.innerHTML = `
      <td>${coh.toFixed(2)}</td>
      <td>${entry.total}</td>
      <td>${(accuracy * 100).toFixed(1)}%</td>
    `;
    ui.resultsTable.appendChild(row);
  });
}

function drawPlot() {
  const width = ui.plotCanvas.width;
  const height = ui.plotCanvas.height;
  plotCtx.clearRect(0, 0, width, height);
  plotCtx.fillStyle = "#fbf5ed";
  plotCtx.fillRect(0, 0, width, height);

  plotCtx.strokeStyle = "rgba(28, 26, 23, 0.2)";
  plotCtx.beginPath();
  plotCtx.moveTo(40, 20);
  plotCtx.lineTo(40, height - 30);
  plotCtx.lineTo(width - 20, height - 30);
  plotCtx.stroke();

  const groups = groupByCoherence();
  const points = config.coherenceLevels.map((coh, idx) => {
    const entry = groups.get(coh) || { total: 0, correct: 0 };
    const accuracy = entry.total ? entry.correct / entry.total : 0;
    const x =
      40 + (idx / (config.coherenceLevels.length - 1 || 1)) * (width - 70);
    const y = height - 30 - accuracy * (height - 60);
    return { x, y, accuracy };
  });

  plotCtx.strokeStyle = "#d25b2d";
  plotCtx.lineWidth = 2;
  plotCtx.beginPath();
  points.forEach((point, idx) => {
    if (idx === 0) plotCtx.moveTo(point.x, point.y);
    else plotCtx.lineTo(point.x, point.y);
  });
  plotCtx.stroke();

  points.forEach((point) => {
    plotCtx.fillStyle = "#1c1a17";
    plotCtx.beginPath();
    plotCtx.arc(point.x, point.y, 4, 0, Math.PI * 2);
    plotCtx.fill();
  });
}

function exportCsv() {
  if (state.trials.length === 0) return;
  const header =
    "trial_index,coherence,direction,response,correct,rt_ms,stim_ms,started_at_iso";
  const rows = state.trials.map((t) =>
    [
      t.trial_index,
      t.coherence,
      t.direction,
      t.response,
      t.correct,
      t.rt_ms,
      t.stim_ms,
      t.started_at_iso,
    ].join(",")
  );
  const csv = [header, ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "dot-motion-data.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function resetAll() {
  state.running = false;
  state.trialIndex = 0;
  state.blockTrials = [];
  state.trials = [];
  state.currentTrial = null;
  if (state.trialTimeoutId) {
    clearTimeout(state.trialTimeoutId);
  }
  cancelAnimationFrame(state.frameId);
  setStatus("Idle");
  setOverlay("Press Start", true);
  ui.trialCount.textContent = "0 / 0";
  ui.coherenceLabel.textContent = "-";
  ui.accuracyLabel.textContent = "-";
  ui.rtLabel.textContent = "-";
  updateTable();
  drawPlot();
}

function handleKey(e) {
  if (!state.running || !state.currentTrial) return;
  if (state.currentTrial.response !== "none") return;
  if (e.key === "ArrowLeft") {
    recordResponse("left");
  }
  if (e.key === "ArrowRight") {
    recordResponse("right");
  }
}

function recordResponse(response) {
  if (!state.currentTrial) return;
  state.currentTrial.response = response;
  state.currentTrial.responseAt = performance.now();
  ui.rtLabel.textContent = `${Math.round(
    state.currentTrial.responseAt - state.currentTrial.startedAt
  )} ms`;
}

function applySettingsFromInputs() {
  const stimMs = Number(ui.stimMsInput.value);
  const itiMs = Number(ui.itiMsInput.value);
  const trialsPerLevel = Number(ui.trialsInput.value);
  const dots = Number(ui.dotsInput.value);
  const speed = Number(ui.speedInput.value);
  const coherenceList = ui.coherenceInput.value
    .split(",")
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isFinite(value) && value > 0 && value <= 1);

  config.stimMs = Number.isFinite(stimMs) && stimMs >= 200 ? stimMs : config.stimMs;
  config.itiMs = Number.isFinite(itiMs) && itiMs >= 0 ? itiMs : config.itiMs;
  config.trialsPerLevel =
    Number.isFinite(trialsPerLevel) && trialsPerLevel >= 1
      ? trialsPerLevel
      : config.trialsPerLevel;
  config.dots = Number.isFinite(dots) && dots >= 50 ? dots : config.dots;
  config.dotSpeed = Number.isFinite(speed) && speed > 0 ? speed : config.dotSpeed;
  if (coherenceList.length > 0) {
    config.coherenceLevels = coherenceList;
  }
}

ui.startBtn.addEventListener("click", startBlock);
ui.resetBtn.addEventListener("click", resetAll);
ui.exportBtn.addEventListener("click", exportCsv);
document.addEventListener("keydown", handleKey);

resetAll();
