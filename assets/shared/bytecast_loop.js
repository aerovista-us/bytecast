(() => {
  // Contextual return belongs to the learning shell, not individual lessons.
  const engineScript = document.currentScript;
  if (engineScript && new URL(location.href).searchParams.get("from") === "summit") {
    const addReturn = () => { const script = document.createElement("script"); script.src = new URL("summit-return.js", engineScript.src).href; document.body.append(script); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addReturn, {once:true}); else addReturn();
  }
  const WORKFLOW_V1_KEY = "bytecast.workflow.v1";
  const WORKFLOW_V2_BASE_KEY = "bytecast.workflow.v2";
  const BADGES_KEY = "bytecast.badges.v1";
  const ANALYTICS_ONCE_PREFIX = "bc.loop.analytics.once.";
  const ACTIVE_JOURNEY_KEY = "bytecast.journey.active";
  const LEGACY_ACTIVE_JOURNEY_KEY = "bytecast.journey.active.v1";
  const MIGRATED_GLOBAL_V2_KEY = "bytecast.workflow.v2.migrated_to_per_journey.v1";
  const LOOP_ENGINE_VERSION = "bytecast_loop_v2";

  /** Dated workstreams appended to proof exports; schema: docs/proof_bundle_v1.schema.json */
  const DEFAULT_PROOF_BUNDLE_PROJECTS = [
    {
      id: "bytecast-onboarding-v1",
      title: "Bytecast onboarding",
      kind: "onboarding",
      summary: "TR-001A foundations through proof bundle export and day-1 spine",
      startDate: "2026-03-20",
      targetDate: "2026-04-15",
      milestones: [
        { label: "Day 1 foundations step complete", due: "2026-03-25", done: false },
        { label: "First proof bundle export reviewed", due: "2026-03-28", done: false },
        { label: "Golden path day 2 track started", due: "2026-04-05", done: false },
      ],
    },
    {
      id: "collab-known-issues-q1",
      title: "Collaborating on fixing known issues",
      kind: "collaboration",
      summary: "Shared triage + patches for audit findings (e.g. glitch_bitch, proof schema)",
      startDate: "2026-03-24",
      targetDate: "2026-04-30",
      milestones: [
        { label: "Issue list agreed and prioritized", due: "2026-03-26", done: false },
        { label: "Import/export fixtures documented", due: "2026-03-27", done: true },
        { label: "Hardening pass scheduled", due: "2026-04-10", done: false },
      ],
    },
  ];

  function surfaceName() {
    try {
      const mode = document?.body?.dataset?.appMode;
      if (mode) return String(mode);
    } catch {
      // ignore
    }
    try {
      const p = String(location?.pathname || "").toLowerCase();
      if (p.endsWith("/seed_bytecast.html")) return "playlist";
      if (p.endsWith("/bytecast/index.html")) return "workspace";
      if (p.endsWith("/bytecast/")) return "workspace";
      if (p.includes("/training_hub/")) return "training_hub";
      if (p.includes("/seed_builder_studio/seed_orchard_ui/")) return "seed_orchard";
      if (p.includes("/seed_builder_studio/")) return "seed_builder";
      if (p.includes("/episodes/")) return "episode";
      if (p.includes("/training_missions/")) return "training_mission";
      if (p.includes("/aerovista_offer_pack/")) return "offer_pack";
      if (p.includes("/docs/")) return "docs";
      return "unknown";
    } catch {
      return "unknown";
    }
  }

  function safeJsonParse(raw, fallback) {
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function defaultV1() {
    return {
      cycle: 1,
      abilityLevel: 0,
      bytecast: { listen: false, slide: false, interact: false },
      trainingDone: false,
      seedDone: false,
      updatedAt: "",
    };
  }

  function defaultV2() {
    return {
      schema: "bytecast-workflow-v2",
      cycle: 1,
      abilityLevel: 0,
      steps: {},
      updatedAt: "",
      migratedFrom: "",
    };
  }

  function normalizeV1(parsed) {
    const fallback = defaultV1();
    const p = parsed && typeof parsed === "object" ? parsed : {};
    const bytecast = p.bytecast && typeof p.bytecast === "object" ? p.bytecast : {};
    const legacyDone = Boolean(p.bytecastDone);
    return {
      ...fallback,
      ...p,
      cycle: Number.isFinite(Number(p.cycle)) ? Math.max(1, Number(p.cycle)) : 1,
      abilityLevel: Number.isFinite(Number(p.abilityLevel)) ? Math.max(0, Number(p.abilityLevel)) : 0,
      bytecast: {
        listen: legacyDone || Boolean(bytecast.listen),
        slide: legacyDone || Boolean(bytecast.slide),
        interact: legacyDone || Boolean(bytecast.interact),
      },
      trainingDone: Boolean(p.trainingDone),
      seedDone: Boolean(p.seedDone),
      updatedAt: typeof p.updatedAt === "string" ? p.updatedAt : "",
    };
  }

  function normalizeV2(parsed) {
    const fallback = defaultV2();
    const p = parsed && typeof parsed === "object" ? parsed : {};
    const steps = p.steps && typeof p.steps === "object" ? p.steps : {};
    return {
      ...fallback,
      ...p,
      cycle: Number.isFinite(Number(p.cycle)) ? Math.max(1, Number(p.cycle)) : 1,
      abilityLevel: Number.isFinite(Number(p.abilityLevel)) ? Math.max(0, Number(p.abilityLevel)) : 0,
      steps,
      updatedAt: typeof p.updatedAt === "string" ? p.updatedAt : "",
      migratedFrom: typeof p.migratedFrom === "string" ? p.migratedFrom : "",
    };
  }

  function loadBadges() {
    try {
      const raw = localStorage.getItem(BADGES_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function analyticsEnabled() {
    try {
      if (location.protocol === "file:") return false;
    } catch {
      // ignore
    }
    const um = window.umami;
    return Boolean(um && (typeof um === "function" || typeof um.track === "function"));
  }

  function track(eventName, data) {
    if (!analyticsEnabled()) return;
    const um = window.umami;
    const payload = data && typeof data === "object"
      ? {
        version: LOOP_ENGINE_VERSION,
        surface: surfaceName(),
        ...data,
      }
      : data;
    try {
      if (um && typeof um.track === "function") {
        um.track(eventName, payload);
        return;
      }
      if (typeof um === "function") {
        um(eventName, payload);
      }
    } catch {
      // ignore
    }
  }

  function trackOnce(key, eventName, data) {
    if (!analyticsEnabled()) return;
    try {
      const k = `${ANALYTICS_ONCE_PREFIX}${key}`;
      if (sessionStorage.getItem(k)) return;
      sessionStorage.setItem(k, "1");
    } catch {
      // ignore
    }
    track(eventName, data);
  }

  function saveBadges(badges) {
    try {
      localStorage.setItem(BADGES_KEY, JSON.stringify(badges));
    } catch {
      // ignore
    }
  }

  function mintBadge(id, label, meta = {}) {
    const badges = loadBadges();
    if (badges.some((b) => b && b.id === id)) return false;
    badges.unshift({ id, label, issuedAt: new Date().toISOString(), meta });
    saveBadges(badges.slice(0, 50));
    track("badge_minted", { journeyId: String(meta?.journeyId || getActiveJourneyId() || "p1_golden_path"), badgeId: id, label, meta });
    return true;
  }

  function badgeHas(id) {
    return loadBadges().some((b) => b && b.id === id);
  }

  function setStepDoneV2(wf2, stepId, meta = {}) {
    const steps = wf2.steps && typeof wf2.steps === "object" ? wf2.steps : {};
    const now = new Date().toISOString();
    const prev = steps[stepId] && typeof steps[stepId] === "object" ? steps[stepId] : {};
    steps[stepId] = {
      ...prev,
      done: true,
      doneAt: prev.doneAt || now,
      updatedAt: now,
      meta: { ...(prev.meta || {}), ...(meta || {}) },
    };
    wf2.steps = steps;
    wf2.updatedAt = now;
    return wf2;
  }

  function isStepDone(wf2, stepId) {
    const steps = wf2?.steps;
    const s = steps && typeof steps === "object" ? steps[stepId] : null;
    return Boolean(s && typeof s === "object" && s.done);
  }

  function readStepMeta(wf2, stepId) {
    const steps = wf2?.steps && typeof wf2.steps === "object" ? wf2.steps : null;
    const s = steps ? steps[stepId] : null;
    const meta = s && typeof s.meta === "object" ? s.meta : {};
    return meta;
  }

  function metaFieldMissing(meta, fieldName) {
    const v = meta?.[fieldName];
    if (v == null) return true;
    if (typeof v === "string") return v.trim().length === 0;
    if (typeof v === "boolean") return v !== true;
    if (typeof v === "number") return !Number.isFinite(v);
    return false;
  }

  function proofMetaOk(wf2, stepId, fields) {
    const fieldList = Array.isArray(fields) ? fields : [];
    if (!fieldList.length) return { ok: true, missing: [] };
    const meta = readStepMeta(wf2, stepId);
    const missing = fieldList.filter((f) => metaFieldMissing(meta, f));
    return { ok: missing.length === 0, missing };
  }

  function buildProofBundle(journeyId) {
    const id = String(journeyId || "").trim() || getActiveJourneyId() || "p1_golden_path";
    const wf2 = loadWorkflowV2(id);
    return {
      schema: "bytecast-proof-bundle-v1",
      exportedAt: new Date().toISOString(),
      journeyId: id,
      workflow: wf2,
      badges: loadBadges(),
      projects: DEFAULT_PROOF_BUNDLE_PROJECTS,
    };
  }

  function migrateV1ToV2(v1) {
    const wf2 = defaultV2();
    wf2.cycle = v1.cycle;
    wf2.abilityLevel = v1.abilityLevel;
    wf2.migratedFrom = "v1";
    wf2.updatedAt = v1.updatedAt || new Date().toISOString();

    const bc = v1.bytecast || {};
    if (bc.listen) setStepDoneV2(wf2, "ep001_listen");
    if (bc.slide) setStepDoneV2(wf2, "ep001_slide");
    if (bc.interact) setStepDoneV2(wf2, "ep001_engage");
    if (bc.listen && bc.slide && bc.interact) setStepDoneV2(wf2, "ep001_gates");
    if (v1.trainingDone) setStepDoneV2(wf2, "tr001a_day1_foundations");
    if (v1.seedDone) setStepDoneV2(wf2, "seed_export_v1");
    if (badgeHas("p1_golden_path_v1")) setStepDoneV2(wf2, "badge_p1_golden_path_v1");

    return wf2;
  }

  function loadWorkflowV1() {
    const fallback = defaultV1();
    try {
      const raw = localStorage.getItem(WORKFLOW_V1_KEY);
      if (!raw) return fallback;
      return normalizeV1(JSON.parse(raw));
    } catch {
      return fallback;
    }
  }

  function saveWorkflowV1(v1) {
    try {
      localStorage.setItem(WORKFLOW_V1_KEY, JSON.stringify(v1));
    } catch {
      // ignore
    }
  }

  function workflowV2KeyForJourney(journeyId) {
    const id = String(journeyId || "").trim();
    if (!id) return WORKFLOW_V2_BASE_KEY;
    return `${WORKFLOW_V2_BASE_KEY}.${id}`;
  }

  function getActiveJourneyId() {
    try {
      const id = localStorage.getItem(ACTIVE_JOURNEY_KEY);
      if (id) return id;
      const legacy = localStorage.getItem(LEGACY_ACTIVE_JOURNEY_KEY);
      if (legacy) {
        localStorage.setItem(ACTIVE_JOURNEY_KEY, legacy);
        return legacy;
      }
    } catch {
      // ignore
    }
    return "";
  }

  function setActiveJourneyId(journeyId) {
    const id = String(journeyId || "").trim();
    if (!id) return;
    try { localStorage.setItem(ACTIVE_JOURNEY_KEY, id); } catch {}
  }

  function loadWorkflowV2(journeyId = "") {
    const fallback = defaultV2();
    try {
      const key = workflowV2KeyForJourney(journeyId);
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return normalizeV2(JSON.parse(raw));
    } catch {
      return fallback;
    }
  }

  function saveWorkflowV2(v2, journeyId = "") {
    try {
      const key = workflowV2KeyForJourney(journeyId);
      localStorage.setItem(key, JSON.stringify(v2));
    } catch {
      // ignore
    }
  }

  function ensureWorkflowV2(journeyId = "") {
    const id = String(journeyId || "").trim() || getActiveJourneyId() || "p1_golden_path";
    if (id) setActiveJourneyId(id);

    const targetKey = workflowV2KeyForJourney(id);
    const v2Raw = (() => {
      try {
        return localStorage.getItem(targetKey);
      } catch {
        return "";
      }
    })();

    if (v2Raw) {
      const wf2 = loadWorkflowV2(id);
      const v1 = loadWorkflowV1();
      let changed = false;
      // Only reconcile legacy v1 fields into the canonical onboarding journey.
      if (id === "p1_golden_path") {
        const bc = v1.bytecast || {};
        if (bc.listen && !isStepDone(wf2, "ep001_listen")) { setStepDoneV2(wf2, "ep001_listen"); changed = true; }
        if (bc.slide && !isStepDone(wf2, "ep001_slide")) { setStepDoneV2(wf2, "ep001_slide"); changed = true; }
        if (bc.interact && !isStepDone(wf2, "ep001_engage")) { setStepDoneV2(wf2, "ep001_engage"); changed = true; }
        if (bc.listen && bc.slide && bc.interact && !isStepDone(wf2, "ep001_gates")) { setStepDoneV2(wf2, "ep001_gates"); changed = true; }
        if (v1.trainingDone && !isStepDone(wf2, "tr001a_day1_foundations")) { setStepDoneV2(wf2, "tr001a_day1_foundations"); changed = true; }
        if (isStepDone(wf2, "tr001_golden_path") && !isStepDone(wf2, "tr001a_day1_foundations")) { setStepDoneV2(wf2, "tr001a_day1_foundations"); changed = true; }
        if (v1.seedDone && !isStepDone(wf2, "seed_export_v1")) { setStepDoneV2(wf2, "seed_export_v1"); changed = true; }
        if (badgeHas("p1_golden_path_v1") && !isStepDone(wf2, "badge_p1_golden_path_v1")) { setStepDoneV2(wf2, "badge_p1_golden_path_v1"); changed = true; }
      }
      if (changed) {
        wf2.migratedFrom = wf2.migratedFrom || "v1-reconcile";
        saveWorkflowV2(wf2, id);
      }
      return wf2;
    }

    // Migration: if legacy global workflow exists, copy into the default onboarding journey once.
    const shouldMigrateGlobal = (() => {
      try { return !localStorage.getItem(MIGRATED_GLOBAL_V2_KEY); } catch { return true; }
    })();
    if (shouldMigrateGlobal && id === "p1_golden_path") {
      const legacyGlobalRaw = (() => {
        try { return localStorage.getItem(WORKFLOW_V2_BASE_KEY); } catch { return ""; }
      })();
      if (legacyGlobalRaw) {
        try {
          const migrated = normalizeV2(JSON.parse(legacyGlobalRaw));
          migrated.migratedFrom = migrated.migratedFrom || "v2-global";
          saveWorkflowV2(migrated, id);
          try { localStorage.setItem(MIGRATED_GLOBAL_V2_KEY, new Date().toISOString()); } catch {}
          return migrated;
        } catch {
          // ignore
        }
      }
    }

    const v1 = loadWorkflowV1();
    const migrated = migrateV1ToV2(v1);
    migrated.migratedFrom = migrated.migratedFrom || "v1";
    saveWorkflowV2(migrated, id);
    return migrated;
  }

  function setLegacyFromStepId(stepId, v1, meta = {}) {
    const now = new Date().toISOString();
    const out = { ...defaultV1(), ...v1 };
    out.bytecast = out.bytecast && typeof out.bytecast === "object" ? out.bytecast : { listen: false, slide: false, interact: false };

    if (stepId === "ep001_listen") out.bytecast.listen = true;
    if (stepId === "ep001_slide") out.bytecast.slide = true;
    if (stepId === "ep001_engage") out.bytecast.interact = true;
    if (stepId === "ep001_gates") out.bytecast = { listen: true, slide: true, interact: true };
    if (stepId === "tr001a_day1_foundations" || stepId === "tr001_golden_path") out.trainingDone = true;
    if (stepId === "seed_export_v1") out.seedDone = true;
    if (stepId === "badge_p1_golden_path_v1") {
      // no v1 field for badge; keep in badges store
      void meta;
    }

    out.updatedAt = now;
    return out;
  }

  function markStepDone(stepId, meta = {}) {
    const journeyId = String(meta?.journeyId || "").trim() || getActiveJourneyId() || "p1_golden_path";
    const wf2 = ensureWorkflowV2(journeyId);
    setStepDoneV2(wf2, stepId, meta);

    // Aggregate helpers (keep journey config simple).
    if (stepId === "ep001_listen" || stepId === "ep001_slide" || stepId === "ep001_engage") {
      const ok = isStepDone(wf2, "ep001_listen") && isStepDone(wf2, "ep001_slide") && isStepDone(wf2, "ep001_engage");
      if (ok) setStepDoneV2(wf2, "ep001_gates");
    }
    if (stepId === "ep002_listen" || stepId === "ep002_slide" || stepId === "ep002_engage") {
      const ok2 = isStepDone(wf2, "ep002_listen") && isStepDone(wf2, "ep002_slide") && isStepDone(wf2, "ep002_engage");
      if (ok2) setStepDoneV2(wf2, "ep002_gates");
    }
    if (stepId === "ep003_listen" || stepId === "ep003_slide" || stepId === "ep003_engage") {
      const ok3 = isStepDone(wf2, "ep003_listen") && isStepDone(wf2, "ep003_slide") && isStepDone(wf2, "ep003_engage");
      if (ok3) setStepDoneV2(wf2, "ep003_gates");
    }
    if (stepId === "ep004_listen" || stepId === "ep004_slide" || stepId === "ep004_engage") {
      const ok4 = isStepDone(wf2, "ep004_listen") && isStepDone(wf2, "ep004_slide") && isStepDone(wf2, "ep004_engage");
      if (ok4) setStepDoneV2(wf2, "ep004_gates");
    }
    saveWorkflowV2(wf2, journeyId);

    // Keep v1 compatible for existing packs.
    const v1 = loadWorkflowV1();
    const nextV1 = setLegacyFromStepId(stepId, v1, meta);
    saveWorkflowV1(nextV1);

    track("step_done", { journeyId, stepId, meta, doneAt: wf2.steps?.[stepId]?.doneAt || "" });
    return { wf1: nextV1, wf2 };
  }

  async function loadJson(url) {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return res.json();
  }

  function findRootUrl() {
    try {
      const href = String(location.href || "");
      const path = String(location.pathname || "");
      const marker = "/bytecast/";
      const idx = path.toLowerCase().lastIndexOf(marker);
      if (idx >= 0) {
        const rootPath = path.slice(0, idx + marker.length);
        return new URL(rootPath, href).toString();
      }
      // Fallback: infer root by known top-level folders (works for local server and nested hosting).
      const known = new Set([
        "episodes",
        "summit-learning",
        "training_hub",
        "seed_builder_studio",
        "aerovista_offer_pack",
        "docs",
        "assets",
        "data",
        "template",
        "full_seed_starter",
        "lift_lab_bytecast_bundle",
        "vendor",
      ]);
      const parts = path.split("/").filter(Boolean);
      const hitIdx = parts.findIndex((p) => known.has(String(p || "").toLowerCase()));
      if (hitIdx >= 0) {
        const prefix = parts.slice(0, hitIdx).join("/");
        const rootPath = `/${prefix ? `${prefix}/` : ""}`;
        return new URL(rootPath, href).toString();
      }
      // Last resort: directory of current page.
      return new URL("./", href).toString();
    } catch {
      return "./";
    }
  }

  function resolveFromRoot(relPath) {
    const root = findRootUrl();
    const clean = String(relPath || "").replace(/^\/+/, "");
    try {
      return new URL(clean, root).toString();
    } catch {
      return clean;
    }
  }

  // Resume href contract:
  // - Stored as ByteCast-root relative (no scheme/host, no leading '/').
  // - Must point under /episodes/ only.
  // - Absolute URLs must be same-origin http(s).
  // - Invalid values normalize to "" and callers should clear stored resume keys.
  function normalizeHref(href) {
    const raw = String(href || "").trim();
    if (!raw) return "";
    try {
      // Resolve relative refs against current location first.
      const url = new URL(raw, String(location.href || ""));
      const proto = String(url.protocol || "").toLowerCase();
      // Reject non-web schemes and non-origin contexts.
      if (proto !== "http:" && proto !== "https:") return "";
      if (url.origin && url.origin !== location.origin) return "";

      const path = String(url.pathname || "");
      const marker = "/bytecast/";
      const idx = path.toLowerCase().lastIndexOf(marker);
      const hash = String(url.hash || "");
      const afterPath = idx >= 0 ? path.slice(idx + marker.length) : path.replace(/^\/+/, "");

      // Resume pointers are episode-only. If the path doesn't contain /episodes/, drop it.
      const parts = afterPath.split("/").filter(Boolean);
      const epIdx = parts.map((p) => String(p).toLowerCase()).lastIndexOf("episodes");
      if (epIdx < 0) return "";

      const after = parts.slice(epIdx).join("/");
      return `${after}${hash}`.replace(/^\/+/, "");
    } catch {
      // Best-effort normalization for non-URL inputs.
      const s = raw.toLowerCase();
      if (s.startsWith("about:") || s.startsWith("file:") || s.startsWith("//")) return "";
      const cleaned = raw
        .replace(/^[a-z]+:\/\/[^/]+/i, "")
        .replace(/^\/+/, "")
        .replace(/^\.\//, "");
      if (!/^episodes\//i.test(cleaned)) return "";
      return cleaned;
    }
  }

  function getJourneyById(config, journeyId) {
    const journeys = Array.isArray(config?.journeys) ? config.journeys : [];
    return journeys.find((j) => j && j.id === journeyId) || null;
  }

  function getStepById(journey, stepId) {
    const steps = Array.isArray(journey?.steps) ? journey.steps : [];
    return steps.find((s) => s && s.id === stepId) || null;
  }

  function completionFromRule(rule, wf2) {
    const r = rule && typeof rule === "object" ? rule : null;
    if (!r || !r.type) return null;
    if (r.type === "step_done") return Boolean(isStepDone(wf2, r.id));
    if (r.type === "steps_all") return Array.isArray(r.ids) && r.ids.every((id) => isStepDone(wf2, id));
    if (r.type === "steps_any") return Array.isArray(r.ids) && r.ids.some((id) => isStepDone(wf2, id));
    if (r.type === "badge_has") return Boolean(r.badge_id) && badgeHas(r.badge_id);
    return null;
  }

  function isStepComplete(journey, step, wf2) {
    if (!step) return false;
    const direct = completionFromRule(step.complete_when, wf2);
    if (typeof direct === "boolean") return direct;
    return isStepDone(wf2, step.id);
  }

  function isStepUnlocked(journey, step, wf2) {
    const deps = Array.isArray(step?.depends_on) ? step.depends_on : [];
    if (deps.length) {
      const depsOk = deps.every((depId) => {
        const dep = getStepById(journey, depId);
        return dep ? isStepComplete(journey, dep, wf2) : isStepDone(wf2, depId);
      });
      if (!depsOk) return false;
    }
    const ur = Array.isArray(step?.unlock_requires) ? step.unlock_requires : [];
    for (let i = 0; i < ur.length; i += 1) {
      const req = ur[i];
      if (!req || typeof req !== "object") continue;
      const sid = String(req.stepId || "").trim();
      if (!sid) continue;
      const mf = Array.isArray(req.meta_fields) ? req.meta_fields : [];
      if (!mf.length) continue;
      const pr = proofMetaOk(wf2, sid, mf);
      if (!pr.ok) return false;
    }
    return true;
  }

  function sortSteps(steps) {
    const list = Array.isArray(steps) ? steps : [];
    const keyed = list.map((step, index) => ({ step, index }));
    const toNum = (v) => {
      const n = Number(v);
      return Number.isFinite(n) ? n : 1e9;
    };
    keyed.sort((a, b) => {
      const ao = toNum(a.step?.order);
      const bo = toNum(b.step?.order);
      return (ao - bo) || (a.index - b.index);
    });
    return keyed.map((x) => x.step);
  }

  function getNextStep(journey, wf2) {
    const steps = Array.isArray(journey?.steps) ? journey.steps : [];
    const sorted = sortSteps(steps);
    for (const step of sorted) {
      if (!step) continue;
      if (!isStepUnlocked(journey, step, wf2)) continue;
      if (!isStepComplete(journey, step, wf2)) return step;
    }
    // If everything is complete, return last step if present.
    return sorted.length ? sorted[sorted.length - 1] : null;
  }

  function ensureJourneyBadges(journey, wf2) {
    const badges = Array.isArray(journey?.badges) ? journey.badges : [];
    const steps = Array.isArray(journey?.steps) ? journey.steps : [];
    let minted = 0;
    let marked = 0;

    function markStep(stepId) {
      if (!stepId) return;
      if (!isStepDone(wf2, stepId)) {
        setStepDoneV2(wf2, stepId);
        marked += 1;
      }
    }

    function proofOk(stepId, requiredFields) {
      return proofMetaOk(wf2, stepId, requiredFields);
    }

    for (const b of badges) {
      if (!b || !b.id) continue;
      const already = badgeHas(b.id);
      const req = Array.isArray(b.requires) ? b.requires : [];
      const okSteps = req.length ? req.every((stepId) => {
        const step = steps.find((s) => s && s.id === stepId) || null;
        return step ? isStepComplete(journey, step, wf2) : isStepDone(wf2, stepId);
      }) : false;

      const minProof = b.minProof && typeof b.minProof === "object" ? b.minProof : {};
      const proofFailures = [];
      if (okSteps && minProof) {
        for (const [stepId, fields] of Object.entries(minProof)) {
          const pr = proofOk(stepId, fields);
          if (!pr.ok) proofFailures.push({ stepId, missing: pr.missing });
        }
      }
      const ok = okSteps && proofFailures.length === 0;

      if (!already && ok) {
        if (mintBadge(b.id, b.label || b.id, { journeyId: journey?.id || "", proof: { requires: req } })) minted += 1;
      }

      // If badge exists (pre-existing or just minted), mark any "badge_has" steps that reference it.
      if (badgeHas(b.id)) {
        steps.forEach((s) => {
          if (s?.complete_when?.type === "badge_has" && s.complete_when.badge_id === b.id && s.id) {
            markStep(s.id);
          }
        });
      }
    }

    return { minted, marked };
  }

  async function loadJourneyConfig(url, fallback) {
    if (!url) return fallback || { journeys: [] };
    try {
      const config = await loadJson(url);
      validateJourneyConfig(config);
      return config;
    } catch {
      return fallback || { journeys: [] };
    }
  }

  function validateJourneyConfig(config) {
    const journeys = Array.isArray(config?.journeys) ? config.journeys : [];
    for (const j of journeys) {
      if (!j || typeof j !== "object") continue;
      const steps = Array.isArray(j.steps) ? j.steps : [];
      const ids = steps.map((s) => String(s?.id || "")).filter(Boolean);
      const seen = new Set();
      const dupes = new Set();
      for (const id of ids) {
        if (seen.has(id)) dupes.add(id);
        seen.add(id);
      }
      if (dupes.size) {
        console.warn(`[ByteCastLoop] Journey "${j.id || "unknown"}" has duplicate step ids: ${[...dupes].join(", ")}.`);
      }

      const stepIdSet = new Set(ids);
      for (const s of steps) {
        if (!s || typeof s !== "object") continue;
        const ur = Array.isArray(s.unlock_requires) ? s.unlock_requires : [];
        for (const r of ur) {
          const sid = String(r?.stepId || "").trim();
          if (!sid || stepIdSet.has(sid)) continue;
          console.warn(
            `[ByteCastLoop] Step "${s.id || "unknown"}" unlock_requires unknown step id "${sid}" in journey "${j.id || "unknown"}". ` +
              "Hidden substeps are allowed—verify the id."
          );
        }
      }
      const badges = Array.isArray(j.badges) ? j.badges : [];
      for (const b of badges) {
        if (!b || typeof b !== "object") continue;
        const requires = Array.isArray(b.requires) ? b.requires : [];
        const missingReq = requires.filter((rid) => rid && !stepIdSet.has(rid));
        if (missingReq.length) {
          console.warn(`[ByteCastLoop] Badge "${b.id || "unknown"}" in journey "${j.id || "unknown"}" requires missing step ids: ${missingReq.join(", ")}.`);
        }

        const minProof = b.minProof && typeof b.minProof === "object" ? b.minProof : null;
        if (minProof) {
          const missingProofStep = Object.keys(minProof).filter((sid) => sid && !stepIdSet.has(sid));
          if (missingProofStep.length) {
            console.warn(
              `[ByteCastLoop] Badge "${b.id || "unknown"}" in journey "${j.id || "unknown"}" has minProof for step ids not in this journey: ${missingProofStep.join(", ")}. ` +
              `This is allowed for hidden sub-steps, but double-check your ids.`
            );
          }
        }
      }
    }
  }

  window.ByteCastLoop = {
    keys: { WORKFLOW_V1_KEY, WORKFLOW_V2_BASE_KEY, BADGES_KEY, ACTIVE_JOURNEY_KEY },
    defaultV1,
    defaultV2,
    loadWorkflowV1,
    saveWorkflowV1,
    loadWorkflowV2,
    saveWorkflowV2,
    ensureWorkflowV2,
    migrateV1ToV2,
    markStepDone,
    isStepDone,
    loadBadges,
    mintBadge,
    badgeHas,
    resolveFromRoot,
    normalizeHref,
    loadJourneyConfig,
    getJourneyById,
    getNextStep,
    isStepComplete,
    isStepUnlocked,
    proofMetaOk,
    buildProofBundle,
    ensureJourneyBadges,
    resolveRootUrl: findRootUrl,
    analytics: { track, trackOnce },
    getActiveJourneyId,
    setActiveJourneyId,
    workflowV2KeyForJourney,
    sortSteps,
  };
})();
