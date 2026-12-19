# Japa Daily · Android publishing and hosting

[**nmnnrb/firstsm-tally_mantracounter**](https://github.com/nmnnrb/firstsm-tally_mantracounter) · Reviewed main at `0b6917c` on 19 December 2026. This is a source and configuration review. Build, device, provider and account checks still need to be run for your release.

[Export](#project-setup-and-export) · [Listing](#play-listing-draft) · [AdMob](#admob-setup-and-verification) · [Signing](#sign-and-check-the-export) · [Play fields](#play-console-field-checklist) · [Updates](#first-upload-and-customer-updates) · [Hosting](#hosting-this-project)

Project references — [mobile/README.md](mobile/README.md) · [DEVELOPMENT_GUIDE.md](DEVELOPMENT_GUIDE.md)

## Project setup and export

Start from a clean checkout of your intended release. If this app is already on Play, keep its registered package ID and signing identity even if the name or icon changed. If your branding is finished, verify the final packaged values before editing anything. A Play listing name and icon can be changed separately from the installed launcher. Check these on a fresh phone install and after an update.

Use the [signing steps](#sign-and-check-the-export) to prepare an upload key and [AdMob setup](#admob-setup-and-verification) for identifiers where supported. Keep all private settings out of Git. Use `git check-ignore -v PATH` and `git status --short` before adding local credentials. Create configuration from an example only when your private copy does not already exist.

1. Work in `mobile/`. Use Node 22 LTS or later. Run `npm ci`, `npm test` and `npm run android` with Android SDK 36 and a physical phone. The native volume plugin needs a real native build. If switching to EAS, verify its checkout will include that plugin and the local module.
2. In `mobile/app.json` edit `expo.name`, `expo.android.package` (currently `app.japadaily.counter`), `expo.version` (currently `1.0.0`) and `expo.icon`. Replace `mobile/assets/icon.png` with a 1024 × 1024 PNG and optionally configure `android.adaptiveIcon` layers. Keep the scheme and slug stable after linking. The version in the volume module is separate from the app.
3. There is no checked-in EAS profile here. After login and linking, run `npx eas-cli@latest build:configure -p android` and prepare the production profile below. To avoid stale generated native inputs, verify the clean source used by EAS and confirm the final manifest.

Use [EAS Build](https://docs.expo.dev/build-reference/android-builds/) from **each app directory**. Sign in with `npx eas-cli@latest login`. Link the correct existing Expo project or run `npx eas-cli@latest init` once for a new one. Inspect `npx expo config --type public` with the production environment active. Check the owner, project ID, icon, package and version. If native folders already exist, verify the generated files reflect the configuration and preserve any manual edits.

In `eas.json` merge `"appVersionSource": "remote"` under `cli` and `"autoIncrement": true` and `"android": {"buildType":"app-bundle"}` under `build.production`, preserving the other keys. For a previously published app seed the highest code through `npx eas-cli@latest build:version:set -p android` and reuse the registered upload key through `npx eas-cli@latest credentials -p android`. For a new listing let EAS generate credentials and back them up securely. Run `npx eas-cli@latest build -p android --profile production`. Download the AAB from the completed build’s artifact link. Verify the actual code, increment the public `version` for the next update and keep the remote counter in sync. [Expo versions](https://docs.expo.dev/build-reference/app-versions/)

**Ads**. The root development plan describes proposed monetization. The actual app under `mobile` ships without it. Preserve an uninterrupted counter and avoid using devotional content for targeting.

No mobile ads SDK is wired into this app. To add ads, make a separate native build using a compatible [React Native Google Mobile Ads plugin](https://docs.page/invertase/react-native-google-mobile-ads). Install with `npx expo install react-native-google-mobile-ads`. Add the plugin entry `["react-native-google-mobile-ads", {"androidAppId":"YOUR_ANDROID_APP_ID"}]` to the existing Expo plugins array, preserving existing plugins. Implement UMP consent and initialize the module only when permitted. Render a BannerAd with `TestIds.BANNER` on an eligible screen, then supply a real banner unit ID to its `unitId` for production. Rebuild the native client to test the plugin. Expo Go cannot load it. Verify a fresh EAS release and update disclosures before enabling it.

## Play listing draft

Edit this English copy to match the tested build, branding and countries. Confirm the name is available to use. The category is a suggestion. Select the closest available Console tags for the actual features.

| Field | Draft |
| --- | --- |
| Name | Japa Daily |
| Type and category | App · Lifestyle |
| Short description | Count mantra rounds, save sessions and read verses in Devanagari. |
| Release notes for a first launch | Use four counters, review practice history and browse devotional readings. |

**Full description**

Choose a counter and tap through a round or use the optional volume controls. Focus mode and a practice timer help you keep a rhythm.

Review session history, share a CSV export and browse devotional readings with transliterations and English meanings. The library includes complete pieces and labeled excerpts.

**Screenshots to capture** — Counter, focus mode, history, devotional reading.

**Checks specific to this product** — Verify rights to texts, translations and fonts. Keep religious activity out of advertising profiles. Check offline counting, volume keys, SQLite history, CSV exports and timer state after update.

## AdMob setup and verification

**Decide whether to ship ads first.** Follow the project-specific switch or integration work above. Skip monetization if you want an ad-free release and the variant supports it. Check the actual release dependencies, merged manifest and network traffic even when UI ads are hidden.

1. Open [AdMob](https://admob.google.com/) with your publisher account. Complete payments profile, identity, country, currency, tax and account checks as prompted. Go to **Apps → Add app → Android**. If unpublished, choose No, enter the app name and add it. If published, choose Yes and search by the exact Play package or listing URL. Check your existing apps first to avoid a duplicate.
2. Open **Apps → your app → App settings**. Copy the Android **App ID** in the form `ca-app-pub-…~…`. Under **Ad units → Add ad unit**, choose the exact format used by the project, name the placement, set any reward amount/item to match the in-app offer, and create it. Copy its **unit ID** in the form `ca-app-pub-…/…`. Repeat per placement. The package ID, publisher ID (`pub-…`), app ID and unit IDs serve different purposes.
3. In **Privacy & messaging**, configure applicable consent messages, regions, privacy URL and ad partners. Publish the messages. On every launch refresh consent, show required forms, expose privacy options when required and request ads only when permitted. Test consent refusal and offline startup. Check age treatment, Families rules and SDK eligibility before serving ads to children or users of unknown age. Keep sensitive app data out of ad requests.
4. Use [sample units](https://developers.google.com/admob/android/test-ads) during development. For final configuration checks register the test device under **Settings → Test devices**, verify test mode before interacting, and use Ad Inspector where supported. Never click your own live ads. Exercise no-fill, slow network, close, resume and repeated loads. Only grant a reward once on the SDK earned event. Keep banners away from controls and full-screen ads at natural breaks.
5. Put the real IDs in the locations above **before building the signed bundle**. Rebuild after changing a bundled ID. Inspect the release manifest for `com.google.android.gms.ads.APPLICATION_ID` and verify the placement IDs against the dashboard. These identifiers are visible in installed apps. Keep signing passwords, service-account keys and payment credentials out of bundled files and Git.
6. Under **Apps → View all apps → app-ads.txt**, open the setup instructions and copy the exact seller line for your account. Add it to the plain-text file at the root of the developer website linked in Play Store settings. Preserve authorized lines already there. Verify `https://your-domain.example/app-ads.txt` returns HTTP 200 and the line without login or an HTML wrapper. Check the actual domain discovered by AdMob. Allow at least 24 hours for crawling.
7. Once the listing is available, use **App settings → App store details** to link Google Play. Request verification or a recheck where offered. Check readiness review, Policy Center and serving limits. If impressions are missing, check approval, consent, device connectivity, package match, test mode, SDK errors and inventory before changing IDs.

[App verification](https://support.google.com/admob/answer/9363762) · [Consent](https://developers.google.com/admob/android/privacy) · [Mobile Ads data disclosure](https://developers.google.com/admob/android/privacy/play-data-disclosure)

## Sign and check the export

- Use an APK for a direct phone test. For a new Play listing upload a signed **Android App Bundle** (`.aab`). Do not rename an APK or upload a debug, preview or unsigned artifact. Use the project command above from its indicated folder. On Windows use `gradlew.bat` in place of `./gradlew` or use the equivalent IDE action.
- **First release only** — Use the engine or EAS credential flow above, or Android Studio → Build → Generate Signed App Bundle or APK → Android App Bundle → module → Create new. Choose a private keystore path outside the checkout, an alias such as `upload`, strong passwords compatible with the builder, validity of at least 25 years and your certificate details. For a standalone JDK key, run `keytool -genkeypair -v -keystore upload.jks -storetype JKS -alias upload -keyalg RSA -keysize 2048 -validity 10000` in a private folder outside Git. Enter secrets only at prompts. Save two secure backups and record the alias and passwords separately.
- **Existing listing** — Use the registered upload key. Compare `keytool -list -v -keystore /private/upload.jks -alias upload` with **Play Console → App integrity → App signing → Upload key certificate**. If lost, use Play’s upload-key reset process. Play App Signing uses a separate app signing certificate for delivered APKs. Register the correct Play certificate fingerprints for Firebase, OAuth and app links as needed.
- Run `jarsigner -verify -verbose -certs path/to/app.aab` and `keytool -printcert -jarfile path/to/app.aab`. Check “jar verified” and the upload fingerprint. With [bundletool](https://developer.android.com/tools/bundletool), run `java -jar bundletool.jar validate --bundle=path/to/app.aab` and `java -jar bundletool.jar dump manifest --bundle=path/to/app.aab --module=base`. Check package, code, target SDK, permissions, debuggable flag and ads. Preserve mapping files and native symbols when generated.
- For ordinary phone apps and updates, [Google’s 31 August 2026 requirement](https://support.google.com/googleplay/android-developer/answer/11926878) is API 36 or higher. Recheck on every upload. Test any native libraries, engines and plugins on a [16 KB page-size device](https://developer.android.com/guide/practices/page-sizes). A successful local build alone cannot confirm Play eligibility.

## Play Console field checklist

Use [Google Play Console](https://play.google.com/console/). Start with the draft above and replace examples with your verified details. Labels and required follow-up questions depend on account type, markets, permissions, SDKs and answers. Clear **Dashboard**, **App content → Needs attention** and **Publishing overview** for the actual release.

### Account and app record

| Screen or field | What to enter or check |
| --- | --- |
| Developer account | Choose Personal or Organization accurately. Enter legal name, address, verified email and phone, developer display name and public contact details. Complete fee, identity, payment profile, organization verification including D-U-N-S where requested, device verification and any developer registration prompts. |
| All apps → Create app | Default language matching the listing, app name, App or Game, Free or Paid. Confirm developer policies, export laws and Play App Signing prompts after review. A free listing cannot later become a paid download under the same package. Ads alone do not require Paid. |
| Package and signing | The first bundle establishes the package. Check it before upload. For a new app follow the Play App Signing enrollment prompts. Reuse the existing listing for an update. |
| Store settings | Choose type and category from the draft. Select up to five accurate tags from the available list. Enter monitored public support email, optional phone and website. Supply the developer website for AdMob. Review external marketing and country-specific contacts. |
| Pricing and availability | Select countries/regions per track, price and local overrides if paid, tax and merchant settings if applicable. Configure and test eligible digital products, subscriptions, base plans and offers with Play Billing before advertising them. Review local trader and distribution disclosures. |

### Grow users → Store presence → Main store listing

| Field | Prepare |
| --- | --- |
| Language and copy | App name up to 30 characters, short description up to 80, full description up to 4,000. Save each translation separately. Describe only features available to that market and build. |
| Play app icon | 512 × 512, 32-bit PNG with alpha, maximum 1 MB. Export separately from the device icon. Leave corner masking to Play. |
| Feature graphic | 1024 × 500, JPEG or 24-bit PNG without alpha. Center the important art away from edges. |
| Phone screenshots | 2–8 genuine captures, JPEG or 24-bit PNG without alpha, 320–3840 px per side, longest side at most twice the shortest, up to 8 MB each. Aim for four 1080 × 1920 portrait or 1920 × 1080 landscape views. Use fictional data and hide notifications. |
| Other devices and video | Add device-specific images for supported tablets, foldables and other form factors as prompted. Optional video uses a public or unlisted YouTube URL with embedding enabled, no age restriction or monetized interruptions. Preview crops, localizations and device tabs before saving. |

### Policy → App content

| Form | How to answer |
| --- | --- |
| Privacy policy | Supply a stable public HTTPS page accessible worldwide without login or downloads. Link it inside the app. Identify app and publisher, data, SDK recipients, purposes, security, retention, deletion, children, choices and contact. Test in a signed-out browser. |
| App access | If unrestricted, attest only after testing. Otherwise add English instructions, a reusable reviewer account, password, test data, workspace or invite, and a working path around OTP, location or paywall challenges. Use Console’s private fields. Test from a fresh device. |
| Ads and Advertising ID | Declare ads for any release showing them, including rewarded ads. Separately check `com.google.android.gms.permission.AD_ID` and SDK behavior in the merged release. Declare actual ID use and all applicable purposes or remove unused access and verify. |
| Content rating | Enter a contact email, choose the appropriate IARC questionnaire and answer actual violence, language, gambling, purchases, random items, sharing, user interaction, location and other prompts. Review ratings and submit. |
| Target audience and content | Select intended age bands honestly. Complete child appeal, ads, age screening, safety, teacher or Families prompts where shown. Do not select adults solely to avoid a policy. |
| Data safety | Inventory app, server and SDK transfers, including diagnostics, IP-derived approximate location, interactions and identifiers. For each data type record collection, sharing, ephemeral handling, required/optional status and purposes. Confirm encryption in transit, account creation methods, deletion and security claims. Local storage alone does not establish the answer for a networked SDK. |
| Account deletion | For apps supporting account creation, provide the in-app deletion path and external request URL for deleting the account and associated data. State retained exceptions and timing. Complete data deletion questions for other cases as shown. |
| Other declarations | Complete government affiliation, financial features, health, news and other forms presented, including “none” when true. Address sensitive permissions, photo/video access, foreground services, exact alarms, accessibility, VPN, child safety, user-generated content or AI requirements where applicable. Supply accurate explanations, demo steps and video evidence if requested. |

[Create an app](https://support.google.com/googleplay/android-developer/answer/9859152) · [Graphics](https://support.google.com/googleplay/android-developer/answer/9866151) · [Policy forms](https://support.google.com/googleplay/android-developer/answer/9859455) · [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469)

## First upload and customer updates

1. **Test and release → Testing → Internal testing**. Add an email list or Google Group, a feedback email or URL, save, then create a release. Upload the signed AAB, resolve errors and examine device coverage. Enter an internal release name like `1.0.0 (1)` and honest release notes for each language, up to 500 characters each. Save, review and roll out to internal testing.
2. Send the opt-in link privately. Have testers join with the listed Google account and install from Play. Review pre-launch reports, crashes and Android vitals. Test first launch, permissions denied, offline behavior, upgrades, ads, purchases and the project-specific cases above. Back up local data before removing any differently signed sideload.
3. **Closed testing**. Create a track, select regions, add testers and feedback channel, promote the internal bundle or pick it from the library, review and roll out. Personal accounts created after 13 November 2023 generally require [at least 12 testers continuously opted in for 14 days](https://support.google.com/googleplay/android-developer/answer/14151465). Internal testing does not count. Record real usage, feedback and fixes. Apply for production access from Dashboard and answer the testing, audience, value and readiness questions.
4. **Production**. Confirm countries, choose the tested artifact from the library or promote the release, review notes, warnings and signing. Use Publishing overview → Send changes for review as prompted. Check managed publishing status and publish approved changes when required. First production availability covers the selected countries. Verify the live listing and a fresh installation.
5. **Three or four months later**. Pull the latest source, keep the package and signing identity, back up data and compare the highest version code across all Play tracks. Increase it to a new higher integer, bump the human version and rebuild. Deploy backward-compatible server changes first. Install the current Play version, create real test data, then upgrade through the test track without uninstalling. Verify the saved data and the key flows above.
6. Refresh screenshots, privacy forms, SDK declarations and release notes for changed behavior. Promote the tested update to Production. A possible staged rollout is 5% → 20% → 50% → 100%, advancing manually after checking crashes, ANRs, reviews, support and service errors. Eligible users get auto-updates according to Play settings or tap **Update** in Play. Sideloaded test APKs may need a separate migration.
7. If trouble appears, halt the staged rollout, protect data and ship a corrected build with a **higher** code. Halting does not downgrade existing installs. Archive the source commit, signed bundle, version, upload fingerprint, mapping/symbol files, test results and release notes privately.

[Signing](https://developer.android.com/studio/publish/app-signing) · [Release workflow](https://support.google.com/googleplay/android-developer/answer/9859348) · [Staged rollouts](https://support.google.com/googleplay/android-developer/answer/6346149)

## Hosting this project

The web edition uses Expo and a separate browser store. Run `npm ci`, `npm test` and `npm run build:web` from `mobile` before deployment.

| Render field | Enter |
| --- | --- |
| New service | Static Site |
| Name | `japa-daily` or another available name |
| Git branch | `main` once the required source or export is there |
| Root Directory | `mobile` |
| Build Command | `npm ci && npm run build:web` |
| Publish Directory | `dist` |
| Environment | `NODE_VERSION=22` |
| Start, port, disk and server region | Leave unset for the static site |
| Auto-deploy | Off during verification, then optionally on after pushes |

Test a fresh load, installation, offline relaunch and saved counter on the same browser profile. Verify the service worker refreshes after an update. Changing domains creates a different storage origin. Provide an export path before moving users.

### Hosting, DNS and launch checks

1. **Choose the host before buying anything.** [Render](https://dashboard.render.com/) supplies an HTTPS `onrender.com` address. A static site serves exported files. A Web Service runs a process. A Background Worker runs jobs without a public URL. Choose the recipe above, including its release restrictions. Use [pricing](https://render.com/pricing) to total monthly compute for each service, storage, databases, traffic, backups and build minutes. Set billing alerts. [Free compute](https://render.com/docs/free) can sleep and local writes can disappear. Keep customer records and uploads on backed-up persistent storage.
2. **Connect GitHub**. Sign in, enable two-factor authentication, create or select a workspace and optionally a project. Choose New → the service type above → Git Provider → GitHub → Configure. Grant access to this repository, including private access if needed. Choose the owner/repository shown at the top. Choose a unique service name and the tested branch. Leave root blank for the repo root. Paths and commands are relative to the selected root. Use a nearby permitted region for compute and its database.
3. **Fill the form**. Use the runtime and commands in the recipe. Static sites need a publish directory containing `index.html` and no start command. A Docker service uses its Dockerfile and context, with Docker Command left blank to run CMD unless specified. A Node web process must listen on `0.0.0.0` and the service port. Set the instance type, one instance initially, health path if supplied, and any required persistent disk **before** the first data write.
4. **Environment → Add variable**. Enter each key and its value separately without shell `export`, wrapping quotes or copied equals signs. Use Secret Files for required private files. Omit optional keys until configured. Browser bundles, public prefixes and static assets are readable by visitors. Use separate test and production credentials. Leave advanced filters, pre-deploy command and Docker command blank unless required above. Turn automatic deploys and previews off for the first review, especially for private apps.
5. **Deploy and verify**. Select Create or Deploy. Follow Events and Logs through clone, install, build and ready. Open the generated URL in a signed-out browser. For a private pilot, restrict access before any public ingress or customer data. A random URL alone offers no access control. Check reloads on nested routes, mobile layout, blocked unauthorized actions, persistence after restart and logs for accidental data exposure.
6. **Optional domain**. At a registrar such as [Porkbun](https://porkbun.com/) or [Cloudflare Registrar](https://www.cloudflare.com/products/registrar/), search the desired name, compare renewal cost and TLD restrictions, purchase under an account you control, verify contact email, enable two-factor authentication and auto-renew. A separate shared-hosting package is unnecessary. Keep existing mail and verification records.
7. **Render → service → Settings → Custom Domains → Add**. Enter just the hostname. At the authoritative DNS provider add the record Render shows. For `www` or `app` this is commonly a CNAME pointing to the assigned service hostname without `https://` or a path. For the apex `@` follow the displayed ALIAS, flattened CNAME or A instructions. Remove only conflicting web records after recording their old values. For a VM use its own DNS and TLS instructions instead. Select Verify and wait for HTTPS. Check the canonical redirect, update OAuth origins, callbacks, allowed hosts and API URLs, then rebuild any client with baked-in URLs.
8. **When updating**. Back up persistent data and test restoration. Use staging with isolated credentials, check migrations and keep older clients compatible. Merge reviewed code into the deployment branch and choose Manual Deploy → Deploy latest commit, or use automatic deploy after validation. Confirm the commit in Events and retest. For a failure redeploy the last good build if compatible with the database. Reverting code does not reverse migrations or restore files. Use versioned assets and check cached clients after a web update.

| Symptom | First check |
| --- | --- |
| Repository missing | Correct GitHub owner, installation access and branch |
| Build fails | Root path, case-sensitive names, runtime and lockfile, missing build-time environment |
| No open port or 502 | Start command, public bind address, port, health path and crash logs |
| Blank site or 404 | Publish folder, index file and asset base paths. Add a rewrite only if the app actually uses client-side routing. |
| Login or API fails | HTTPS hostname, callback path, trusted origins, cookies and server credentials |
| Content vanishes on deploy | Disk mount, database URL, backups and number of writers |

[Static sites](https://render.com/docs/static-sites) · [Web services](https://render.com/docs/web-services) · [Domains](https://render.com/docs/custom-domains) · [Deploys](https://render.com/docs/deploys)

## Keep a release record

| Date | Source commit | Version or deployment ID | Tested by | Result and recovery plan |
| --- | --- | --- | --- | --- |
| Fill at release | | | | |
