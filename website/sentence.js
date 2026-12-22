"use strict";
const sentence = document.getElementById("sentence");
const slider = document.getElementById("round");
const words = "A small robot learns to predict missing words.".split(" ");
const layouts = [[1, 3, 1, 2, 4, 3, 2, 4], [1, 2, 3, 4, 5, 6, 7, 8]];
let order = layouts[0];
function drawWords() {
  const round = Number(slider.value);
  document.getElementById("number").textContent = round + " of " + slider.max;
  document.getElementById("words").replaceChildren(...words.map((word, i) => {
    const cell = document.createElement("span");
    cell.textContent = order[i] <= round ? word : "•••";
    if (order[i] > round) {
      cell.className = "masked";
      cell.setAttribute("aria-label", "Missing token");
    }
    if (order[i] === round) cell.className = "revealed";
    return cell;
  }));
}
slider.disabled = false;
slider.oninput = drawWords;
const chooser = sentence.querySelector(".switch");
chooser.hidden = false;
[...chooser.children].forEach((button, index) => {
  button.onclick = () => {
    for (const other of chooser.children) other.setAttribute("aria-pressed", other === button);
    order = layouts[index];
    slider.max = Math.max(...order);
    drawWords();
  };
});
drawWords();
