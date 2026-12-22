"use strict";
const plot = document.getElementById("roofline");
const controls = plot.querySelectorAll("input");
function updateRoof() {
  const [intensity, bandwidth, peak] = [...controls].map(input => {
    input.nextElementSibling.textContent = input.value;
    return Number(input.value);
  });
  const memory = intensity * bandwidth;
  const rate = Math.min(peak, memory);
  const knee = peak / bandwidth;
  const x = value => 45 + value * 4;
  const y = value => 230 - value;
  const point = plot.querySelector("circle");
  point.setAttribute("cx", x(intensity));
  point.setAttribute("cy", y(rate));
  plot.querySelector("polyline").setAttribute("points",
    "45,230 " + x(Math.min(knee, 100)) + "," + y(Math.min(peak, 100 * bandwidth)) +
    " 445," + y(Math.min(peak, 100 * bandwidth)));
  plot.querySelector("path").setAttribute("d",
    "M45 " + y(rate) + " H" + x(intensity) + " V230");
  const why = memory < peak
    ? "Memory limits throughput. Raise bandwidth or reuse data. More compute alone changes nothing."
    : memory > peak
      ? "Compute limits throughput. Raising bandwidth alone changes nothing."
      : "Both limits meet here. Raising just one leaves the bound unchanged.";
  document.getElementById("bound").textContent = rate + " TFLOP/s";
  document.getElementById("why").textContent = why;
}
plot.oninput = updateRoof;
plot.querySelector("button").onclick = () => {
  controls.forEach(input => input.value = input.defaultValue);
  updateRoof();
};
plot.hidden = false;
updateRoof();
