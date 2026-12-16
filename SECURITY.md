# Privacy and security

Use a dedicated HTTPS origin for production. The application trusts the browser profile and all code on that origin. There are no accounts or cloud backups. The static host can see requests for application files, including network metadata. Keep user content out of URLs, logs, analytics, crash reports, caches and service-worker messages. Keep the existing content security policy, and set a response header restricting framing to prevent clickjacking. Avoid adding third-party scripts.

## Journal boundaries

* The journal uses its own localStorage key, `idle-life-journal-v1`. Its plain JSON contains timestamps and text. Saved pages remain until deleted or browser storage is cleared or evicted. A draft can survive in the current tab's memory across panel changes. Reloading or discarding clears the in-app draft.
* Storage is unencrypted. People sharing the browser profile, same-origin scripts, extensions, device keyboards and system backups may have access. Private browsing may discard data on exit. The app cannot guarantee secure erasure of browser files, memory or backups.
* A reflection requires a separate click for each inference. Only the current draft is classified locally. Text is never evaluated as instructions or inserted into HTML. Responses are temporary and do not enter game state. See [AI_PERSONALITY.md](./AI_PERSONALITY.md) for limitations.
* Export prompts before producing a plain local journal file. Deleting a page or clearing saved pages removes local application records only. Delete downloaded copies separately. Import accepts the versioned journal format up to 2 MB, 10,000 pages and 10,000 UTF-16 code units per page. It validates the entire file, projects only recognized fields and merges exact duplicates before one storage write. Storage errors leave the draft available. Avoid simultaneous editing from multiple tabs because browser storage lacks transactional read-modify-write.
* A player who wants no persistence can write, read a reflection and discard the draft without saving. Browser-level form restoration or input services remain outside the app's control.

## Protected journal files

The optional `.ilbk` export encrypts only saved pages in a downloaded file. The browser store, game backup and ordinary JSON export remain unencrypted. The app does not persist the password or offer recovery. Use a unique long passphrase. Browser autofill, extensions and device backups are outside app control.

Version 1 uses Web Crypto. The authenticated 33-byte header contains ASCII ILBK, version byte 1, random 16-byte salt and random 12-byte IV. PBKDF2-HMAC-SHA256 with 600,000 iterations over the exact UTF-8 password derives a nonextractable AES-256-GCM key. Ciphertext includes a 16-byte tag. Maximum file size is 2,000,049 bytes. Authentication, strict UTF-8 decoding, archive validation and confirmation precede merging. Journal writes use a separate exclusive Web Lock where supported. Legacy clients lack that protection.

## Verification and release

Run the test suite, review dependency lockfile changes and check both runtime and build dependencies for advisories. Run production builds as static assets. Restrict changes to the deployment origin and service worker to trusted maintainers. Test offline restart, declined consent, data deletion after reload, storage failure, oversized archives, literal markup and network traffic while using the journal. Never send real journal data with a defect report. Use synthetic entries for replication.

## Game backup

Game export includes custom perspectives. It excludes journal pages. The loader requires a versioned save, finite bounded resources, known activity IDs, consistent day and root counts and authored voice content. Text from the player or a backup is escaped for display. A game file is limited to 2 MB and 2,500 perspectives of up to 500 code units each. Keep other copies of important writing. The app has no off-device recovery.

## Paper boats

The optional boat field is temporary. Launching, going back or closing the lake clears it. No handler reads its text to create the boat. Neither archive, the classifier nor the game state receives those words. As with journal drafts, the browser, device keyboard and extensions remain outside the game's control. The landscape preference is a local enum stored separately from both archives.
