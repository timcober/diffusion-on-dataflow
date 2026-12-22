"use strict";
const setup = document.getElementById("setup");
const fields = setup.elements;
function configure() {
  const chips = Number(fields.chips.value);
  const pipeline = fields.strategy.value === "pipeline";
  const copies = fields.strategy.value === "replicate";
  const valid = !pipeline || chips >= 8;
  const shards = copies ? 1 : pipeline ? 8 : chips;
  const gb = Number(fields.model.value) * Number(fields.precision.value);
  const weights = document.getElementById("weights");
  weights.textContent = valid ? (gb / shards).toLocaleString("en-US", {maximumFractionDigits:5}) + " GB" : "Unavailable";
  const distribution = document.getElementById("distribution");
  if (!valid) {
    distribution.textContent = "Eight stages need at least eight chips. Choose 8, 16 or 32 chips, or change the layout.";
  } else if (chips === 1) {
    distribution.textContent = "The only chip holds the entire model.";
  } else if (copies) {
    distribution.textContent = "Each of the " + chips + " chips holds a full copy.";
  } else if (pipeline) {
    distribution.textContent = "Each stage holds one eighth of the weights. This layout fits " +
      (chips === 8 ? "one pipeline." : chips / 8 + " parallel pipelines.");
  } else {
    distribution.textContent = "Each chip stores one of " + chips + " equal shards and gathers the weights needed for the current layer.";
  }
  const link = new URL("reproduce.html", location.href);
  link.search = new URLSearchParams(new FormData(setup));
  link.hash = "configure";
  document.getElementById("share-setup").href = link.href;
  const rows = fields.packing.checked ? 2 : 4;
  document.getElementById("allocation").textContent = rows + " rows · " + (rows * 8 - 16) + " padding positions";
}
const params = new URLSearchParams(location.search);
for (const select of setup.querySelectorAll("select")) {
  const value = params.get(select.name);
  if ([...select.options].some(option => option.value === value)) select.value = value;
}
fields.packing.checked = params.get("packing") === "on";
setup.onchange = configure;
document.getElementById("defaults").onclick = () => { setup.reset(); configure(); };
setup.hidden = false;
configure();
