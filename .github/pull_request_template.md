<!--
Keep this short. The point is that a reviewer can tell what changed and why without
reading the diff first.
-->

## What & why

<!-- One or two sentences. Link the issue: "Closes #NN". -->

Closes #

## Notes for the reviewer

<!-- Anything non-obvious: a trade-off you made, an approach you rejected, a thing you'd
like a second opinion on. Delete if there's nothing. -->

## Definition of Done

<!-- CI runs all four gates automatically — tick these to confirm you ran them locally too,
and that the non-automatable parts are handled. -->

- [ ] `npm run lint` · `typecheck` · `test` · `build` green
- [ ] New behaviour has tests
- [ ] Docs updated if a contract or public API changed
- [ ] Follows the two-tier component contract (see `CONTRIBUTING.md`)
