# Summit Learning within ByteCast

Summit Learning is AeroVista’s guided learning and progress layer. Open `summit-learning/index.html` from ByteCast Home’s **Your climb** navigation or its featured card.

The connected view reads the canonical `data/journey_steps.json` and shared ByteCast v2 workflow engine. It displays unlocked next steps, incomplete checkpoints and existing journey badges. Only the existing lessons and proof rules record official ByteCast completion. Opening a link never completes a checkpoint. All nine configured journeys are selectable; Lessons using the shared engine include a contextual return link. Production currently uses Agent Days 1–10; the deployment helper retains that route instead of replacing it with GitHub main’s older episode sequence.

`practice.html` preserves the original Summit workspace, including profile, goals, local practice activities, reflection drafts and validated backup/restore. Its existing `summit-learning-workspace-v1` key is unchanged. Practice achievements are not migrated into ByteCast proof. Progress from the separate ChatGPT Site requires an explicit practice export/import because browser origins are isolated.

ByteCast progress remains local to the browser and origin. This integration does not add identity, permissions, cross-device sync or an LMS. Malformed saved workflow records stop loading without overwriting them; unavailable storage reports an error instead of claiming saved progress. Switch journeys or return to the page to refresh the selected route.

Validation: `node --test summit-learning/*.test.cjs`. Run `node scripts/sync-catalog.mjs` after catalog changes.

Production must explicitly allow the public Summit assets in nginx; do not expose the entire repository. Deployment should preserve unrelated runtime changes and retain backups of touched files and nginx configuration.
