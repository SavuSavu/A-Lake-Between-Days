# Architecture

The browser runs small ES modules. Vite compiles the modules, fonts and selected icons into static assets. Node runs the same engine for tests. The production client needs no server process beyond static hosting.

## State flow

1. [Persistence](persistence.js) reads a version 1 JSON envelope. The engine validates the schema before use. An unreadable save blocks automatic overwrite until an explicit restore. [Storage locks](storage-lock.js) serialize initialization and reject busy writes instead of queuing stale edits. The UI compares the stored string to the last synchronized baseline. Conflicts preserve the in-memory session for export or explicit resolution. Delayed localStorage replication and legacy clients without locks mean simultaneous editing remains best effort.
2. [Engine](engine.js) owns the game state and action orchestration. [Activities](activities.js) holds costs, effects and narrative. [Resources](resources.js) integrates elapsed milliseconds analytically and applies contextual effects. Supply time explicitly in tests.
3. [Progression](progression.js) owns roots, unlocks, readiness and daily renewal. [Voices](voices.js) matches authored patterns to optional encounters. [Landscape](landscape.js) maps local time, season, chapter and hidden balance to lake conditions, stories and the almanac.
4. [UI](main.js) renders the scene, summaries, panels and native dialogs. Activity artwork uses the row order of the catalog. Keep sprite order aligned when editing content. [Audio](audio.js) creates filtered noise and slowly overlapping synthesized notes only after a gesture.
5. [Journal](journal.js) owns a different storage key, lock, schema, import and draft lifetime. It never imports the game engine. [Backup](backup.js) protects optional portable files via Web Crypto. [AI](ai.js) accepts a replaceable local classifier. Read [AI personality](AI_PERSONALITY.md) before modifying it.
6. [Offline build](offline.mjs) hashes the output and creates a cache-first service worker. It caches the static file list at installation. No dynamic request data is written to Cache Storage.

Keep existing activity IDs stable. If state changes, introduce a versioned migration before validation and test recovery using older exports. All tuning is in source. No environment variables configure gameplay.

[Reflections](reflections.js) derives ordered activity text from the existing done array. No new save schema is needed. [Pause](pause.js) owns the lakeside dialog and view preference. It receives only the current view, audio status and UI callbacks. It cannot grant activity effects. The main scene and dialog share the same local images through [pause.css](pause.css).
