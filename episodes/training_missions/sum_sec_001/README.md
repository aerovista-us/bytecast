# SUM-SEC-001 — Application Security Fundamentals

ByteCast Training Hub / Summit Learning. Optional Skills lane; not part of the Day 1 Golden Path.

## Course intent
Teach learners to identify common browser/application security failures, reproduce their effects only in fixed synthetic fixtures, compare secure reference implementations, and verify the outcome with repeatable browser tests.

## Case Study 001
The authorized Jumper static audit supplies the learning context. Audit observations are attributed to source locations in the internal lab materials. The course does not reproduce the original application, load Jumper code, or test the production Jumper service.

## Five labs
1. iframe sandbox isolation — same-origin scripted frame versus opaque-origin sandbox.
2. Dynamic execution — eval/new Function versus explicit operation allowlist.
3. HTML injection — innerHTML versus textContent.
4. Browser storage and identity — client-controlled role versus server-enforced decision.
5. Dependency integrity — unverified local script versus integrity-checked approved fixture.

## Launch
The ByteCast course page is the learner-facing syllabus and catalog entry. The interactive fixtures run separately in the isolated SUM-SEC-001 lab on NXCore-Mini. Learners need an instructor-approved private SSH tunnel before opening http://127.0.0.1:18790/. The lab is not published or exposed to the public internet. Do not place a private Tailscale address, tunnel credential, or production target in this repository.

## Assessment
Learners run both sides of all five exercises, capture the expected observations, export the lab JSON report, and explain the risk and secure design. Instructor review is required. ByteCast catalog visibility, course-page visits, and localStorage progress do not constitute verified completion or certification.

## Boundary and ownership
- Training Hub owns the module catalog and routes learners to this pack.
- This course pack owns its syllabus and module descriptions.
- The interactive lab owns its isolated runtime, browser-local progress, and test evidence.
- No production Jumper, AVCC, identity, or other application is changed by this course registration.
- No unrestricted network testing, arbitrary payload submission, production credentials, or third-party targets are allowed.

## Validation expectations
- The manifest entries appear in all three maintained snapshots: `episodes/training_hub/data/modules.json`, `episodes/training_hub/modules.json`, and `data/catalog.json` → `training_hub_manifest`.
- Each module path resolves to this course page.
- ByteCast catalog and navigation tests pass.
- A learner with no tunnel sees an access instruction, not a false success.
- Lab completion remains explicitly self-attested until identity binding and instructor review are implemented.
