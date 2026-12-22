# Contributing to Diffusion on Dataflow Architectures

## Report a correction

[Open an issue](https://github.com/timcober/diffusion-on-dataflow/issues).
Include the page URL
and section, the current wording, the proposed correction and a public
source. For a numerical error, include the units, calculation and release
version. For a display issue, include the browser and viewport size.
Remove private details from screenshots and logs.

## Propose a change

Keep each pull request focused on one correction or example. Edit the
fragments in `website/` and the shared `layout.html`. The build generates
the navigation and chapter links. Keep existing section IDs stable.
If a section moves, update the forwarding map and tests in the same change.

Run these checks at the repository root on the workstation.

```sh
python3 -m unittest -v
node test_buffers.cjs
for file in website/*.js; do node --check "$file" || exit 1; done
python3 build.py
```

Open `dist/index.html`. Follow the changed links on desktop and at a
narrow width. Use Tab, Enter and Escape to check the menu. Test examples
with the keyboard. Describe the checks in the pull request. Leave the
generated directory out of the commit.

Label illustrations clearly. For measured results, include a public
record with the workload, versions, controls, units and limitations.
Check permission to share each new file. Give the source and license
for reused material. Keep private records out of issues and commits.

Send changes to an external framework or runtime to the project that
maintains it. Link its public issue, patch or release here. Distinguish
a proposed change from one that has shipped.
