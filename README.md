# Diffusion on Dataflow Architectures

A research companion for a master's thesis on diffusion language models
on Tenstorrent Blackhole. The first interactive example follows activations
and gradients through an eight-stage pipeline. The second shows how four
samples fit into two rows. Explore compares two ways to fill a sentence.
The [roofline model](https://timcober.github.io/diffusion-on-dataflow/kernels.html#roof)
shows when extra compute stops helping. The Models page replays one training
step across 32 chips. The training configurator estimates weight storage and counts padding
positions. The glossary links concepts to examples. All demos are schematic.

This independent academic project is not affiliated with or endorsed by
Tenstorrent. The experimental platform is a Tenstorrent Blackhole Galaxy.

[Explore the website](https://timcober.github.io/diffusion-on-dataflow/)

This preview covers the study design. No checkpoint or measured result
is bundled.

## From the Galaxy to one number

Choose a stage and a chip on Home. Follow **Explore inside** to Kernels.
Select a Tensix core and step through the memory transfers. In Math,
choose any output entry to see its dot product. The Galaxy link restores
the selected chip, stage and direction. The diagram uses an illustrative
grid and small matrices. Its playback speed has no timing significance.

On Kernels, switch from separate operations to fusion and count which
tile transfers disappear. Set the writer to four ticks. At tick five,
the output queue is full and the compute worker holds its result.

On Models, change the clues in the toy classifier. Compare both word
scores and check the arithmetic against the core example. In the
pipeline replay, choose a microbatch and replica. Follow the highlighted
chip through the forward and backward passes.

## Finding and sharing lessons

Press `/` or choose Search to find a topic. Save topics in your browser
and use the Saved filter to return to them. Clear saved removes all
bookmarks. Select a linked glossary term for a quick definition.

On Explore, change the attention rule and select a query word to see
which positions it can read. On Reproduce, use “Link to this layout”
to share the training settings. For a link that works on another
device, use the hosted page after deployment.

## Preview

On a workstation with Python 3.10 or later and Node.js, start at the
repository root. The build uses the Python standard library.

```sh
python3 -m unittest -v
node test_buffers.cjs
for file in website/*.js; do node --check "$file" || exit 1; done
python3 build.py
```

Open `dist/index.html`. The nine pages use a shared layout. Edit the
HTML fragments in `website/` and rebuild after changes. To serve the output
on the workstation, use this optional command.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Check forward and backward traversal, the two packing layouts and the
decoder controls. Try a four-chip layout with eight pipeline stages.
Confirm the configurator flags it as unavailable. Search the glossary
for BF16 and follow the link back to the configurator. Check the
chapter links and method notes.
Repeat under a subdirectory at a narrow width.
All resources use relative paths. No third-party requests are needed.

## Release boundary

Only reviewed public material belongs anywhere in this repository,
including its history. Start with a clean repository. Review each file
before importing it. Keep raw logs, credentials, site-specific run
instructions, unpublished data and draft permissions outside this tree.

The build copies only the files named in `build.py`. It checks static HTML
links and rejects unexpected output files and common private references.
This is a check for mistakes. It cannot determine publication rights or
validate arbitrary JavaScript. Review the rendered pages and source files.

## GitHub Pages

Pull requests run the checks. To publish a reviewed revision, select
Actions → Thesis website → Run workflow on the default branch.
Only the manual default-branch run can deploy. The workflow uploads
`dist/`. It leaves the repository sources out of the Pages artifact.

The workflow sets the project URL for canonical links, social previews
and the sitemap. The local build omits these absolute URLs. Six forwarding
pages preserve old filenames and known anchors under the new site path.
Links on the former host must be updated there separately.

Verify the published project URL, subpage links, mobile layout and download
links before changing any existing public links. For rollback, restore the
last reviewed revision on the default branch and repeat the manual release.

[GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
· [Contributing](CONTRIBUTING.md) · [Repository roadmap](TODO.md)
