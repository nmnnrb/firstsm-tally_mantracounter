# Tally & Mantra Counter development guide

Android • Product specification and release checklist • Planning only

**First milestone** — On a budget phone in airplane mode, open Morning Japa, tap 108 times, feel the double pulse, close the app and return to 108. Hold reset, undo it and see 108 again. Build this path before adding ads or charts.

**Daily workflow** — Open last counter → tap or use volume keys → feel the target → continue into another round or finish → review history. No account, welcome carousel, mandatory network or notification prompt.

[Product](#1-product-decisions) · [Design](#2-screen-design) · [Build](#3-build-in-order) · [Ads](#4-admob-configuration) · [QA](#5-release-tests) · [Listing](#6-store-discovery) · [Launch](#7-android-release) · [Updates](#8-future-releases)

## 1 Product decisions

A short listing review informs these recommendations. These are publisher claims. Downloads, user sentiment and revenue were not measured.

| Reference | What it offers | Decision |
|---|---|---|
| [Counter](https://f-droid.org/en/packages/me.tsukanov.counter/) | Named counters, volume buttons, CSV | Treat fast physical input and portability as baseline features. |
| [Japa 108](https://play.google.com/store/apps/details?id=com.gman.japa) | Tap-anywhere counting, time and mantra statistics | Show completed rounds at a glance and add a simple session log. |
| [Naam Japa](https://play.google.com/store/apps/details?id=dev.bhakti.jap.counter) | Ad-free practice and progress tracking | Keep every active session free of ads. Test whether occasional History impressions justify SDK size and privacy overhead. |

**Positioning** — One quiet counter for 108-bead practice, sets, inventory and attendance. Give each activity its own target and feedback. Never send counter names or inferred beliefs to ad services. Use neutral default graphics. Let people choose their own words and colors.

**Validate before polishing** — Recruit five japa users and five general tally users. Ask them to count without looking, correct a mistake, switch tasks, then recover a reset without coaching. Observe thumb position, missed cues and whether “rounds” is understood. Aim for at least 9 of 10 independent completions per task and zero accidental resets. Repeat failed tasks with fresh participants. This is a usability check, not market sizing.

## 2 Screen design

### Counting screen

Proposed portrait layout at 360 × 800 dp. Keep system insets outside the interactive surface. Heights are flexible. On short screens collapse the header and move secondary actions into More before reducing the tap zone.

```text
╭──────────────────────────────────╮
│ My counters            History  ⋮│
│ [Pushups] [Japa ✓] [Books]  [+]  │
│                                  │
│           Morning Japa           │
│           ╭────────╮             │
│           │  122   │             │
│           ╰────────╯             │
│      1 round done · 14/108       │
│                                  │
│   [−1]    [Focus]   [Hold reset] │
│ ┌──────────────────────────────┐ │
│ │                              │ │
│ │             ＋               │ │
│ │          Tap to add          │ │
│ │                              │ │
│ │     Two pulses at 216        │ │
│ └──────────────────────────────┘ │
╰──────────────────────────────────╯
```

Draw a thin circular track around the total with a single moving bead. At 108 show a full ring and “1 round complete”. At 109 advance the bead to 1/108. At 216 show “2 rounds complete”. With target off hide the track and show just the number. Use the lower 45–50% for a solid rounded pad. Keep reset, tabs and system gestures outside it. Remove the teaching hint after ten taps. Never let a toast cover the pad.

| Surface | Layout and behavior |
|---|---|
| Launch | Restore selected ID before enabling input. On first install seed Pushups 50, Morning Japa 108 and Books Read with target off. Start on Japa. Distinguish loading, new install and read failure. A failed read offers Retry without replacing data. |
| Tabs | Up to four independent counters. Selected tab has a check and underline. Scroll horizontally when labels grow. Long press or open More → Edit. At four, hide Add and explain the limit in Manage. |
| Add or edit | Bottom sheet with name, target chips Off / 50 / 100 / 108 / Custom, four labeled colors, feedback preview and Save. Trim names, require 1–32 visible characters and suggest distinct names. Accept whole targets 1–999,999. Inline errors preserve entries. Cancel discards edits. Save selects the counter. Editing target keeps the total, recalculates progress silently and preserves earlier session targets. |
| Reset | Hold 1.2 s as a ring fills. Release early, drag out or background to cancel. Confirm with one strong pulse and a five-second Undo. Keep an accessible confirmation dialog alternative. Restore the prior count plus any new taps. Bind Undo to its original ID and consume it only once. |
| Delete | Show name and count in confirmation. Explain what happens to history. Keep past sessions under an archived label unless explicitly erased. Prevent deleting the last counter and offer Rename or Reset. |
| Focus | Pure black background, large dimmable number, round line and a clearly separated Exit button. Back exits too. All remaining content adds one. A dedicated exit avoids the extra count caused by long-pressing a touch-down pad. Restore normal screen settings on exit. |
| History | Today / 7 days / All, counter filter, total completed repetitions and dated session rows. Empty copy reads “Finish a session to see it here.” Show current progress separately. Keep export in the header. Reserve a separate footer for eligible ads only on spacious screens. |
| Settings | System/light/dark, tap feedback, target feedback, volume controls, keep awake, reduced motion, export, erase data, privacy choices, policy and version. Explain battery cost. Keep awake and key capture off by default. |
| Finish | More → Finish session shows count and completed rounds. Save and start at zero in one transaction. Cancel returns unchanged. Reset discards unfinished work after the undo window. Never log a finish twice. |

### Visual system

| Role | Light | Dark |
|---|---|---|
| Canvas / surface | #F8F7F2 / #FFFFFF | #101519 / #1B242B |
| Main / supporting text | #14242A / #465962 | #F5F8F7 / #B7C7CC |
| Saffron | #894600 | #FFB020 |
| Teal | #00665D | #2DD4BF |
| Violet | #6242AD | #A78BFA |
| Rose | #A72547 | #FB7185 |
| Destructive action | #A61926 | #FFADB2 |

Use the chosen accent for ring, selected tab and pad. On solid pads use white text in light mode and #101519 in dark. Keep destructive controls outlined and labeled. Check each pair at 4.5:1 for regular text and 3:1 for large text and essential graphics. Never indicate selection by hue alone.

- System sans, tabular digits, 96–128 sp bold total, 22 sp titles, 16 sp body, 14 sp hints. Fit long counts without clipping or rounding. Keep full value available to TalkBack.
- 8 dp grid, 16 dp page gutters, 16 dp cards, 24 dp pad corners, 48 dp minimum controls. On tablets center a 520 dp panel. In landscape place the count beside the pad with a left-handed swap.
- Draw the track and bead with vector primitives. Scale the count up to 1.04 and back over 80 ms. Pulse the ring for 400 ms at milestones. Restart from current state without stacking animations. Reduced motion uses static labels.
- Expose “Add one, current count 14” as one button. Use accessible activation instead of raw pointer counting under touch exploration. Announce milestones without queuing every digit. Test large fonts, switch access, RTL and silent devices.
- Icon concept — deep teal field, ivory open ring and one saffron bead at two o’clock. No letters or tiny ticks. Use the same bead motif for empty history and the launch screen.

## 3 Build in order

Use [the project repository](https://github.com/nmnnrb/firstsm-tally_mantracounter) for all work. Suggested stack follows the initial Expo direction with SQLite for transactional saves. Android first. Validate native dependencies against the selected stable Expo SDK before pinning versions.

| Stage | Work | Exit condition |
|---|---|---|
| 0 • Feasibility | Install Git, Node LTS compatible with Expo, Android Studio, SDK tools and matching JDK. Enable USB debugging on a development phone. Check adb devices. Prove haptics, SQLite, volume handling and test banner in a development build. | Cold launch works offline. Unsupported hardware has a touch fallback. |
| 1 • MVP | One counter, target math, persistence, reset recovery, then tabs, settings and Focus. | First milestone passes plus independent counters and screen reader tests. |
| 2 • Beta | Finish, history, CSV, privacy choices, test ads and adaptive layouts. | Test matrix passes on physical devices and upgrade preserves data. |
| 3 • Production | Signing, policy review, release profiling, store assets and closed test. | No open data loss, accidental ad interaction, blocked consent or critical accessibility defects. |
| Later | Hindi with native review, optional widget, encrypted backup and restore, optional ad removal through Play Billing. | Add one at a time. Widget must use the same serialized writer. Restore purchases before requesting ads. |

### Suggested setup for the future developer

Run from a parent folder with Git access. Keep the app in mobile so the guide stays at the root. These are planned commands, not an executed setup.

```sh
git clone https://github.com/nmnnrb/firstsm-tally_mantracounter.git
cd firstsm-tally_mantracounter
git switch -c feat/counter-core
npx create-expo-app@latest mobile
cd mobile
npx expo install expo-dev-client expo-sqlite expo-haptics expo-keep-awake
npx expo install react-native-google-mobile-ads
npx expo-doctor
```

Configure the native ads plugin and test app ID below before running `npx expo run:android`. Expo Go lacks the required native modules. Use a local Expo Android module for key events if a maintained compatible library cannot intercept them safely. Rebuild after native changes. Commit one lockfile. For every feature run type checks, lint, unit tests and an Android build in CI, then review a pull request into main.

**Ownership** — Keep routes in the generated app directory, pure arithmetic in src/domain, migrations and writes in src/data, feedback and keys in src/native, consent and banner in src/ads, tokens and shared controls in src/ui. Keep SDK state outside the counting component.

### Counting and recovery contract

1. Accept one primary pointer down inside the pad. Ignore additional fingers until release. Never repeat on hold or count again on release. Use one input path per gesture. Volume Up adds and Down subtracts only on an initial key-down with the counting screen foregrounded and opted in. Restore normal keys for media, dialogs, background and accessibility conflicts.
2. Queue commands in order with stable counter IDs and unique operation IDs. Clamp at zero. Cap at 999,999,999 with a visible explanation. No time debounce. For positive target T, completed rounds = floor(total / T), progress = total mod T. On increment to a positive multiple replace light feedback with two pulses. Decrement is silent. Re-crossing triggers again.
3. Store counters (ID, name, total, target, accent, revision, updated UTC), settings (active ID and toggles), sessions (unique ID, counter ID, target, total, finish UTC and local date), and pending resets (ID, previous total, expiry). Preserve the local finish date across travel. Never silently erase on migration failure.
4. Use one SQLite writer. Atomically record the operation and new state, reject duplicate IDs, and keep an ordered pending display for immediate feedback. Show a saving warning on failure, pause further edits and retry pending operations safely. Only confirm durability after commit. A process kill can lose uncommitted input. Measure this gap and never advertise guaranteed recovery of uncommitted taps.
5. Persist reset and its undo record together. Disable another reset or finish on that counter during the undo window. On restart restore remaining time. On switch keep Undo labeled with the original name. Avoid overwriting new taps if restoration would exceed the cap by blocking additions beyond the recoverable limit until expiry.
6. Export finished sessions as UTF-8 CSV through the Android document picker. Escape quotes, commas and newlines and neutralize spreadsheet formula prefixes. Preview included fields, warn about private names and handle cancellation. CSV alone does not restore app state. Exclude private data from automatic cloud backup if promising local-only storage. Explain uninstall loss and provide confirmed local erase.

## 4 AdMob configuration

**Launch recommendation** — One anchored adaptive banner on populated History only. Omit interstitials after reset, creation and milestones. Do not show ads on startup, counting, Focus, exit or during recovery. Fewer impressions are a deliberate trade-off. If History is rarely opened, review whether the ad SDK earns enough to keep.

### Test environment

Commit these public Android samples as mobile/.env.example. Copy to mobile/.env locally. Ignore .env and .env.* in Git with an exception for .env.example. Keep signing keys, passwords, service credentials and account records outside the client and repository.

```dotenv
EXPO_PUBLIC_ADS_LIVE=false
ADMOB_ANDROID_APP_ID=ca-app-pub-3940256099942544~3347511713
EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID=ca-app-pub-3940256099942544/9214589741
```

| Variable | Consumer | Production change |
|---|---|---|
| ADMOB_ANDROID_APP_ID | mobile/app.config.ts → react-native-google-mobile-ads plugin → androidAppId | Replace the entire value with the Android **app** ID containing ~. Confirm generated manifest metadata com.google.android.gms.ads.APPLICATION_ID. |
| EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID | src/ads/config.ts → anchored adaptive banner unitId | Replace with the **ad unit** ID containing / from the same app. |
| EXPO_PUBLIC_ADS_LIVE | Build configuration and JS ad gate | Compare explicitly to the string “true”. Enable only in the production environment after review. |

- Use development, preview and production EAS environments selected explicitly in eas.json. Set variables in the EAS project dashboard for each environment. Ignored local files may be absent on remote builders. The app ID must be readable during config resolution. Public JS values are embedded and readable. Use direct process.env.EXPO_PUBLIC_… references.
- Force Google's samples for both IDs in development and preview regardless of local overrides. Reject a production ads build with missing IDs, reversed separators, sample publisher prefix or wrong environment. Provide a separate no-ads build setting that skips requests entirely. Rebuild the native binary after changing the app ID. Rebuild and inspect the final bundle after any ID change.
- The eligible publisher creates the Android app in AdMob with the final package name, adds one banner unit, configures Privacy & messaging and supplies the two IDs. No interstitial, rewarded, iOS or API key is needed for this plan. Keep account, identity, contracts and payment setup with the eligible adult account holder.
- Request a UMP consent status update at launch without delaying local counting. Present required forms at a safe transition before ads. Check canRequestAds before SDK initialization and loading. Guard against duplicate requests. If eligibility cannot be established, stay ad-free. Expose Privacy choices when required and re-evaluate after changes. Verify SDK initialization and measurement settings against applicable consent rules.
- Reserve measured footer height before loading. Place no interactive controls near it. If space is tight, skip it. On offline, no fill or timeout leave content usable. Never shift a control under a finger. Unmount when leaving History. Use SDK refresh behavior and avoid retry loops.
- Verify test labels, consent geography, refusal and revoked consent on registered test devices. Never click live ads. Use Ad Inspector for diagnosis. Link the published Play listing, add the developer website to the listing, publish the exact AdMob-provided line at https://your-domain.example/app-ads.txt on the real domain and confirm verification and app readiness in AdMob. Serving may be limited during review.
- Measure actual revenue as impressions × observed eCPM ÷ 1,000. Track filled impressions, match rate, crash rate and complaints together. Remove the placement if the UI causes accidental touches. Never reward clicks.

References — [Google test units](https://developers.google.com/admob/android/test-ads) · [App ID](https://developers.google.com/admob/android/quick-start) · [UMP](https://developers.google.com/admob/android/privacy) · [Expo variables](https://docs.expo.dev/eas/environment-variables/) · [Native plugin](https://docs.page/invertase/react-native-google-mobile-ads)

## 5 Release tests

These are proposed acceptance criteria. No app build, measurements or test results exist yet.

### Speed and package size

Profile a release build on a 2–3 GB RAM Android device and a recent phone. Run 30 cold starts and 1,000 timed input events per device. Record model, OS, build, refresh rate, battery mode, network and percentile values. Compare ads disabled, test banner loaded and network stalled.

| Proposed budget | How to check | If missed |
|---|---|---|
| Cold start to usable counter p95 ≤ 2 s | Macrobenchmark and a fully drawn marker after restore | Defer history queries, charts and SDK work. |
| Input to displayed digit p95 ≤ 50 ms | Trace input through first presented frame in Perfetto, spot-check with high-speed video | Isolate number updates, remove synchronous I/O and avoid rerendering tabs. |
| Under 1% janky frames during rapid input | FrameTimingMetric at 60 and 120 Hz | Profile JS and UI threads, reuse vector paths and cancel overlapping animation. |
| Zero lost committed operations | Compare generated action log, DB revision and reopened value | Inspect duplicate handlers, queue order, write failures and transaction boundaries. |
| Aim for ≤ 25 MB per-device compressed download | Play App Bundle Explorer, compare clean Expo baseline with each SDK | Remove unused packages, use Android App Bundle splits, R8 and resource shrinking after release testing. Review any growth over 2 MB. |

Use system fonts, vectors, optimized WebP for necessary raster artwork and no bundled videos. Test a 30-minute Focus session for heat, memory growth and wake-lock release. Profile before reducing visual quality. Revisit the size goal if measured native runtime cost exceeds it.

### Test matrix

Automate arithmetic and persistence with unit and integration tests. Script launch, tap, switch, reset and upgrade with Maestro or equivalent. Use physical phones for haptics, volume keys, TalkBack and thumb reach.

| Test | Required result |
|---|---|
| 107 → 108 → 109 → 216, undo to 215 then add | Pulses only at each upward crossing, including the second visit to 216. |
| Target off, 1, blank, decimal, negative, extreme number | Off stays quiet. One signals each increment. Invalid custom input cannot save. |
| 1,000 taps at 10/s, held pointer, two simultaneous fingers | Exact scripted total. No auto-repeat or duplicate touch/click. |
| Zero minus one, maximum plus one | Boundaries hold with no overflow or false target event. |
| Tap A, switch B while saving, edit A, restart | Correct IDs, independent totals, last selected restored. |
| Release reset at 1.1 s, complete at 1.3 s, add two then Undo | First cancels. Second restores old total plus two. Expired Undo does nothing. |
| Finish twice, rotate during save, midnight and timezone change | One immutable session on the intended local date. |
| Kill process after commit and during a pending write | Committed value survives. Document any pending loss. No corrupt or duplicate record. |
| Low disk, failed migration, corrupted DB | Actionable recovery and retry. Never overwrite with starter data. |
| Background, incoming call, media, Bluetooth, battery saver | No unintended count, no leaked wake lock, normal keys outside session. |
| Airplane mode, slow connection, denied consent, no fill | Counting always usable. No unapproved request or layout jump. |
| 320 dp width, tablet, landscape, cutout, 200% text, RTL | Reachable actions, readable digits, no overlaps. |
| TalkBack, reduced motion, haptics off, no vibrator | One accessible activation adds one. Every milestone still has text. |
| CSV with Hindi, commas, quotes and formula-like names | Correct rows, no spreadsheet execution, cancellation leaves data intact. |
| Upgrade from previous signed build with four counters | Totals, history, active tab and preferences survive. |

**Release gate** — Record expected and observed results, video or trace, severity, fix commit and retest. Run Play pre-launch reports. Block release for data loss, repeated crashes, broken consent, unintended ad clicks or inaccessible core actions. Repeat usability tasks from section 1 after fixes.

## 6 Store discovery

Draft copy for the completed feature set. Verify each claim against the release candidate. Check name availability, trademarks and translations before publishing.

**Title** — Tally & Mantra Counter

**Short description** — Count japa rounds, gym sets and daily tallies offline with gentle vibrations.

**Full description**

Count a 108-bead mala, track pushups or tally boxes without losing your place. Open the app and return to your last counter. No sign-in is needed.

Tap the large pad or enable volume buttons while counting. Choose 50, 100, 108 or your own target. Two pulses mark a completed round on supported phones. For quiet practice, switch to a black Focus screen with no ads.

Keep up to four counters with separate names, colors and goals. Correct a tap with −1, undo a reset and review finished sessions by date. Export your history as CSV before changing phones.

Counting works offline. Your counters stay on this device unless you export them. History may show ads when online.

### Assets and search

1. Choose Tools if general tallying remains the main use. Use relevant tags available in Console. Put “japa counter”, “mala”, “108” and “tally” naturally in localized copy. Avoid repetitive keywords, competitor names and ranking claims.
2. Export a 512 × 512 PNG store icon and 1024 × 500 feature graphic. Compose the graphic with the ring on the right and “Feel every round” on the left. Keep text within central safe space. Verify current [asset rules](https://support.google.com/googleplay/android-developer/answer/9866151).
3. Capture real 1080 × 1920 phone screens. Suggested order — “Count without looking” at 107, “Feel 108” at completion, “Focus in the dark”, “Keep four separate tallies”, “Undo a reset”, “Review finished sessions”. Use fictional names. Avoid live ads and unsupported claims.
4. For web SEO publish a fast indexable product page with the app name in the title and H1, one descriptive paragraph, screenshots with alt text, support email, privacy link, export FAQ and official Play link. Set canonical URL, sitemap and Search Console verification. Add localized pages only after translation review.
5. Track store visitors → acquisitions by country in Play Console. Test one first screenshot at a time with Store Listing Experiments. Compare retention and reviews as well as installs. Search ranking and earnings are uncertain.

## 7 Android release

### Identity and branding

1. The eligible account owner handles Play Console registration, verification, payments and agreements. Confirm account type, developer name, public contact information and device verification prompts. Confirm current [registration requirements](https://support.google.com/googleplay/android-developer/answer/6112435).
2. In mobile/app.config.ts set name for the launcher, slug for Expo, android.package to a permanent unique reverse-domain identifier you control, version to 1.0.0 and android.versionCode to 1 if using local version management. Check for a shorter launcher label on small devices. Never change the application ID for an update.
3. Set icon to a square 1024 px master PNG. Set android.adaptiveIcon.foregroundImage to transparent ring artwork, backgroundColor to deep teal and monochromeImage to a single-color silhouette. Keep essential artwork in the central 66/108 safe area. Configure expo-splash-screen with the bead and matching background. Test circle, squircle, themed icons and dark launch. Rebuild and reinstall to inspect.
4. Change the Play title, graphic and icon separately under Store presence → Main store listing. A listing edit alone cannot change installed launcher artwork. Keep policy, website and support branding consistent.

### Build and signing

Use an authorized Expo project. From mobile run the following in order, checking the generated project owner and project ID before building.

```sh
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx expo-doctor
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --platform android --profile production
```

- Before the builds, configure preview with distribution internal, android.buildType apk and environment preview. Configure production with distribution store, android.buildType app-bundle and environment production. Choose a single version source in eas.json. For local use cli.appVersionSource local and increment manually. For remote use EAS version management and autoIncrement.
- Use EAS-managed Android credentials or an existing secured upload keystore. Back up the upload key, alias and passwords securely with restricted access. Do not commit them. Enable Play App Signing on first submission. Google holds the app signing key and the build uses the upload key.
- Download the preview APK from the EAS build details for direct device testing. Share privately with testers. A production AAB goes to Play Console. Test the Play-signed install separately via Internal testing. A sideloaded APK with a different signature may require uninstalling and losing local data. Use a separate preview package suffix or separate test phone.
- Check [target API policy](https://developer.android.com/google/play/requirements/target-sdk), 16 KB native library page-size compatibility where required, permissions, release signing, version code, mapping files and native symbols. Inspect the merged manifest for ad ID and unnecessary permissions. Recheck the final IDs against section 4.

### Play Console sequence

1. Create app → select language, name, app and free pricing if using ads. Complete declarations. Choose countries and availability. Verify the package before uploading the first bundle.
2. Publish an accessible public privacy policy and link it in Settings and Console. Identify app and developer, contact, local data, export, retention, deletion, backup, SDK data, sharing, security and consent controls. Inspect actual SDK behavior using [Google disclosure guidance](https://developers.google.com/admob/android/privacy/play-data-disclosure). Never mark no data collected solely because counts stay local.
3. Complete App content tasks including Contains ads, Data safety, target audience, content rating, advertising ID, app access and any additional declarations shown. Declare unrestricted access if every feature is available without login. If children are in scope, review Families rules and SDK eligibility before enabling ads.
4. Upload store assets and copy. Add website and support email. Create an internal release, upload the signed AAB, enter release notes, resolve errors, review warnings and publish to the test track. Add tester emails or group and distribute the opt-in link. Verify installation and upgrades through Play.
5. Run closed testing when required. For affected new personal accounts plan for at least 12 continuously opted-in testers for 14 consecutive days. Confirm the [current rule](https://support.google.com/googleplay/android-developer/answer/14151465) and Console dashboard. Gather real feedback, document fixes and apply for production access when eligible.
6. Promote the verified artifact if production-ready. If changing test IDs, build a higher version code and recheck it internally with registered test devices before promotion. Review country selection and final declarations. Submit changes for review and publish when approved. First production launches may reach all selected countries. Use limited initial countries if appropriate.
7. Verify the public listing, install from Play, finish AdMob store linking and app-ads.txt checks, and monitor Android vitals, reviews and ad policy notices daily for the first week. Investigate any report of a changed total immediately.

## 8 Future releases

1. Create a branch from main. Add a regression test for each bug. For schema changes test migrations on copies from every supported version. Keep old fields readable until rollout stabilizes.
2. Keep package, Play listing, signing lineage and Expo project identity. For example change 1.0.0 (1) to 1.0.1 (2) if 1 is the highest uploaded code. Never reuse an uploaded code. Update release notes and any changed privacy declarations or screenshots.
3. Install the previous Play build, create four counters and history, then upgrade through the test track without uninstalling. Repeat section 5. Native plugins, app IDs, icons and permissions require new binaries.
4. For eligible updates use staged rollout, for example 5% → 20% → 50% → 100%. Review at least one day of meaningful traffic per step. Pause for count errors, new crashes, ANRs, consent failures or significant speed regression.
5. If a defect ships, halt further rollout, preserve affected data, reproduce on the prior schema and publish a corrected higher-code build. Halting does not downgrade existing installs. Never advise clearing storage as the first recovery step.
6. Tag the release commit, retain build IDs, test records, symbols and release notes, and review SDK and Play policy changes before the next release.

**Owner handoff** — Confirm final brand, package, audience, countries, support domain and privacy text. The authorized publisher supplies the two production AdMob identifiers in EAS and completes Console verification. The developer supplies test evidence, signed builds and the migration report. No credentials belong in a public issue.

[Expo Android builds](https://docs.expo.dev/build/setup/) · [APK distribution](https://docs.expo.dev/build-reference/apk/) · [Android signing](https://developer.android.com/studio/publish/app-signing) · [Play releases](https://support.google.com/googleplay/android-developer/answer/9859348)
