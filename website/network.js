"use strict";
{
  const get = id => document.getElementById(id);
  const diagram = get("neurons");
  const choices = [...get("word-choice").children];
  const inputs = [get("motion"), get("speech")];
  const weights = [[1, 4], [3, 2], [-1, 1], [1, -1]];
  let selected = 0;

  function element(tag, attributes) {
    const node = document.createElementNS(diagram.namespaceURI, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    return node;
  }
  const labels = ["Clues", "ReLU", "Scores"];
  const nodes = [];
  const edges = [];
  for (let layer = 0; layer < 3; layer++) {
    const x = 44 + 136 * layer;
    const label = element("text", {x, y:19});
    label.textContent = labels[layer];
    diagram.querySelector(".nodes").append(label);
    for (let row = 0; row < 2; row++) {
      const y = 63 + 86 * row;
      const circle = element("circle", {cx:x, cy:y, r:26});
      const number = element("text", {x, y:y + 6});
      diagram.querySelector(".nodes").append(circle, number);
      nodes.push(number);
      if (!layer) continue;
      for (let source = 0; source < 2; source++) {
        const line = element("line", {x1:x - 136, y1:63 + source * 86, x2:x, y2:y});
        diagram.querySelector(".connections").append(line);
        edges.push(line);
      }
    }
  }

  function update() {
    const [x, y] = inputs.map(el => Number(el.value));
    const hidden = weights.slice(0, 2).map(([a,b]) => Math.max(0, a*x + b*y));
    const scores = weights.slice(2).map(([a,b]) => a*hidden[0] + b*hidden[1]);
    const values = [x, y, ...hidden, ...scores];
    const move = 100 / (1 + Math.exp(scores[1] - scores[0]));
    get("motion-value").textContent = x;
    get("speech-value").textContent = y;
    nodes.forEach((node, i) => {
      node.textContent = values[i];
      node.previousElementSibling.classList.toggle("selected", i === 4 + selected);
    });
    edges.forEach((line, i) => {
      const target = Math.floor(i / 2);
      const contribution = weights[target][i % 2] * values[(target < 2 ? 0 : 2) + i % 2];
      line.style.strokeWidth = 1 + Math.min(Math.abs(contribution), 8);
      line.style.stroke = contribution < 0 ? "var(--pink)" : "var(--cyan)";
      line.style.opacity = !contribution || (target >= 2 && target !== selected + 2) ? .18 : .9;
    });
    choices.forEach((button, i) => button.setAttribute("aria-pressed", selected === i));
    get("classifier").querySelector(".odds div").style.width = move + "%";
    const percent = value => value < 0.05 ? "<0.1%" : value > 99.95 ? ">99.9%" : value.toFixed(1) + "%";
    get("prediction-text").textContent = "Move " + percent(move) + " · Speak " + percent(100 - move) +
      (scores[0] === scores[1] ? " · Tie" : "");
    get("network-math").textContent = "Hidden values " + hidden.join(" and ") + ". Score for “" +
      choices[selected].textContent + "” = " + hidden[1 - selected] + " − " + hidden[selected] +
      " = " + scores[selected] + ". Thicker lines contribute more. Pink subtracts and teal adds.";
  }
  choices.forEach((button, i) => button.onclick = () => { selected = i; update(); });
  inputs.forEach(input => input.oninput = update);
  get("reset-network").onclick = () => {
    selected = 0;
    inputs.forEach(input => input.value = input.defaultValue);
    update();
  };
  get("classifier").hidden = false;
  update();
}
