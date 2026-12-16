# Idle Life

A small, illustrated game about finding a pace that fits. Visit a lake, do something small, listen to a thought, or leave the day open.

## Play locally

Use Node.js 22.12 or newer and npm. From this directory run the following.

```sh
npm ci
npm run build
npm run preview
```

Open the local address printed by Vite. For source changes use `npm run dev`. Use a consistent address and browser profile to keep the same save. Development and preview usually use different ports and therefore different storage.

Choose any card to play it once this day. The lightning bolt shows the energy change. Rest is available even when energy runs out. Tap the resource strip for well-being, the weather for a story and the day for renewal. The first new day is available after 24 hours, with no deadline. The speaker starts muted. Voice frequency and motion are in Settings.

Choose **Sit by the lake** to change the light, touch the water, or let a paper boat drift away. **Let go** offers an optional space for words that the game never saves. Local time uses moonlight from 8 pm to 6 am. Choose a different sky at any time.

Use **Keep in Wisdom** on a completed activity to save its line. Tap the day above the lake to revisit today's moments before renewal.

In **Tree of Life**, pick a branch and then a second rooted branch to read their shared story. Each pair stays available. Branch links take you to an activity without playing it. In **Wisdom**, search saved lines or undo the last removal before leaving the collection. During an Inner Voice encounter, choose a line to adapt as your reply. At the lake, **Notice** offers untimed prompts about color, sound and texture.

The browser stores game progress and saved journal pages separately, in plain text. Download a game backup in Settings and a separate journal backup under Saved pages. Moving devices requires those files. Drafts are temporary. Read [Security](SECURITY.md) before sharing a device.

## Password-protected journal backups

Open **Journal → Saved pages → Password-protected backup**. Enter a unique passphrase of at least 12 characters twice to download an `.ilbk` file. For import, fill just the first field and choose the file. Confirm to merge saved pages. The app cannot recover a lost password. Only that downloaded file is encrypted. JSON export remains available separately. Requires Web Crypto on HTTPS or localhost.

## A smaller selection

**Create a ritual** adds up to three shortcuts in the order you select them. Choose one to find its card, without automatically playing it. Edit or remove your ritual at any time. Only activity IDs are kept in this browser. They are separate from game and journal exports.

In Wisdom, choose any saved line for a larger reading view. Previous and Next follow the search results. Back to Wisdom or Escape returns to the selected line, preserving the search and any unfinished writing.

In Health, Improve, Connect or Work, choose **Set aside**. Check any unplayed energy-consuming activities you want to hide and choose **Done**. Restore one by its name above the cards. This changes only the current view, never your progress. Reloading, renewing, restoring a save or receiving a different game from another tab clears the selection. Energy-restoring choices always stay available until played.

## Reading comfort

Settings → Contrast follows your system by default. Choose Higher for opaque text backgrounds over the artwork and stronger borders. The preference stays in this browser.

## Playing with fewer numbers

In Settings turn on **Quiet display**. Seed, Sprout, Bud and Bloom describe the amount of energy and inner resources. Open Well-being for the numbers and the current tab’s energy costs. Adjust Lake volume in Settings; the speaker stays off until you choose to listen. Both preferences live in this browser, outside the game backup.

If saving fails, keep the tab open. Export its progress before reloading. If another tab saved a different version you can export both, then choose which to keep. Retry checks for changes before writing. Use one editing tab at a time: Web Locks block busy writes where available, but browsers can delay cross-tab updates. After a blocked journal save, wait until the other tab's change appears here, then save the draft again. Journal backups are separate.

Open the weather by the lake, then **All lake stories** to explore twelve encounters. Revisit either path and keep an ending in Wisdom if you like. No energy or daily visits are required.

## A little distance from a thought

When an Inner Voice appears, you can let it pass, observe its wording or open another perspective. Suggested replies are editable. **Reply without saving** closes the encounter without adding the text to Wisdom. For a quieter reflection, choose **Sit with a question** in the Tree of Life once the first almanac story has opened.

In **Sit by the lake**, expand the season below the sound controls. Follow the calendar in either hemisphere or stay in a favorite season. This changes the artwork and the seasonal prompt, without requesting your location.

## Deploy and install

For GitHub Pages at `https://savusavu.github.io/A-Lake-Between-Days/`, run `npm run build:pages`. Publish the contents of `dist-pages/` to the root of the `gh-pages` branch and select that branch in the repository’s Pages settings. Include a `.nojekyll` file so GitHub serves the exact files the offline cache expects. Progress saved on localhost stays on localhost; use the in-game backup and restore options to move it to the hosted site.

Run `npm run build` and serve the contents of `dist/` at the root of a dedicated HTTPS origin. Serve JavaScript and the web manifest with appropriate MIME types. Revalidate index.html and sw.js on each visit. Set a Content-Security-Policy response header including `frame-ancestors 'none'`. No API keys, build secrets, accounts, remote inference or database are needed. Do not double-click index.html to run the game.

Load the production site online once and check **Settings → Offline access** before going offline. Use Install app or Add to Home Screen where supported. An update waits until all game tabs close. Save writing before closing. Cache retention and installation depend on the browser. Export before clearing website data.

Deploy static files byte-for-byte, with `sw.js` last. Disable automatic HTML rewriting or minification at the host. A new offline cache installs only when every file matches the release manifest. Standard transport compression is fine.

## Development

[Architecture](ARCHITECTURE.md) maps modules and configuration. See [Testing](TESTING.md) for the automated checks, [Game design](GAME_DESIGN.md) for tuning and [Roadmap](ROADMAP.md) for known limits. The visual assets include original generated watercolor illustrations, bundled DM Sans and Lora, and Lucide icons. License notices are in [NOTICES](public/NOTICES.txt).
