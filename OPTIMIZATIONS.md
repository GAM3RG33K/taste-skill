# OPTIMIZATIONS

This is a local fork of [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) v2.6 (MIT, see `LICENSE`),
with the checker made lighter for everyday use. Nothing was removed from the kit: every asset, check and reference
is still here; the changes only add a light run and document it.

## Changes

1. **`--lite` preset in `consistency.mjs`** (`skills/taste-skill/scripts/consistency.mjs`)
   One flag for the lightest useful run:

   ```
   node skills/taste-skill/scripts/consistency.mjs index.html --lite
   ```

   It is sugar for: two widths (`1440` desktop and `390` phone), `--quick`, `--no-sweep`, `--no-narrow`,
   `--no-slow`, `--no-reduced`, `--no-hidden`, `--no-gl-fallback`, and every extra module off except the page's own
   pixel checks (`visuals` and `address`): `rhythm`, `rules`, `motion`, `finish`, `pictures2`, `phone2`, `basics`,
   `area`, `motion-hooks`, `story`, `choices`, `study`, `screens`, `slips`.
   Every skipped check is listed in the report as `notChecked`, so a light run never claims a check it did not do.
   Flags still compose: `--lite --widths 1440,768` adds the tablet width, `--lite --no-visuals` goes lighter still,
   and an explicit `--widths` or `--narrow` written by the user wins over the preset.
2. **`tests/lite.mjs`**: checks `--lite` walks exactly 1440 and 390, names the skipped modules, and that an explicit
   `--widths` wins. Run it with `node tests/lite.mjs`.
3. **`references/kit.md`**: the between-gate command is now `--lite` (it was `--quick --widths 1440,390`), with the
   skipped checks named.

## Measured (this machine, `assets/starter.html`)

| Run | Wall time |
|---|---|
| `--lite` | 55 s |
| `--quick` (all widths, all modules, no reload passes) | 361 s |

The default (no flags) run does still more (all widths, all modules, the sweep and every reload pass) and was not
measured here; the checker's own deadline for it is 20 minutes (6 with `--quick`).

## Not changed

- No assets, references or checks were deleted, and the full check is untouched: without `--lite` the checker runs
  exactly as upstream.
- The `--no-<module>` flags and `--quick` behave as before; `--lite` only pushes the flags a user would have typed.
