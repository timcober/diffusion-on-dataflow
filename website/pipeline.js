"use strict";
// Four microbatches per replica. Drain the forward wave before backpropagation.
const replay = document.getElementById("pipeline");
const cursor = document.getElementById("tick");
const play = document.getElementById("play");
const slower = document.getElementById("slower");
const stages = document.getElementById("stages");
const names = {F:"Forward", I:"Input gradient", W:"Weight gradient", U:"Update", "·":"Idle"};
let timer;
function work(tick, stage) {
  if (tick === 26) return "U";
  const forward = tick - stage;
  if (forward >= 0 && forward < 4) return "F" + (forward + 1);
  // Start at stage eight on tick 11. Send each input gradient one stage left.
  const back = tick - 11 - (7 - stage);
  if (back >= 0 && back < 8) return (back % 2 ? "W" : "I") + (4 - Math.floor(back / 2));
  return "·";
}
const batch = document.getElementById("trace-batch");
const replica = document.getElementById("trace-lane");
const marker = document.querySelector("#tensor-track span");
function traceTensor(tasks, tick) {
  const id = batch.value;
  const lane = Number(replica.value);
  const forward = tasks.indexOf("F" + id);
  const back = tasks.indexOf("I" + id);
  const weight = tasks.indexOf("W" + id);
  const active = back >= 0 ? back : Math.max(forward, weight);
  const description = document.getElementById("handoff");
  const link = document.getElementById("trace-core");
  const prefix = "Row " + lane + " · Batch " + id + " · ";
  marker.hidden = link.hidden = active < 0;
  if (active < 0) {
    const start = Number(id) - 1;
    description.textContent = prefix + (tick === 26 ? "All stages update their weights."
      : tick < start ? "Waiting to enter stage 1."
      : tick < 11 + 2 * (4 - Number(id)) ? "Waiting at the output for the backward pass."
      : "Gradients complete.");
    return;
  }
  stages.children[active].children[lane - 1].classList.add("traced");
  marker.style.left = (active + .5) * 12.5 + "%";
  marker.textContent = forward >= 0 ? "→" : back >= 0 ? "←" : "W";
  const stage = active + 1;
  let message;
  if (forward >= 0) message = stage === 8 ? "Stage 8 produces scores."
    : "Stage " + stage + " sends activations to stage " + (stage + 1) + ".";
  else if (back >= 0) message = stage === 1 ? "The input gradient reaches stage 1."
    : "Stage " + stage + " sends input gradients to stage " + (stage - 1) + ".";
  else message = "Stage " + stage + " computes its weight gradient locally.";
  description.textContent = prefix + message;
  link.href = "kernels.html?stage=" + stage + "&lane=" + lane + "&flow=" + (forward >= 0 ? 1 : -1) + "#dataflow";
  link.textContent = "Inspect stage " + stage + ", chip " + lane + " →";
}
function drawStep() {
  const tick = Number(cursor.value);
  const tasks = Array.from({length:8}, (_, stage) => work(tick, stage));
  stages.replaceChildren(...tasks.map((task, index) => {
    const column = document.createElement("div");
    column.dataset.phase = task[0];
    column.textContent = index + 1;
    for (let lane = 0; lane < 4; lane++) {
      const chip = document.createElement("span");
      chip.textContent = task;
      column.append(chip);
    }
    return column;
  }));
  traceTensor(tasks, tick);
  const idle = tasks.filter(task => task === "·").length * 4;
  const phase = tick < 11 ? "Forward →" : tick < 26 ? "← Backward" : "Update";
  document.getElementById("phase").textContent = phase + " · " + idle + " idle chips";
  document.getElementById("position").textContent = (tick + 1) + " / 27";
  cursor.setAttribute("aria-valuetext", tasks.map((task,i) =>
    "Stage " + (i + 1) + " " + names[task[0]] + (task[1] ? " batch " + task[1] : "")).join(", "));
  document.getElementById("previous").disabled = tick === 0;
  document.getElementById("advance").disabled = tick === 26;
  if (tick === 26) pauseReplay();
  play.textContent = timer ? "Pause" : tick === 26 ? "Replay" : "Play";
}
function pauseReplay() {
  clearInterval(timer);
  timer = undefined;
  play.textContent = "Play";
}
function startReplay() {
  if (cursor.value === cursor.max) cursor.value = 0;
  timer = setInterval(() => { cursor.stepUp(); drawStep(); }, slower.checked ? 1500 : 750);
  drawStep();
}
play.onclick = () => timer ? pauseReplay() : startReplay();
cursor.oninput = () => { pauseReplay(); drawStep(); };
batch.onchange = replica.onchange = () => {
  pauseReplay();
  cursor.value = Number(batch.value) - 1;
  drawStep();
};
slower.onchange = () => { if (timer) { pauseReplay(); startReplay(); } };
document.getElementById("previous").onclick = () => { cursor.stepDown(); cursor.oninput(); };
document.getElementById("advance").onclick = () => { cursor.stepUp(); cursor.oninput(); };
document.addEventListener("visibilitychange", () => { if (document.hidden && timer) pauseReplay(); });
replay.hidden = false;
drawStep();
