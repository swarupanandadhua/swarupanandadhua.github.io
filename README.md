# Sanskriti · संस्कृति · সংস্কৃতি

A single, lightweight digital library for learning, literature and music. The website and the installable applications share their content and user interface rather than maintaining separate copies.

- [Open the website](https://swarupanandadhua.github.io/)
- [Download the applications](https://swarupanandadhua.github.io/builds/)

This README is the project handover document and development roadmap. It records the owner's design decisions and content policies, how the library is organized, how to develop and verify it, and which work remains. Follow the latest explicit decision rather than reviving an older, superseded approach. Ask before changing the product scope.

## Contents

- [Modules](#modules)
- [Product philosophy](#product-philosophy)
- [Architecture and navigation](#architecture-and-navigation)
- [Prajna: school and NEET](#prajna-school-and-neet)
- [Akshara: literature](#akshara-literature)
- [Swara: music](#swara-music)
- [Copyright and source integrity](#copyright-and-source-integrity)
- [Developer workflow](#developer-workflow)
- [Application packaging and updates](#application-packaging-and-updates)
- [Quality gates](#quality-gates)
- [Current status and outstanding work](#current-status-and-outstanding-work)

## Modules

The public navigation order is intentional: **Smriti → Medha → Prajna → Chetana → Swara → Akshara**.

| Module | Audience / purpose | Entry point | State |
|---|---|---|---|
| [Smriti](smriti/index.html) (स्मृति) | Classes 1–4 | `smriti/` | Starter lessons and curriculum outline |
| [Medha](medha/index.html) (मेधा) | Classes 5–10 | `medha/` | Starter lessons and curriculum outline |
| [Prajna](prajna/index.html) (प्रज्ञा) | Classes 11–12; NEET Physics, Chemistry and Biology | `prajna/` | Full three-subject study and practice library; ongoing review |
| [Chetana](chetana/index.html) (चेतना) | Bachelor's degree | `chetana/` | Undergraduate starter lessons and discipline outline |
| [Swara](swara/index.html) (स्वर) | Music and audio catalogue | `swara/` | Catalogue and listening links |
| [Akshara](akshara/index.html) (अक्षरा) | Sanskrit and Bengali literature | `akshara/` | Classical library, stories, Bengali literature and catalogues |

The independent **Sangeet media player** Android project belongs in the repository's `player/` folder, not in the six website modules or their offline installers. Its music, video and gallery functions are native and offline; use the same Material 3 colour roles as `site-theme.css` and retain the existing package/signing identity. Do not add a website navigation entry, public download route, app-profile entry, or publish private signing material.

Chetana was formerly called Jigyasa. The old `jigyasa/index.html` is a redirect, not a second library. Earlier Medha (NEET) and Sanskriti (literature) names survive only where an existing native package identity or progress migration requires them. The standalone Bengali app has been consolidated into Akshara. Do not create duplicate folders or duplicate content to accommodate an old name; use compatibility routes.

Smriti, Medha and Chetana now have verified supplemental foundation resources, not complete curricula. Curriculum expansion was resumed by the owner on 31 Dec 2026; all three initial finite milestones completed that day in the private working source. Use the shared bilingual renderer. Do not represent these resources as a completed textbook, examination syllabus or university programme.

## Product philosophy

1. **One source of truth.** Maintain one repository and one shared HTML/CSS/JavaScript/JSON codebase for web, Android, macOS and Windows. Native wrappers handle system-specific storage, installation and updates; they do not independently implement the learning content.
2. **Offline first.** Bundle all content, renderers, required styles, fonts and images locally. Installed reading and practice apps must work without Internet, account registration, advertising or a CDN. Internet is needed only for deliberately opened external content and explicitly requested online features (for example a verified app-update check). Do not claim the website itself can load on an entirely disconnected device without locally supplied files or a working offline cache.
3. **Accuracy and completeness before speed.** Preserve correct source material and independently validate answers, explanations, definitions, equations, figures and translations. A programmatic schema check is a safety net, not a replacement for reviewing what a learner actually sees.
4. **Small, fast and legible.** Prefer concise, useful presentation, compact JSON, scalable SVG and local mathematical notation to repeated raster images and duplicate content. Use local fonts only where needed, optimize legitimate images and avoid unnecessary dependencies; do not bundle PDFs or obsolete source files in an application.
5. **Consistent visual language.** Use the existing Material 3-inspired appearance, typography, spacing, accessible feedback and shared navigation. Design for phone, tablet and desktop instead of separate per-platform UIs. Retain readable text and prevent horizontal overflow.
6. **Stable identities.** Chapter identifiers, verse numbers, question codes and resource IDs support links and saved progress. Do not renumber or regenerate them merely to clean up the display. Preserve app package and bundle identifiers and signing identities across updates.
7. **Meaningful bilingual access.** The educational notes and question bank share the English/Bengali renderer with a persistent language toggle, retaining the same question identity, order, answer key, formula and diagram. Sanskrit literature retains original Sanskrit with contextual Bengali meanings; Hindi is a fallback only where Bengali is unavailable. Avoid unnecessary English or IAST transliteration in Veda/Upanishad displays.
8. **Rights and integrity.** Provide independently authored educational practice, authorized material, openly licensed/public-domain texts and legitimate catalogue links. Preserve authorship and required source notices. A URL being publicly accessible does not establish permission to redistribute its contents.

## Architecture and navigation

Key files and folders (all paths relative to this repository):

| Path | Responsibility |
|---|---|
| [`index.html`](index.html) | Master home page and library search |
| [`apps.json`](apps.json) | Canonical module names, order, entries, module paths, application profiles and stable native IDs |
| [`site-header.js`](site-header.js), `site-header.css`, `home.css`, `site-theme.css` | Shared site header, catalogue, navigation and design |
| `reader-ui.js`, `reader-ui.css`, `verse-reader.*`, `story-reader.*` | Common reading UI and content helpers |
| `education.js`, `education.css` | Shared starter lesson renderer |
| `math-render.js`, `math-render.css` | Shared mathematical presentation |
| `smriti/`, `medha/`, `chetana/` | Each module's `index.html`, `catalog.json` and `resources.json` |
| `prajna/notes/`, `prajna/tests/` | Study chapters and MCQ bank |
| `akshara/`, `akshara/bengali/`, `swara/` | Literature and music |
| [`build-site.py`](build-site.py), [`validate-site.py`](validate-site.py) | Offline staging and static integrity checks |
| [`web2app-prompt.txt`](web2app-prompt.txt) | Detailed native-app requirements; read with this README |
| [`404.html`](404.html), `jigyasa/index.html` | Compatibility redirects and moved-page navigation |
| `builds/` | Published, verified standalone installers, separate from primary source |

Website top navigation links directly to the six module homepages. Individual readers use a left sidebar; navigation and chapter selection belong in the sidebar, not duplicative dropdowns or in the reading area. Keep the sidebar hideable (and automatically hide on content interaction where that behavior is already implemented). Installed apps suppress the master website header and use their own content/navigation drawer.

The deliberate exception to avoiding previous/next controls is the epic story reader: preserve its bottom-left Previous and bottom-right Next controls, disabled correctly at each collection's boundaries. Do not cross from one epic or reading level into another.

#
### Smriti visual-first child practice
The child chooses Class 1–4, then enters a continuously shuffled, age-appropriate sequence without a subject/activity picker. Meaningful visual choices, one challenge at a time, short action labels (Submit) and accessible familiar icon-only controls (undo/retry) replace long directions. Correct submissions advance automatically; three incorrect attempts enable Retry later, which defers the same challenge and requeues it after fresh challenges. Generate valid new numeric, clock and graph variants and keep skill-specific correct/incorrect practice statistics locally. No tracking, sign-in, competitive timers or external network dependence. Preserve full bilingual lessons, explanations, keys, game definitions and the learning-pathways guide under a clearly separate grown-up library. Prefer Smriti-specific rendering, do not affect Medha or Chetana. Test actual bilingual mobile/desktop flows, correct/incorrect feedback, deferred challenge identity/requeue, persistence, accessibility, generated constraints and original deep links. The child flow is not a complete official curriculum claim.

## Adding new educational content

Use stable, human-readable identifiers. Each starter module has a catalogue of stages/subjects, resource IDs and status, plus a resource JSON document containing concept, example, activity and practice items. The catalogue and resource document IDs must agree. Label starter resources accurately and distinguish planned topics from published content. Maintain the shared renderer. Avoid creating new bespoke layout/quiz logic for each module.

## Prajna: school and NEET

### Organization and scope

- Offer **NCERT-Extract / Study Notes** and **QBank** as entry points under Prajna. Biology discovery groups related topics (Botany, Human Physiology, Ecology, etc.), even when textbook chapters are in different classes. Chemistry was developed organic first, then inorganic and physical; Physics follows conceptual chapter ordering.
- Preserve the original chapter/section hierarchy and relevant official syllabus boundaries. Align the current syllabus with an authoritative NMC/NTA edition; verify changes rather than guessing. Older excluded material can be classified as Old NCERT instead of silently mixing it into current practice. Older tags can remain stable after a question is moved to its scientifically correct chapter.
- Preserve the full information of authorized textbook extracts, headings, examples, diagrams and factual details; do not silently turn an extract into a summary. Independently authored study notes should be clearly differentiated from source text. Include approved syllabus-relevant material beyond the primary NCERT text where necessary; do not include JEE Advanced, Olympiad or other out-of-scope material.
- Topic-wise practice belongs near the related notes section, with a chapter-level end exercise as appropriate. Use stable anchors and concept mappings between notes and the question bank. The user wants compact learning notes, not oversimplified summaries that omit material.
- For Plant Kingdom and Animal Kingdom, organize comparable features together in compact tables. Start with authoritative examples (scientific names where present in the source). Include classification criteria, distinctive anatomical features, reproduction, fertilization, development and larval stages where relevant. Provide a small, legible image for each NCERT animal example, with original or properly licensed assets. Keep organism examples and terminology aligned with the intended edition.
- Private handwritten Physics revision cheatsheets are excluded from the public source, site and future builds. Never create a Bengali overlay or publish any of the private study material. Ordinary Physics notes are part of the 80-chapter bilingual library. General print output, when requested, should separate readable single-column screen display from compact two-column A4 print formatting, preserving every distinct formula and diagram while eliminating exact duplicates.

### Files, rendering and bilingual content

- `prajna/notes/chapters/catalog.json` lists 80 ordinary chapters (32 Biology, 20 Chemistry, 28 Physics). Source chapters are HTML; sibling `*.bn.json` overlays hold reviewed Bengali text, with the same anchors and exact matching source text / math-token fingerprints. `notes-language.js` is the shared text-overlay engine; do not duplicate page geometry, SVG or equations.
- `prajna/tests/biology-mcq.html`, `chemistry-mcq.html`, `physics-mcq.html` load grouped subject JSON datasets. `*-bengali.json` overlay translations keyed by immutable question ID. `mcq-language.js` uses the shared preference key `prajna-question-language`, also used by notes. Preserve legacy language preference migration.
- Every question must retain its stable internal `id` and public `questionCode` (e.g. C.11.12.751). Keep primary chapter mapping, option order between English and Bengali, and zero-based correct answer indices (or reviewed multi-answer structures). Preserve the existing JSON schema and current UI; study source files before altering them. If intentionally changing options, remap the answer and Bengali option order together.
- Translate stems, options, explanation text, matching tables, and meaningful diagram labels where necessary; keep the same shared figure/molecule/formula source. Retain readable standard West Bengal Bengali terminology, with familiar scientific English terms in parentheses as appropriate. Prefer official Bengali exam text where authorized and available; mark a translation from English as a translation, not an official Bengali paper. English fallback on untranslated records is only a fallback, not verified Bengali coverage.
- For math, use proper LaTeX such as `\frac{a}{b}` rather than informal a/b in a displayed expression; render radicals, exponents, subscripts, vectors, matrices and chemistry notation correctly. Use scalable SVG for geometric figures, circuits, graphs and chemical structures, and local equation/molecule renderers. Prefer independently drawn diagrams over copied protected graphics, retain required attribution for authorized source illustrations, and inspect actual small-screen rendering.
- Keep matching-list tables, statement numbering, diagrams and option-only diagrams readable and properly aligned. Do not substitute bare molecule names for structural formulas in questions that require the structure.

### Question-bank integrity and practice flow

1. Independently author concept-equivalent NEET-level practice questions instead of performing superficial word substitutions or answer shuffles on coaching material. Independently solve each problem, use one correct option unless an explicit multi-select is needed, and create distinct plausible distractors. Correct mathematical/scientific and OCR errors.
2. Preserve immutable IDs/codes and audit provenance during replacement. A genuinely independent original should not show redundant coaching brand names. Source-protected, licensed/adapted or official questions must retain necessary attribution; distinguish official PYQs, independent practice, unofficial replicas and scientifically adapted items. Never remove required attribution or make a paraphrase appear rights-cleared.
3. Check authentic exam-source answer keys against the final official booklet/key rather than an unofficial provisional answer. Clearly disclose cancellations, dropped items, ambiguous or adapted questions, and uncertain source/answers. Do not invent a key. The May 2026 canceled attempt is not a final scored paper.
4. The card header must show the owner's stable code and copy icon, not a redundant "Question N" label or a coaching-source label for independent practice. Retry is top-right and Done is bottom-right, both accessible icon-only controls. Correctness is indicated by color rather than extra correctness text. Preserve four options, choice order and accessible interaction.
5. A wrong latest answer moves the question to Retry; a correct latest answer moves it to Done, removing it from other practice sets. Manual Retry/Done works even when a key is unverified. Progress should be automatically persisted locally and survive closing/reopening and compatible signed updates. No manual backup/restore file-picker UI on the website; do not erase progress silently or claim persistence after uninstall/clear app data. Provide an app-only chapter-scoped reset with confirmation, never reset unrelated chapters. The website must not expose the app-only reset.
6. Verify in both languages on phone-size and desktop-size actual practice cards. Check question counts, unique IDs/codes, nonempty translated options, answer-index and chapter alignment, diagrams/tables math, correct clicks, Retry/Done and chapter navigation.

## Akshara: literature

### Sanskrit collections

Akshara combines the Sanskrit and Bengali libraries. Its homepage prominently highlights the **Ramayana, Mahabharata and Śrīmad Bhāgavata Purāṇa**, with other literature groups available in the sidebar.

- `akshara/veda/` includes the four Vedas and Muktika Upanishad collection. Preserve original mantras and verse numbering. Sanskrit is the primary text; prefer contextual Bengali meanings, Hindi only when Bengali is not available. Do not display redundant English/IAST or duplicate verses simply to hold a second meaning. Retain sound word divisions where warranted by the edition.
- `akshara/purana/` has one shared reader (`purana.html`), a catalogue and per-Purana indexes/data. Organize by Khanda/Skandha/chapter according to the source. Preserve chapter/verse sequences, merge unnecessary splitting where appropriate, and group speaker lines with the correct following verses. Clearly identify gaps or uncertain readings, do not invent missing chapters or variant material.
- `akshara/kavya/` holds original Ramayana and Mahabharata texts and independently written source-grounded prose (`गद्यकथाः`) and simpler Sanskrit stories (`सरलकथाः`). Keep each in source kāṇḍa/parva order, with reciprocal pointers between originals and stories. Convert verse to natural prose only in the derived story collection, not in the original works. Use concise natural Sanskrit titles, avoid repetitive "कथा" suffixes and redundant labels such as "(पूर्वसंग्रहः)". Savitri belongs in Āraṇyaka Parva. Treat appendices distinctly.
- Bhagavata's existing 92 simple stories cover all twelve Skandhas. Preserve IDs, source links and Bengali meanings. The owner's highest-priority extension (1 January 2027) is independently authored **सरलकथाः and गद्यकथाः for Śrīmad Bhāgavata, Śiva Purāṇa and Viṣṇu Purāṇa**, covering as many important incidents across each complete text as practicable. Use the local primary-text order and actual part/chapter IDs, not a generic composite mythology. Each story must make sense on its own: introduce the characters and their relationships/context, narrate a coherent episode and reach a meaningful conclusion. There is no fixed word target; choose the natural length needed, avoid excessively short or verbose versions. The simpler level uses accessible Sanskrit, while the prose level has richer idiomatic Sanskrit and contextual detail. Supply independently written Bengali meanings at both levels. Do not invent episodes for non-narrative ritual or philosophical sections, or rewrite original verses as part of this process.
- All three are highlighted on the Akshara homepage with original-text, simple-story and prose-story links. The story pages share the existing reader implementation (`akshara/purana/bhagavata-stories.js`) with book/level data attributes; retain existing Bhagavata URLs. Each book's `stories.json` and `prose-stories.json` are distinct from original verse data; use stable paired IDs and source references. Chapter reader links back to both retellings, sidebar permits same-episode level switching when a matching counterpart exists, and Previous/Next stay within the current book/level. Validate both reading levels and source navigation at mobile and desktop widths, including exact language rendering, accessible search and offline behavior.
- Classical Sanskrit, Gita, grammar (including Aṣṭādhyāyī, Dhātupāṭha, Laghu Siddhānta Kaumudī, Amarakośa), yoga and stotra resources use the same library and shared reader conventions.

**Proofreading method:** compare original printed or authoritative editions, preferably more than one when readings differ. Adjudicate and keep one best-supported reading, record significant uncertainty without inventing text, and correct only demonstrable transcription errors. Preserve original Sanskrit wording. Independently compose contextual Bengali word meanings/connected meanings for every recoverable word/phrase where possible; do not mistake incomplete generic particle glosses for a complete translation. Avoid redundant padaccheda/pathantara metadata display: keep useful original verse/anvaya context and clear word meanings. For split/merged data preserve chapter links and verse identities.

### Bengali collections

- `akshara/bengali/` contains Tagore, other authors, classical/modern story readers and their dataset directories. Preserve author-specific collections, literary titles, paragraphs and exact original wording.
- Compare OCR and broken paragraphs against authoritative printed editions; repair verified OCR/punctuation/paragraph errors only. Do not paraphrase or modernize an original story/poem; keep derived translations/summary separately identified. Remove actual duplicates, not intentional variants or unique works.
- Never assume modern authors' works (including Debarati Mukhopadhyaya and Avik Sarkar) are public domain. A catalogue entry and a link are preferable to copying a work without permission.
- Consult `akshara/bengali/licenses/BENGALI-MODERN-SOURCES.txt` and other licence files. Keep required attribution, appropriate licence and change notices with licensed works. The CC BY-SA 4.0 Swapna Bhattacharjee collection (11 stories) needs its exact permission verification and licence compliance. The recorded Kisholoy CC BY-NC-ND 3.0 collection (45 stories, 18 authors) permits qualifying noncommercial unmodified redistribution only; three separately OCR-corrected files must not be republished as modified texts without authorization. Keep unresolved items catalogue-only where needed. Verify permissions/attribution for other contemporary authors before incorporating full texts. Do not consider a noncommercial site a blanket licence.

The targeted Akshara proofreading backlog is a future staged task, not a claim that all literary texts are already word-perfect. Completed work includes the earlier Upanishad checks, initial Brahmanda Purana chapters, some Bengali stories and epic expansion. The complete source and remaining glosses require further individual comparative review.

## Swara: music

Original user-supplied compositions may be hosted in `swara/audio/` on the public website with embedded lyrics. All APK, DMG and EXE payloads exclude audio/video binaries; only the catalogue and UI are offline. Playback opens the trusted same-site HTTPS media stream only after an explicit Play press, with an offline/retry message when unavailable. Native CSP allows only that exact media origin/path; no new general network capability.

- `swara/music.json` contains the local catalogue of selected Bengali and Hindi singers, song titles, performer, album/movie, original release year where verified, and listening links. Keep titles clean (remove uploader boilerplate and duplicate artist/year tags), retain stable track IDs and distinct performer/album/year/link fields. Deduplicate only genuinely duplicate entries; distinguish different renditions.
- `swara/lyrics.json` contains original, user-provided or newly composed Sanskrit lyrics only. Separate text from audio, show optional Bengali verse meanings, preserve the exact recording lyrics, and distinguish new Rigvedic-inspired songs from authentic ancient hymns. Only YouTube listening/search actions are rendered; retained service/source metadata is not displayed as navigation.
- Metadata, discovery and sorting should work offline. The catalogue excludes media binaries and lyrics; recording files and embedded lyrics may be hosted only for authorized original compositions on the website. Open intentional YouTube/Spotify/JioSaavn or other verified listening links in the appropriate external player/browser. Do not make media availability essential to loading the catalogue; a search link is not the same as a confirmed recording.
- Keep collection-year fallback distinct from known original track release year. Preserve user-provided individual links and playlist recording IDs (including Bengali and Hindi Gita recordings); Marathi Gita is excluded by owner preference. Do not confuse playlist links with individual recordings. Direct streaming is authorized for user-supplied original recordings only; verify links, proper range/stream behavior and access; never make the website depend on a private Google Drive folder.
- The music catalogue is distinct from a native offline audio player. Future native player changes require an explicit task: local scanning, play/pause, shuffle/repeat, playlists, history, metadata and audio tooling should not silently add protected music to the repository.

## Localization architecture

The [localization guide](LOCALIZATION.md) documents how to adopt new languages with the single registry and renderer. English and Bengali remain the only enabled educational languages for now; additional languages are not shown until the owner validates their translation data. Preserve original literary texts, question IDs, progress, mathematics, source references and existing Bengali overlays.

## Copyright and source integrity

- Keep originals, source permissions, notices and user-provided private study/reference material appropriately separated. Do not add original copyrighted PDFs or restricted publisher assets to the public repo, app package or downloadable source. Merely hiding a link does not make a public repository private.
- For Prajna, independent original practice and verified translations are the target. Existing supplied PW/ALLEN/Aakash/MTG questions need a genuine independent replacement process, not superficial rewriting. The 286 practice replacements for the December 2026 MTG material were independently authored; restricted source extraction remains private. NCERT text, figures, official NTA exams, third-party fonts/illustrations and source archives have their own rights requirements. Review them separately before public/commercial release; no blanket copyright clearance is claimed.
- A licence may require attribution, a source link, noncommercial use, no derivatives, or ShareAlike. Retain required notices even if the reader interface avoids clutter. Do not remove external references before authorized offline material is actually copied. For unlicensed modern literature or music use catalogue metadata and authorized links rather than content reproduction.
- Original classical literature should be drawn from verified public-domain or authorized editions; a modern translation, editing, commentary or recording can still be protected. Do not synthesize missing protected text or source graphics.
- Never commit credentials, signing keys, auth sessions, personal information, private source files, private PDFs, or user study overlays. Do not publish an unchecked archive simply because it exists in the working folder.

## Developer workflow

The website is static and does not require a production backend or package installation for ordinary content browsing. Start a local HTTP server from the repository root (opening HTML as `file://` may block local JSON fetches):

```sh
python3 -m http.server 8000 --bind 127.0.0.1
# Open http://127.0.0.1:8000/
# Run source validation
python3 validate-site.py
```

The validator parses JSON, optionally checks JavaScript syntax with Node, and checks local links and catalogue destinations. A full source checkout with the release directory available is necessary when checking the download link; a source-only archive may omit the existing builds intentionally. Treat broken references or malformed JSON as errors, not merely cosmetic.

### Making and releasing changes

1. Work on the existing repository/working source, not a newly reconstructed divergent copy. Understand the latest configuration, source/rights rules and relevant data shape first.
2. Make reversible edits in the working source and retain a verified checkpoint. Preserve current working features, IDs, compatible paths and uncommitted work.
3. Use targeted actual rendering/interaction tests in addition to static validation; inspect mobile and desktop, English and Bengali, with representative diagrams and text.
4. Do not frequently commit, build or push ordinary changes. Accumulate verified changes; commit and push **only when the owner authorizes the release**. A source-only push must not modify existing published installers. Do not pull/merge automatically into a divergent checkout, rewrite Git history, logout, or erase someone else's work. If remote changes conflict, inspect and surface the issue.
5. Before pushing, inspect the actual diff and exclude private/restricted source material, obsolete copies and accidental large files. Preserve required notices.
For a release containing `player/`, use the checked-in GitHub Actions Pages workflow and configure Pages to deploy from GitHub Actions **before the player source is pushed**. The workflow uploads only the allowlisted `build-site.py --web` output, never the repository root. Confirm `/player/` and a known source-file URL return 404 after deployment; verify all six web modules, old redirects and nine existing installer URLs still work. The player source remains browseable in the GitHub repository itself. Do not change the live deployment source or push until the owner authorizes that release.

6. After pushing verify GitHub's remote commit and Pages deployment, check key live routes and redirects, and report total repository size, compressed source-only size excluding `builds/`, and the size of each installer (identify which are unchanged). Report precise progress and verified results; don't claim final completion for partially translated questions.
7. Maintain this README as a short current handover reference rather than an ever-growing per-batch transaction log. Track meaningful remaining work, and update the progress snapshot as coverage changes.

## Application packaging and updates

The content-bearing packaged profiles currently are Prajna, Akshara and Swara. Version 1.7 updates three Android APKs and three macOS DMGs; existing Windows EXEs remain at version 1.6 unless explicitly requested. Smriti, Medha and Chetana are web starter modules; new native packages may be made only when requested.

```sh
python3 build-site.py /tmp/prajna-stage --app prajna
python3 build-site.py /tmp/akshara-stage --app akshara
python3 build-site.py /tmp/swara-stage --app swara
python3 build-site.py /tmp/chetana-stage --modules chetana-college
python3 validate-site.py --stage
```

Use a **new output directory outside the source tree** for staging. The native wrappers load stage assets locally. Staging is not the same as compiling/signing native installers.

- Stable native identities: Prajna retains `in.swarupanandadhua.medha`; Akshara retains `in.swarupanandadhua.sanskriti`; Swara retains `in.swarupanandadhua.swara`. Maintain existing compatible signing identity, version code increment, local progress keys and profile paths.
- Finished installers in `builds/` use stable, unversioned filenames: `Prajna.apk`, `Prajna.dmg`, `Prajna.exe`; `Akshara.apk`, `Akshara.dmg`, `Akshara.exe`; `Swara.apk`, `Swara.dmg`, `Swara.exe`. Do not replace any release file unless a build release is requested.
- Android: deliver a signed installable APK (not AAB only), verify package/version/signature, include offline local assets and only explicitly required internet access for updates/listening. Do not expose private signing keys.
- macOS: deliver mountable DMG holding an app bundle, ideally universal arm64/x86_64 for supported macOS. Use WKWebView or bundled offline runtime; no separately installed Node/Python/web server. A private temporary local server, if used, must bind loopback. Be accurate about signing/notarization and tested architectures; never instruct users to disable Gatekeeper.
- Windows: deliver self-contained EXE for the supported architecture; verify packaging and clearly distinguish untested physical installs. Preserve SmartScreen safeguards.
- Native update process is explicit, not silent: a signed manifest plus SHA-256 check, Android package/signing-certificate match before launching installer, verified DMG on Mac or EXE on Windows. Installation and signature checks remain necessary. Never bypass security protections. Compatible updates must preserve progress and local settings. Older unsupported packages may require a one-time manual compatible update.
- Future mobile verification/backend work is not a dependency for offline learning. If implemented, use the selected Firebase/mobile-number verification requirement (not email), keep the core library usable offline, and review privacy/access before release. Do not claim it is live until implemented and tested.

## Quality gates

Before marking a feature complete or releasing:

- [ ] The entry point loads; all reference paths resolve; JSON and JS parse; no obsolete/duplicate content or private/restricted assets in the intended release.
- [ ] The website works responsively, with correct sidebar, routes, search and legacy redirects; package profile has no website master top bar.
- [ ] Language toggle persists, notes and questions share it and use the same rendering mechanism, no untranslated fallback presented as completed.
- [ ] For practice, stable IDs and question codes are unique and preserved, options and keys match across languages, independent answers solved, source adaptations and attribution honest, Retry/Done/reset and progress preserved.
- [ ] Math and chemical formulas, SVG figures, tables, diagrams, images and accessibility actually render clearly on phone and desktop; no overflow.
- [ ] Original literary text preserved, OCR/translation verified, source links/verse navigation retained; copyright/licence audit not bypassed.
- [ ] Offline staging succeeds; real offline native run, signature/package/version, bundle/DMG/EXE format, update behavior and persistence tested where possible. Report explicitly if physical OS installation/notarization could not be tested.
- [ ] The owner authorized the scope of the release. Verify deployment, provide exact sizes and report any remaining work.

## Current status and outstanding work

<!-- PRAJNA_PROGRESS_START -->
**Working snapshot (31 December 2026):** 8,928 of 8,928 MCQs independently reviewed and bilingual (Biology 4,267/4,267; Chemistry 2,786/2,786; Physics 1,875/1,875). All questions in the current bank are bilingual. All 80 ordinary study chapters have reviewed Bengali overlays. The working snapshot may be ahead of the live release and existing installer version.
<!-- PRAJNA_PROGRESS_END -->

- [x] Complete and verify the bilingual QBank: all 8,928 question IDs have English and Bengali stems/options. Remove unused legacy question images from distributed content. Release only after the owner-authorized installer variants are verified; rights audit remains separate.
- [x] Implement the common English/Bengali toggle and all 80 ordinary chapter overlays; preserve math, anchors and diagrams.
- [x] Standardize custom question tags, copy, Retry (top-right), Done (bottom-right), correct answer colors and shared renderer.
- [x] Rename undergraduate Jigyasa to Chetana, retain old bookmark redirect.
- [x] Exclude the private handwritten Physics revision page from public working source. Verify the live deletion after deployment. Existing installer archives and repository history are distinct from working source.
- [x] Create topic-grouped study notes for Biology/Chemistry and all 28 Physics chapters; connect concept practice and restore source-related figures/keys. Continue auditing syllabus classification and rights as needed.
- [x] v1.6/code 7 published with all nine verified installable artifacts after completing Prajna bilingual MCQs and notes. Subsequent Swara recording source-only push was verified; its native playback will stream online.
- [x] v1.7/code 8 published on 1 January 2027 (commit `9ccaa7229c15b7390f2728f0eb49df2940953eaf`); six Android/macOS installers verified at release. Existing Windows v1.6 files are retained unchanged and not registered as v1.7 updates. No automatic publication or Windows rebuild.
- [x] v1.8/code 9: six verified Android/macOS installers with unchanged application identities; signed manifest, 273 Purana story pairs, source-checked literature, guided Smriti sessions, expanded school and undergraduate resources, and eight Swara lyrics. Native physical-device installation and macOS notarization remain untested.
- [x] Akshara targeted Sanskrit proofreading milestone: all 350 standalone simple stories of Ramayana, Mahabharata and Śrīmad Bhāgavata, plus chapter 19 of Brahmanda Purana. Broader texts remain future individual review (4–12 h per selected major text for a targeted pass; large Puranas may take much longer; full coverage is not implied).
- [x] Akshara Bengali literature initial targeted proofreading: 60 works with 1,055 print-confirmed correction locations; the targeted Kapalkundala review is complete. Further corpus-wide review is a future task, original wording and publication rights retained.
- [ ] Review rights of all material for public/commercial distribution: official exams, NCERT extracts/figures, original/third-party assets, modern literature notices and permissions. Retain restricted material privately; do not deploy it merely by hiding navigation.

### Verified curriculum foundation milestones and next steps

The owner authorized resuming all pending and deferred work in parallel on 31 Dec 2026 and continued broader school/undergraduate expansion and literature proofreading on 1 January 2027. The following is a verified **unpublished working-source checkpoint, 1 January 2027, 10:05 IST**. v1.7 remains live; the later changes are not yet pushed or packaged. Work in bounded, source-aware quality milestones. Nothing here implies complete official board or degree alignment; use rights-safe board/edition or degree/course mapping.

| Module | Verified foundation | Roadmap and indicative future working time |
|---|---|---|
| Smriti | 360 English/Bengali lessons (90/class), 1,072 paired practice questions, 28 interactive games (73 challenge variants) | [Curriculum map](smriti/CURRICULUM-MAP.md); further Classes 1–4 alignment **8–16 h** initially |
| Medha | 276 bilingual lessons (46/class), 1,068 paired practice questions across the five subject groups | [Curriculum roadmap](medha/CURRICULUM.md); further Classes 5–10 alignment **16–30 h** initially |
| Chetana | 312 bilingual undergraduate lessons, 696 paired practice questions, all 24 disciplines; prerequisite-linked examples and selected intermediate topics | [Curriculum roadmap](chetana/CURRICULUM.md); further depth **4–8 h per selected subject** |

Working total: 948 lessons and 2,836 paired bilingual questions, +374 lessons and +1,104 questions relative to v1.7 (574/1,732). Original v1.7 learning records and all previous game definitions are unchanged. New lesson and game batches were tested in the actual English/Bengali reader at mobile/desktop widths, with answer feedback, no horizontal overflow, page errors or unintended network requests. Smriti includes four connected grade-specific projects, script-specific literacy, visual numeracy and accessible native touch/keyboard educational games. Medha documents grade-by-subject outcomes; Chetana documents prerequisite links and discipline-specific gaps. Further planned coverage and formal syllabus alignment remain incomplete. The extensible shared language registry supports additional locale overlays without duplicating source records, answer/progress identities or renderers; future Hindi and Marathi remain disabled until reviewed. See [LOCALIZATION.md](LOCALIZATION.md).

**v1.8/code 9 release content (1 January 2027):** The main narrative pass for the three highest-priority Puranas is complete and verified: 82 Śiva pairs (all 12 local parts and Jyotirlingas), 83 Viṣṇu pairs (all six aṃśas), 108 Bhagavata pairs (all 12 Skandhas, 92 original simple stories preserved and 16 supplemental pairs). In total, 273 matched सरल/गद्य story pairs, 454 newly authored individual narratives, 92 existing simple stories preserved, and 1,092 actual responsive reader views verified. Source-aware meaningful episodes only, not an exhaustive retelling of ritual or doctrinal material. Homepage highlights and shared six-route story reader retained. Connected source-verse Bengali meanings reached 3,417 additions beyond v1.7, including all 33 chapters and 1,476 non-heading entries of Bhagavata Skandha 3 (no gaps), alongside earlier work. Bengali original-text review: 85 completed selected works and 1,478 source-confirmed correction locations, including Anandamath's 47 existing sections, Devi Chaudhurani's complete 42-chapter existing narrative, and Srikanta first part (12 chapters, 777 paragraphs, 44 corrections; original historical spellings preserved). Smriti 368 bilingual lessons/1,096 paired questions, 28 original games/73 authored variants, and 50 grade-specific mixed practice skill entries including dynamic clocks, histograms, image sequencing and visual quantity comparisons. Class-only visual-first mixed practice, automatic advance, three-error Retry later and requeue, and persistent per-skill stats verified across mobile/desktop and both languages; adult lesson library and pathways retained. Medha 300 lessons/1,164 paired questions, 50 per class; Chetana 360 bilingual lessons/792 paired questions across 24 disciplines. Swara title corrected to उषसि जागर्ति, redundant labels and Spotify/Apple Music actions removed, eight Sanskrit lyric sets (76 verse/chorus sections) with optional Bengali meanings for previously translated songs, including line-by-line meanings for ध्रुवं वां सख्यमस्तु; the newly supplied अग्निं वयं हृदि नित्यं धारयामः is Sanskrit only; original audio remains streamed and excluded from native package. The six Android and macOS installers for v1.8 were generated from this verified content. Deployment is handled by the Pages workflow; check the live signed release manifest before installing.

The v1.7 release includes the initial targeted Bengali review (60 works and 1,055 print-confirmed correction locations) and all 350 standalone Sanskrit stories (98 Ramayana, 160 Mahabharata, 92 Bhagavata), including 700 successful responsive reader checks. The unpublished 1 January working checkpoint adds 20 Tagore works (161 correction locations), all 10 chapters of Baradidi (78), and all 16 chapters of Devdas (72). The cumulative figure is 82 completed works and 1,366 correction locations, subject to the selected edition rather than a critical-edition claim. Devdas includes a source-confirmed duplicated-dialogue repair. New Sanskrit Bengali connected meanings cover Brahmanda Purvabhaga chapters 20–25 (701), Bhagavata Skandha 1 (830), Skandha 2 (410), and Skandha 3 chapters 1–8 (323), a total of 2,264 additions beyond v1.7. All original Sanskrit, numbering, word glosses and meaningful local/edition variants are preserved. Each changed reader chapter or work was tested at 390 and 1280 CSS pixels. Broader review is ongoing. The standalone Sanskrit story revision, targeted Brahmanda Purana chapter 19 Bengali meaning pass, and native Sangeet 5.7 feature milestone are complete. All 32 chapters of Kapalkundala were checked against the 1870 second edition, with 212 verified corrections and all 766 paragraphs checked at both reader widths. Original wording, historical spellings and edition-specific ending were preserved. Brahmanda Purana Purvabhaga chapter 19 has Bengali meanings for all 197 numbered verses and its colophon; original Sanskrit text, earlier translations and verse numbering are unchanged. Uncertain source readings are documented, not conjecturally corrected. Keep working records separate from publicly deployed material; these counts are a dated checkpoint, not a claim of exhaustive proofreading. Native Sangeet source is in `player/` and is excluded from website and other app bundles as described above. Private Sangeet 5.7 includes content-aware audio repair, broad media discovery, gallery swipe/slideshow, trash, photo/video renaming and non-destructive photo edits, local/embedded lyrics, optional picture-in-picture, quick video trim and Finder-style bulk renaming with literal or regex replacement. Android-native decoder validation and the missing FFmpegKit runtime dependency have been corrected in the signed test APK; both supplied audio examples recover exactly in host tests, and a later owner screenshot shows a repaired copy playing; all individual files and device-specific interactions remain unverified. Never transcode or overwrite a source file silently. The 5.7 UI adds compact native icon controls and a background-work dialog that can be hidden and reopened; the UI was compiled and host-tested. All requested features have been implemented, compiled and host-tested; physical Android interaction and device-specific codecs remain to be verified. See [player/README.md](player/README.md).

### Standalone Sangeet player (repository-only Android module)

- Source path: `player/`. Native Android app package `in.swarupananda.music`, independent of Swara's web catalogue and the other three packaged learning/library applications. The current privately delivered version is 5.7 (versionCode 12); later development stays private until tested. Preserve the package ID, storage/playlist data and original signing identity on update.
- Product: offline local Music, Videos and Gallery, using the website's light Material 3 color roles, automatic media discovery and folder browsing, playlists/queue, background music, song metadata tools, video resume/seek/speed/aspect/track controls, gallery swipe/slideshow, trash/rename, crop/rotate/flip/resize saved as new copies. Support conventional audio/video/photo formats where the device's decoders support them; use content detection, not filename extension alone.
- Audio recovery: `Repair` supports selected or explicitly picked files; detect malformed metadata or mismatched containers, validate structure and decode, preserve recoverable metadata, and save separate repaired copies with the correct format by default. A sample with an erroneous leading ID3 tag and an actual MP4/AAC payload can recover without transcoding by removing the invalid prefix and retaining the original container bytes. Never append ID3 to a non-MP3 container. Do not claim a repair succeeded unless it was actually validated. The Android decoder is primary with strict native fallback; preserve original media and use only authorized supported platform access.
- Implemented owner-selected additions: safe offline embedded lyrics display/edit for true MP3 and supported unfragmented M4A layouts, local lyric file support, picture-in-picture where supported, quick keyframe-aligned video trimming to non-destructive copies with actual boundaries disclosed, and visible video speed control. Bulk rename offers Add Text before/after basename or Find and Replace (literal default, optional bounded Java regex and capture groups), previews each result with folder, preserves extensions and file bytes, skips invalid/unchanged/colliding names and swaps rather than overwriting. Bulk operations apply to indexed selected audio, video and photo files only, subject to Android write access. No dark theme, equalizer, sleep timer, subtitles or duplicate-photo finder. Keep Sangeet offline: no AI API or YouTube discovery integration (owner expressly discarded the idea). Keep the interface compact: native Material-style icon controls with accessible labels/tooltips, compact contextual action bars, and a dismissible/reopenable background task dialog with genuine progress counts where available. Hide must not cancel tasks or block music playback when safe.
- Build: see [player/README.md](player/README.md), [player/build.sh](player/build.sh) and [player/QA.md](player/QA.md). Supply Android API 35 platform/build tools, ECJ 3.39.0, pinned mp3agic 0.9.1, FFmpegKit audio 8.1.9, and **both** smart-exception-java and smart-exception-common 0.2.1 to `PLAYER_LIBS`. Set `ANDROID_JAR`, `ANDROID_BUILD_TOOLS`, `ECJ_JAR`, `PLAYER_LIBS`, then run `cd player && ./build.sh`. For a signed private upgrade, provide the separately stored original key and password file through the script's environment variables; never add them to source control. Keep dependencies pinned and verify the actual APK signature, package/version and required classes.
- Website isolation: the GitHub Pages workflow stages only explicit web module assets using `build-site.py --web`; all three existing native-profile stages exclude `player/` too. Do not add it to the top navigation, `apps.json` or website downloads. At the next authorized release, configure Pages to deploy from GitHub Actions before pushing the source module and verify direct `/player/` website requests return 404, while source is visible within GitHub's repository browser.
- Source-only module: no APK, dependency archives, signing assets, local/private media or user-file fingerprints. Build outputs and private QA artifacts stay outside source control. Host regression tests are documented; add real Android installation, editing, repair and gallery playback checks whenever a device is available, and distinguish those from compile/host tests.

### Prior development milestones

- Consolidated separate Sanskrit/Bengali literature into Akshara and reorganized all six modules into their current routes. Preserved compatibility and independent application IDs.
- Preserved the original epics and extended independently authored source-grounded stories at simple and detailed prose reading levels, with correct chronological order and linked verse/chapter pointers. Story navigation and title cleanup were tested.
- Puranas were consolidated under a shared reader, expanded to the eighteen Mahapuranas catalogue, and structured according to their original divisions. Remaining uncertain source readings and missing or incomplete meanings require further source verification.
- Extended Veda and Upanishad availability, corrected contextual word meanings in selected works, and performed source-aware Bengali OCR cleanup on selected stories. Preserve all of this work during further review.
- Swara metadata was normalized, including Gita links, selected artists and user-provided individual recording links. Native catalogue contains metadata and links only; website hosts authorized original compositions streamed online, never bundled.
- The NEET practice bank has 8,928 stable question identities. Original practice replacements, prior original practice and supplied official/exam-replica items are tracked distinctly. Always verify the latest counts from the data rather than relying on an older release or historical checkpoint.
