# Repository roadmap

This checklist tracks the public thesis repository. Its iterations match
the website work. Each iteration should leave a reproducible local preview.

## 1 · Portable preview

- [x] Build a standalone static site from an explicit file list.
- [x] Add project-relative links, layout and interaction checks, and a
  manual Pages deployment workflow with separate verification.
- [x] Keep measurements, operator logs and private draft exports outside
  the repository. Check the build without the original workspace.

## 2 · Prepare the first public release

- [x] Use **Diffusion on Dataflow Architectures** for the public site
  and `diffusion-on-dataflow` for the repository.
- [x] Create the public repository under [@timcober](https://github.com/timcober).
- [ ] Confirm author credit, affiliations and the thesis release date.
- [ ] Record the approved scope for code, text, figures, metrics, weights,
  examples and third-party material. Add appropriate licenses and notices.
- [ ] Add a project-specific CITATION.cff and BibTeX entry. Credit the
  original projects separately. Check author order and preferred citation.
- [x] Add [contribution guidance](CONTRIBUTING.md) for corrections,
  local verification, GitHub issues and upstream changes.
- [x] Build eight pages with a shared layout, a sentence example and
  six forwarding pages. Check project paths in a local browser.
- [ ] Verify the Pages workflow and test rollback.
- [ ] Record the old public URLs. Map each to its new destination. Keep the
  old site available until the new links work. Add a move notice where possible.

## 3 · One reproducible finding

- [x] Add an interactive roofline with illustrative values and link the
  performance question to it. Keep measured examples separate.

- [ ] Add a reviewed public result with its question, scope, controls,
  acceptance rule, limitations, hardware, precision, stack pins, workload,
  warm-up, sample count, uncertainty and evidence classification.
- [ ] Ship machine-readable measurements, units, checksums and the calculation
  used by both the thesis figure and the website. Give corrections stable IDs.
- [ ] Rebuild the figure and CSV in a clean checkout. Check each published
  value against its cited source. Verify the no-result and failed-gate cases.
- [ ] Automate link, layout, keyboard, reduced-motion and project-prefix
  browser tests in CI. Validate workflows and check deployment provenance.

## 4 · Code, models and contributions

- [ ] Add a contribution catalogue. Link exact public versions of the
  training implementation, Kachelofen and upstream primitives or patches.
  Separate experimental, verified, submitted, merged and superseded work.
- [ ] Add reproducible CPU, NVIDIA, single-chip and Galaxy recipes as
  evidence allows. Document dependencies, expected outputs and checks.
- [ ] Publish approved model cards, export validation, evaluation and
  data provenance. Link versioned external model releases. Keep checkpoints
  and large evidence archives off Pages.
- [ ] Document upstream credits, software licenses and reproducible
  environment manifests for each recipe. Test from a clean checkout.

## 5 · Thesis edition and maintenance

- [ ] Add the approved thesis PDF, accessible figures, chapter links,
  acknowledgement text and citation metadata. Check source-template rights.
- [ ] Freeze a versioned thesis edition with a matching tag, manifest,
  checksum list and changelog. Keep later corrections separate.
- [ ] Decide whether to archive a DOI and use a custom domain. Check deep
  links, permanent citations, domain ownership and archive restoration.
- [ ] Keep an entry page for the latest version and every frozen edition.
  Review upstream links and release status periodically.
