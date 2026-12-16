# Verification

Use Node 22.12 or newer. After npm ci, run the following.

```sh
npm test
npm audit
npx playwright install chromium
npm run e2e
```

Set CHROMIUM_PATH to an installed Chromium executable to use that binary instead of downloading one. The browser suite builds production assets, serves them on loopback port 4189 and closes the test server. Keep port 4189 free.

For additional engines, install matching binaries with `npx playwright install firefox webkit` and run `TEST_BROWSER=firefox npm run e2e` or `TEST_BROWSER=webkit npm run e2e`. On Linux the Playwright host libraries must also be present. WebKit here is a desktop test engine, not a physical iOS device. The text reflow case doubles computed text sizes and adds generous spacing, then tests card overflow, heading clearance and lake controls.

The Node tests cover the catalog and cost previews, contextual resources, rest with no energy, a year of simulated choices, the 24-hour boundary, offline and backward clocks, voice limits, branches, almanac, save validation, journal archives, consent and local classifier behavior.

Playwright runs at 320, 390 and 1280 CSS pixels. It exercises offline reload and renewal after a simulated absence, game import and export, private journal isolation and deletion, audio controls, tree stories, long-term unlocks, saved voice replies, Wisdom search and undo, settings, tab keyboard use, layout overflow, drafts across two tabs, remembering a reflection through renewal, offline scene changes, sensory prompts, temporary paper boats and reduced motion. Axe scans Health and Journal with WCAG A and AA rules through 2.1. Test only with synthetic text.

The comfort suite simulates a failed game write, competing browser save, export of both versions, removal of stored progress, and explicit recovery. It also checks master volume changes without restarting audio and quiet display through offline play and renewal.

Protected-backup tests cover UTF-8 limits, tampered headers and ciphertext, wrong passwords, offline roundtrip, cancellation on panel change, blocked journal writes with deliberate retry and unsaved draft isolation. Game recovery tests also hold Web Locks to force overlapping writes and simulate changes during restore confirmation.

The update test serves successive releases on a temporary loopback port. An inconsistent asset must reject the new cache. A valid update waits for the current page to close, then the new asset must be readable from a fresh page offline.

Release checks still requiring people include physical device installation, screen reader reading order, whether choices feel meaningful without explanation, and whether anyone feels pushed to finish all cards. The simulations cannot establish emotional safety or educational outcomes.
