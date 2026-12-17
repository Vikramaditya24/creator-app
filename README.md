# Creators.app assignment

The submission consists of a GitHub repository URL and a live application URL. The visual reference is the [Assignment canvas](https://www.figma.com/design/YdyFaMZAga19l4V4gWkBpF/Assignment?node-id=0-1).

## Reviewing changes

Commits use a phase scope such as docs(phase-0) or feat(phase-1). Each phase ends with a PHASES.md entry and an annotated tag named phase-N. Keep fixes as separate commits so the reasoning and verification remain visible.

- Run `git log --oneline --decorate --reverse` for the full timeline.
- Run `git log --oneline --grep="(phase-0)"` for one phase.
- Run `git show phase-0:PHASES.md` for the audit checkpoint.
- Once phase-1 exists, run `git diff --stat phase-0..phase-1` for its file changes.

## Delivery sequence

0. Inspect source frames, map states and establish visual checks.
1. Set up Next.js and TypeScript, then compare the first email screen with Figma.
2. Implement authentication states and recovery.
3. Build creator onboarding, avatar handling and website preview.
4. Implement bookings, availability and call states.
5. Integrate data and services where needed. Document demo behavior.
6. Test responsiveness, keyboard interaction and visual fidelity.
7. Publish, verify both links in a fresh browser session and document setup.

The sequence is a project plan. The job description leaves the assignment stack and backend scope open.
