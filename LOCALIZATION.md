# Adding a language without forking the apps

English and Bengali are the currently enabled educational locales. Hindi and Marathi are placeholders, disabled until reviewed content, user-interface strings, fonts and testing are supplied. A locale is a preference, not a new question ID, source text or separate product.

## Shared registry and interface

- language-config.js is the single offline registry. Add a descriptor with stable lowercase BCP-47-style locale ID, native and English labels, enabled, numberLocale and module readiness/allowlist. Enable only after data and interface review. All native apps stage this common registry alongside other shared assets.
- Supply localized messages by key. Education and play use the shared registry and backward-compatible bn properties; new translations use translations[locale] on the original record. Keep original English fields and stable quiz option order/keys. For stage/subject, use locale-keyed label/outline, retaining bnLabel/bnOutline compatibility.
- The reading-language preference is stored per existing shared education/Prajna scope, not in question IDs. Native persistence accepts a narrowly bounded locale code; registry decides which are enabled. Unsupported preferences fall back to English; old English/Bengali preferences remain valid. No fork required.
- Add a licensed local font and styling for any new script if device's font support is insufficient, verify complex-script shaping, wrapping and legibility; never depend on CDN. Review RTL requirements before enabling RTL.

## Prajna question bank

One reviewed local overlay per subject/locale; base questions, progress and answer keys stay in existing English JSON. Existing biology-bengali.json, chemistry-bengali.json, physics-bengali.json retained unchanged as legacy Bengali.
- Example new Hindi filename prajna/tests/physics-hi.json, Marathi physics-mr.json; similarly chemistry/biology.
- Format: {"version":1,"language":"hi","reviewed":true,"questions":{"<stable original id>":{"sourceFingerprint":"q1-...","q":"...","opts":["...","..."]}}}. Only whitelisted display fields may be translated; source, ID, option count/order, key and taxonomy stay original. Formula and diagram markup remains unchanged. Explicit English fallback if absent/malformed. Generate each new-locale sourceFingerprint using PrajnaQuestionLanguage.sourceFingerprint(original). The signature detects changes to the original question, option sequence and answer key; it does not replace semantic review. Translated options must preserve nonempty entries and any translated structured display fields must retain the original shape. Never alter formulas or graphics while translating prose. Overlay lazy loads when a registered language is selected.
- Localize interface keys prajna.questions.switch, prajna.questions.missing, prajna.source, prajna.notes.switch, prajna.notes.loading, prajna.notes.missing in registry locale messages; other static UI terms can be supplied as part of a full future UI localization, separate from content. Current button toggles EN/BN, cycles all available registered languages when more are enabled.

## Prajna ordinary study notes

One authoritative English HTML per chapter. Reviewed overlays are siblings, e.g. bio-11-01.hi.json, not duplicate chapter layout. Legacy .bn.json unchanged. Use PrajnaNotesLanguage.entries(document,'chapter') to generate sourceFingerprint and exact text keys, translate prose. Store version:1, reviewed:true, language:'hi' for new locales, matching sourceFingerprint, and translations mapping each text key to translated text. Preserve each {{M0}} etc token once, surrounding markup; no SVG/MathML/code/ID translation. Stale/incomplete/malformed overlays show original English with visible notice. Biology linked sections use same overlays.

## Akshara and Swara

Original literary text remains immutable across languages. Future meanings/translations separately keyed by locale, retaining verses/story IDs and source links. Recording title/language distinct from interface language; retain metadata and use translations/aliases for search/UI terms. See module-specific migration notes. Recording streaming policy unchanged.

## New-locale QA before release

1. Review translation accuracy, rights, independently checked question answers, intact option order and formulas/links. Distinguish complete translation vs visible fallbacks.
2. Add locale descriptor, interface messages, local licensed font, reviewed translations. Test with isolated fixture before enabling production.
3. Render phone/tablet/desktop widths. Navigate, switch languages, return, verify progress and answer highlights unchanged, fallback labelled.
4. Stage each app offline and verify only authorized streams online, preference persistence and native packaged assets. Publish only on owner request.
