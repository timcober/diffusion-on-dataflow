"use strict";
{
  const get = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const stage = /^[1-8]$/.test(params.get("stage")) ? params.get("stage") : "1";
  const lane = /^[1-4]$/.test(params.get("lane")) ? params.get("lane") : "1";
  const flow = params.get("flow") === "-1" ? -1 : 1;
  get("back-galaxy").href = "index.html?" + new URLSearchParams({stage, lane, flow}) + "#galaxy";
  get("chip-name").textContent = "Stage " + stage + " · Chip " + lane;

  const tabs = [...get("tour-tabs").children];
  const grid = get("core-grid");
  const slider = get("tour-step");
  const play = get("tour-play");
  const views = ["chip-view", "core-view", "math-view"].map(get);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let core = 10;
  let output = 0;
  let timer;

  function stop() {
    clearInterval(timer);
    timer = undefined;
    play.textContent = slider.value === slider.max ? "Replay" : "Play";
  }

  function trace(path, dot, route, moving) {
    path.setAttribute("d", route);
    dot.replaceChildren();
    dot.style.display = moving ? "" : "none";
    if (!moving) return;
    const end = path.getPointAtLength(path.getTotalLength());
    dot.setAttribute("transform", "translate(" + end.x + " " + end.y + ")");
    if (dot.id === "packet") dot.setAttribute("cy", "-13");
    if (reduced.matches) return;
    const motion = document.createElementNS("http://www.w3.org/2000/svg", "animateMotion");
    dot.removeAttribute("transform");
    motion.setAttribute("path", route);
    motion.setAttribute("dur", "1.5s");
    motion.setAttribute("begin", "indefinite");
    motion.setAttribute("fill", "freeze");
    dot.append(motion);
    motion.beginElement();
  }

  for (let i = 0; i < 12; i++) {
    const button = document.createElement("button");
    button.textContent = "ABC"[Math.floor(i / 4)] + (i % 4 + 1);
    button.setAttribute("aria-label", "Core " + button.textContent);
    button.onclick = () => { core = i; seek(1); };
    grid.append(button);
  }

  const a = [2, 1, 3, 2];
  const b = [1, 3, 4, 2];
  const c = a.map((_, i) => {
    const row = i - i % 2;
    return a[row] * b[i % 2] + a[row + 1] * b[i % 2 + 2];
  });
  const matrices = [a, b, c].map((values, m) => {
    const group = get(["left-matrix", "right-matrix", "output-matrix"][m]);
    return values.map((value, i) => {
      const cell = document.createElement(m === 2 ? "button" : "span");
      cell.textContent = value;
      if (m === 2) {
        cell.setAttribute("aria-label", "Row " + (1 + Math.floor(i / 2)) + ", column " + (1 + i % 2) + ", value " + value);
        cell.onclick = () => { output = i; seek(4); };
      }
      group.append(cell);
      return cell;
    });
  });

  function multiply(step) {
    const row = output - output % 2;
    const col = output % 2;
    matrices[0].forEach((el, i) => el.classList.toggle("operand", i === row || (step === 4 && i === row + 1)));
    matrices[1].forEach((el, i) => el.classList.toggle("operand", i === col || (step === 4 && i === col + 2)));
    matrices[2].forEach((el, i) => el.setAttribute("aria-pressed", i === output));
    const first = a[row] + " × " + b[col];
    const second = a[row + 1] + " × " + b[col + 2];
    get("equation").textContent = step === 3 ? first + " = " + a[row] * b[col]
      : first + " + " + second + " = " + c[output];
  }

  function draw(step) {
    slider.value = step;
    const view = [0, 0, 1, 2, 2, 1, 0][step];
    views.forEach((v, i) => {
      const entering = v.hidden && i === view;
      v.hidden = i !== view;
      tabs[i].setAttribute("aria-pressed", i === view);
      if (entering && !reduced.matches) v.animate([{opacity:0.2, transform:"scale(.92)"}, {opacity:1, transform:"scale(1)"}], {duration:350});
    });
    const name = grid.children[core].textContent;
    const x = 100 + 90 * (core % 4);
    const y = 40 + 80 * Math.floor(core / 4);
    if (view === 0) {
      [...grid.children].forEach((btn, i) => btn.setAttribute("aria-pressed", i === core));
      const route = step === 6 ? "M" + x + " " + y + " H100 V120 H51" : "M51 120 H100 V" + y + " H" + x;
      trace(get("route"), get("packet"), route, step !== 0);
    } else if (view === 1) {
      const input = step === 2;
      [...get("units").children].forEach((unit, i) => unit.classList.toggle("lit", input ? i <= 2 : i >= 2));
      trace(get("engine-path"), get("transfer"), input ? "M65 163 V90 M117 63 H148" : "M252 63 H283 M335 90 V163", true);
    } else multiply(step);

    const steps = [
      ["Choose a Tensix core", "Select any core in this small region of the chip. The line shows an example path from external memory (DRAM) to core " + name + "."],
      ["Read · " + name, "The reader moves tiles A and B across the on-chip network into input buffers in core " + name + ". The dot represents the transfer."],
      ["Unpack · " + name, "The unpacker reads A and B from local L1 memory and loads the source registers for the matrix engine."],
      ["Start the dot product", "C shows the finished matrix. For the selected entry, multiply the first pair from the highlighted row and column. Keep this partial sum."],
      ["Accumulate", "Add the second product to the first. The destination registers hold the result. Select another output to compare the inputs."],
      ["Pack · " + name, "The packer places the computed tile C into an output buffer in local L1 memory."],
      ["Write · " + name, "The writer sends C from core " + name + " back to DRAM. A fused operation could reuse this result locally and avoid a round trip."]
    ];
    get("tour-title").textContent = steps[step][0];
    get("tour-description").textContent = steps[step][1];
    get("tour-count").textContent = step + 1 + " / 7";
    get("tour-prev").disabled = step === 0;
    get("tour-next").disabled = step === 6;
    if (step === 6) stop();
    play.textContent = timer ? "Pause" : step === 6 ? "Replay" : "Play";
  }

  function seek(step) {
    stop();
    get("tour").querySelectorAll("svg").forEach(svg => svg.unpauseAnimations());
    draw(step);
  }
  tabs.forEach((tab, i) => tab.onclick = () => seek([0, 2, 4][i]));
  slider.oninput = () => seek(Number(slider.value));
  get("tour-prev").onclick = () => seek(Number(slider.value) - 1);
  get("tour-next").onclick = () => seek(Number(slider.value) + 1);
  play.onclick = () => {
    const diagrams = get("tour").querySelectorAll("svg");
    if (timer) {
      diagrams.forEach(svg => svg.pauseAnimations());
      return stop();
    }
    diagrams.forEach(svg => svg.unpauseAnimations());
    if (slider.value === slider.max) draw(0);
    if (slider.value === "0") draw(1);
    play.textContent = "Pause";
    timer = setInterval(() => draw(Number(slider.value) + 1), 3600);
  };
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  get("tour").hidden = false;
  draw(0);
  const accumulator = get("accumulator");
  const modes = [...get("fuse-mode").children];
  function compare(fused) {
    const start = Number(accumulator.value);
    const transfers = ["Read A", "Read B", "Write C", "Read C", "Read R", "Write total"];
    modes.forEach((button, i) => button.setAttribute("aria-pressed", i === Number(fused)));
    get("traffic").replaceChildren(...transfers.map((name, i) => {
      const tile = document.createElement("span");
      tile.textContent = (name.startsWith("Read") ? "↓ " : "↑ ") + name;
      if (fused && (i === 2 || i === 3)) {
        tile.className = "skipped";
        tile.setAttribute("aria-label", name + " skipped");
      }
      return tile;
    }));
    get("initial").textContent = start;
    get("crossings").textContent = (fused ? 4 : 6) + " tile transfers";
    get("locality").textContent = fused ? "C stays local" : "C visits DRAM";
    get("sum-grid").replaceChildren(...[c, c.map(() => start), c.map(v => v + start)].map((values, i) => {
      const group = document.createElement("div");
      group.textContent = ["C", "+ R", "= Total"][i];
      const matrix = document.createElement("div");
      matrix.className = "matrix";
      for (const value of values) {
        const cell = document.createElement("span");
        cell.textContent = value;
        matrix.append(cell);
      }
      group.append(matrix);
      return group;
    }));
    get("fusion-result").textContent = fused
      ? "The total stays the same. Reusing C removes its write and its read."
      : "The first kernel writes C to DRAM. The second reads C again to add R.";
  }
  modes.forEach((button, i) => button.onclick = () => compare(i === 1));
  accumulator.oninput = () => compare(modes[1].getAttribute("aria-pressed") === "true");
  get("fusion-demo").hidden = false;
  compare(false);
}
