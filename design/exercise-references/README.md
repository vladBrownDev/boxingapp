# Exercise reference photos

Pose references for redrawing the app's exercises in the punch-art style
(`src/media/punches/`). These are working files, not app assets: Metro never
bundles this folder.

- `<exerciseId>-0.jpg` / `<exerciseId>-1.jpg`: the start and end frames from
  [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense).
- `manifest.json`: for every exercise in `src/data/exercises.ts`, the source
  entry, which frame shows the key pose, how close the match is
  (`close` / `near` / `none`) and what the redraw has to change.

Exercises marked `none` have no photo and are drawn from the text note alone
(or from the punch art, for the boxing moves).

Finished drawings go to `src/media/exercises/<exerciseId>.png`, 384x384, on
the card colour `#1C1C24`.
