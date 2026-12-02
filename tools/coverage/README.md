# Elseplane authored coverage

With Node.js 24 and npm, run from the repo root:

    npm --prefix tools/coverage ci --ignore-scripts --no-audit --no-fund
    npm --prefix tools/coverage run coverage

To save the report at a chosen absolute path, pass that path after `--`. Istanbul measures all six authored TypeScript modules and counts unloaded files as uncovered. Coverage runs the tracked geometry, physics and storage cases through a narrow Node test adapter, plus separate behavior cases with DOM/Three fixtures. These tests do not validate browser compatibility, real ray intersections, or GPU output. Ordinary project tests and builds are separate. The .case.mjs filenames avoid Vitest discovery.
