# Summit Learning — Your Climb

An AeroVista division workspace with a basecamp-to-summit route, guided next actions, learner profiles, goals, milestone badges, reflections, and resumable activity drafts.

## Run

Serve the repository root with `python -m http.server 8080`, then open `http://localhost:8080/summit-learning/`. No build step, dependencies, or external assets are required.

## Product placement

This is a **Depth / Handoff** workspace supporting Getting started and Skills. ByteCast remains the employee front door. The footer returns to the existing employee home. This source addition does not register a new mandatory episode or change the Golden Path, catalog, course records, identity, permissions, or official learning completion.

## Progress

State is stored per browser and origin under `summit-learning-workspace-v1`. Profile, route, completed activities, answers in progress, reflection drafts, notes, and last view persist when local storage is available. Each route preserves its own completed modules. A storage warning appears when persistence is unavailable. Progress settings provide JSON export and a confirmed reset.

Progress is not synchronized across devices or with an LMS. Moving from the hosted Site to GitHub Pages does not transfer browser state automatically; use Progress settings → Restore backup to move an exported backup, review its summary, and explicitly replace local progress. Avoid entering sensitive information on shared devices.

## Provenance and validation

Source recovered from the published Summit Learning Site, commit `a89c9b3154398deb2192de71f5bee5eda59ebf78`, with a relative return-to-ByteCast link added for this repository. No Site deployment configuration or credentials are included.

Previously verified in the browser: selected answer and reflection survive reload; successful completion updates progress to 20%, awards badges, and unlocks the next activity. JavaScript syntax and HTML IDs were checked again for this repository copy. Full ByteCast browser regression and mobile acceptance were not run for this source-only addition.

Manual review: create a profile, select a route, open an activity, enter an answer and note, reload and resume, complete it, review Milestones and Reflections, switch routes and return, export progress, and follow Return to ByteCast.

## Reliability update — December 4, 2026

Progress settings now validates JSON backups before a reviewed replacement. Invalid stored records are left untouched, automatic writes stop, and the original raw data can be exported for recovery. Storage failure is reported as unsaved rather than silently claiming success. Unfinished reflection, progress-update and help-question drafts save as typed and resume by reopening the same note type. The home recommendation follows profile → route → activity, with an explicit Resume action for unfinished activities.

Validation: `node --test summit-learning/progress.test.cjs` — seven regression tests passed. Inline JavaScript syntax passed. Browser/mobile regression has not been rerun for this update. The original launch browser checks are historical evidence only. No backend synchronization or official course completion is added. Multi-tab concurrent editing remains unsupported; keep one editing tab open per device.
