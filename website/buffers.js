"use strict";

// Workers hold completed tiles until the next queue has space.
function simulateTiles(durations) {
  const waiting = [[], []];
  const workers = [null, null, null];
  const frames = [];
  let next = 1;
  let done = 0;
  while (true) {
    for (let i = 2; i >= 0; i--) {
      const job = workers[i];
      if (job && job.remaining === 0) {
        if (i === 2) done++;
        else if (waiting[i].length < 2) waiting[i].push(job.tile);
        else continue;
        workers[i] = null;
      }
      if (!workers[i]) {
        const tile = i ? waiting[i - 1].shift() : next <= 8 ? next++ : null;
        if (tile) workers[i] = {tile, remaining:durations[i]};
      }
    }
    // A worker that was idle can take a tile just delivered on this boundary.
    for (let i = 1; i < 3; i++) {
      if (!workers[i] && waiting[i - 1].length) {
        workers[i] = {tile:waiting[i - 1].shift(), remaining:durations[i]};
      }
    }
    frames.push({done, queues:waiting.map(q => q.slice()), workers:workers.map(w => w && {...w})});
    if (done === 8) return frames;
    for (const job of workers) if (job && job.remaining) job.remaining--;
  }
}

if (typeof document === "undefined") {
  module.exports = {simulateTiles};
} else {
  const get = id => document.getElementById(id);
  const fields = [...get("buffers-demo").querySelectorAll("select")];
  const board = get("worker-board");
  const tick = get("buffer-tick");
  const play = get("buffer-play");
  let frames;
  let timer;

  function stop() {
    clearInterval(timer);
    timer = undefined;
    play.textContent = tick.value === tick.max ? "Replay" : "Play";
  }

  function draw() {
    const {workers, queues, done} = frames[Number(tick.value)];
    workers.forEach((job, i) => {
      const cell = board.children[2 * i].querySelector("span");
      cell.className = !job ? "idle" : job.remaining ? "working" : "blocked";
      cell.textContent = !job ? "Idle" : "T" + job.tile + (job.remaining ? " · " + job.remaining + " left" : " · held");
    });
    queues.forEach((queue, i) => {
      board.children[2 * i + 1].querySelectorAll("span").forEach((cell, j) => {
        cell.textContent = queue[j] ? "T" + queue[j] : "Empty";
        cell.classList.toggle("occupied", Boolean(queue[j]));
      });
    });
    get("tick-count").textContent = tick.value + " / " + tick.max;
    get("finished").textContent = done + " of 8 written";
    let note = "Each T is one tile. The countdown gives the ticks left on that worker.";
    if (done === 8) note = "All tiles reached memory in " + tick.max + " ticks. With one tick per worker, the same batch takes 10 ticks.";
    else if (workers[1]?.remaining === 0) note = "The output queue is full. Compute holds its result until the writer frees a slot.";
    else if (workers[0]?.remaining === 0) note = "The input queue is full. The reader must wait for compute.";
    else if (!workers[1] && workers[0]) note = "Compute has no input yet. It waits for the reader.";
    else if (!workers[0] && !workers[1]) note = "Compute has finished. The writer is draining the remaining tiles.";
    get("buffer-note").textContent = note;
    get("buffer-prev").disabled = tick.value === "0";
    get("buffer-next").disabled = tick.value === tick.max;
    if (tick.value === tick.max) stop();
  }

  function reset() {
    frames = simulateTiles(fields.map(field => Number(field.value)));
    tick.max = frames.length - 1;
    tick.value = 0;
    stop();
    draw();
  }
  for (const field of fields) {
    for (let i = 1; i <= 4; i++) field.add(new Option(i === 1 ? "1 tick" : i + " ticks", i));
    field.onchange = reset;
  }
  play.onclick = () => {
    if (timer) return stop();
    if (tick.value === tick.max) tick.value = 0;
    play.textContent = "Pause";
    draw();
    timer = setInterval(() => { tick.stepUp(); draw(); }, 750);
  };
  tick.oninput = () => { stop(); draw(); };
  get("buffer-prev").onclick = () => { tick.stepDown(); tick.oninput(); };
  get("buffer-next").onclick = () => { tick.stepUp(); tick.oninput(); };
  get("buffer-reset").onclick = () => { fields.forEach(f => f.value = 1); reset(); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  get("buffers-demo").hidden = false;
  reset();
}
