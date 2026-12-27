# Fyzika pastelkou — 2026-12-27, staženo z webu

Na žádost autora aplikace na jenda.cool už není. Soubory k vydáním, obrázky a ikona
zůstávají v tomto repozitáři, ale na web se nenasazují (`.vercelignore`).
Záznam z databáze (id 29, 32 zahájených stažení) je v `tools/zalohy/fyzika-pastelkou-29.json`.
Návrat: vrátit commit s odebráním a vložit záznam zpět do tabulky `apps`.

---

Záznamy o dřívějších vydáních níže jsou beze změny.

# Fyzika pastelkou — 2026-09-20, clearer next actions

Release **0.1.22-android.24 (code 24)** highlights the next lesson after
completion in green with an arrow, or the lesson picker at the end of a topic.
Start/resume is orange, selected options use a check mark and soft green,
and deletion has a red outline. Rotation and large text preserve the emphasis.
Shared physics, mission rules and saved formats are unchanged.

Signed APK: **14,313,183 bytes**, SHA-256
`6d327dc1a81fa45d6b284b973c81596f26df55ab34f79dff04dc5fcef4454a55`.
The original production certificate is preserved:
`c1048ef98487ca8d28898123d9c68cbba49c4d17521484d1e3284b21c52e410f`.
V3 signature, 16 KB ZIP/ELF alignment, ARM64, Android 9 minimum, no INTERNET
permission and a non-debuggable manifest were checked. Installed base.apk
matches the signed release exactly.

Upgrade from the exact public code 23 APK preserved all ten data files after
installation and first launch in a disposable API35 emulator. All 24 Android
instrumentation and 31 Swift release tests passed; Android lint has zero
errors and four existing warnings. The required GPU test completes a lesson
and follows the next action across desktop, tablet orientations and large text.
Full core regression: 1,831 passed, three known content-gate failures (75
missing recorded solutions), 26 ignored. These alpha limitations remain open,
as do physical tablet, pen/palm, Windows and child/teacher acceptance.
GitHub Actions remain disabled; these results are local QA.

Only Fyzika's cs/en release text, APK link and versioned files are changed.
Screenshots, counters, other apps and old download URLs are preserved.
The CMS link must be switched only after the deployed asset's full SHA-256
matches the release. App sources, signing material and Mac packages stay private.

---

Earlier release evidence follows unchanged.

# Fyzika pastelkou — 2026-09-20, Android safe area

Release **0.1.21-android.23 (code 23)** makes the Android drawing surface
respect the live space owned by the operating system. It handles classic
three-button navigation, gesture navigation, display cut-outs and rotation
without hard-coded margins. The shared physics core, saved formats, lessons,
stylus input path and existing palm rejection are unchanged.

Signed APK: **14,309,087 bytes**, SHA-256
`50b399d4824b4ec5e3a01c937380884cf25f909d1e18a5a97032fb7e208571b2`.
The local packaging output verified the original production certificate
SHA-256 `c1048ef98487ca8d28898123d9c68cbba49c4d17521484d1e3284b21c52e410f`
and APK Signature Scheme v3. The release build completed successfully.
GitHub Actions remain disabled, so no CI result is claimed.

This release follows direct tablet use that motivated the safe-area change,
but the newly built 0.1.21 package itself has not been separately declared a
full physical-device, pen/palm, Windows or child/teacher acceptance pass.
Only Fyzika's release text, APK link and versioned public files change on the
website. Existing screenshots, counters, other applications and old download
URLs remain preserved.

---

Earlier release evidence follows unchanged.

# Fyzika pastelkou — 2026-09-19, lighter water and oil simulation

Release **0.1.19-android.21 (code 21)** reduces the computation required
by water and oil after reports of stuttering with 0.1.18 on a tablet.
The approved resolution compromise preserves liquid quantity, mass,
saved drawings, goals and recorded attempts. The narrowest channels may
hold liquid back; smooth performance on physical tablets remains unverified.

Signed APK: **14,292,703 bytes**, SHA-256
`d78c7647e1e40adc7a14846c12e694b42c5e6ac82ed55cb89cee821ff05095b8`.
Build source: `b5e81ac14a5909777da993c61c9790fbf99f1d2f`; app PR 39 merge
and annotated v0.1.19 target: `14187f186a9e3fed9f453433d228442f707b75a3`.
All five public files match the tagged tree byte for byte. Production inputs
are unchanged between build and tag. The original production certificate,
v3 signature, non-debuggable manifest, no INTERNET permission, ARM64,
Android 9 minimum, and 16 KB ZIP/ELF alignment are verified.

App release evidence: 32 host physics/replay and 59 contract checks,
two successful GPU water missions, 15 Android ARM64 physics checks,
22 instrumentation tests and 31 Swift release tests. Android release lint
has zero errors and five existing warnings. Upgrade from the exact public
code 20 APK preserves all ten data files after installation and first start.
Installed base.apk matches this release hash; the signed emulator app
completes the buoyancy goal, renders water and oil, and has an empty crash buffer.

Three isolated Mac M4 runs with the same maximum liquid quantity reduce
the median mean liquid step from 24.329 ms to 9.106 ms (62.6%). This measures
liquid computation, not tablet FPS or whole-frame time. Maximum single-kind
particle count changes from 7200 to 3200. A 0.32 m channel passes about
51–53% through two bends in 10 seconds; 0.24–0.28 m remains unreliable.
These technical measurements are not promises for every device or drawing.

This is an authorized alpha. Physical tablet performance, pen/palm,
native Windows, child/teacher acceptance and existing content gates remain
open. GitHub Actions stay disabled by project decision; local QA is not CI.
Only Fyzika cs/en descriptions and the APK link change in catalog/fallback.
The product introduction, eight screenshots, counters, other fields/apps and
older public URLs remain. Public artifacts are only the APK, installation
notes, checksums, third-party notices and upstream MPL archive. App sources,
Mac package and signing material remain private.

---

Earlier release evidence follows unchanged.


# Fyzika pastelkou — 2026-09-19, water and oil in narrow channels

Release **0.1.18-android.20 (code 20)** improves water and oil flow through
narrow drawn channels and bends. The finer liquid simulation preserves
quantity, saved drawings, goals and recorded attempts, at a higher
computational cost, especially for large liquid supplies.

Signed APK: **14,292,703 bytes**, SHA-256
`a770338edc1b8488e50b31b0758fd93dbd4b1073b753dbb0c508e09092bcc155`.
Build source: `95afbc483a7e8868add283bb467d30438534608b`; app main and
annotated v0.1.18: `3159be366966a92275f6104a5b820407f5da7ae4`.
Production inputs are unchanged between build source and tag. Original
production certificate, v3 signature, non-debuggable manifest and 16 KB
ZIP/ELF alignment are verified.

Local release evidence: 22/22 Android instrumentation and 10/10 targeted
ARM64 liquid/contact/buoyancy tests pass on an emulator. Hydrostatic error
peaks at 1.0453% within a 5% tolerance. Release lint reports zero errors
and five existing warnings. Upgrade from the exact public code 19 APK
preserves all ten data files after installation and first launch. The
installed APK matches the release hash; the signed app runs, a buoyancy
lesson reaches its goal, both liquids render, and the crash buffer is empty.

This remains an explicitly authorized alpha. Higher compute costs are
accepted, but physical tablet performance, pen/palm, native Windows,
child/teacher acceptance and existing content-completeness gates remain
open. GitHub Actions are disabled by project decision; these are local
checks, not successful CI.

Only Fyzika cs/en descriptions and the APK link change in the catalog and
fallback. The product introduction, screenshots, counters and other apps
are preserved. Public artifacts are the APK, installation notes, checksums,
third-party notices and the upstream MPL archive. Application sources,
Mac package and signing material remain private. Older URLs remain valid.

---

Earlier release evidence follows unchanged.

# Fyzika pastelkou — 2026-09-18, renderer stabilization

Release **0.1.17-android.19 (code 19)** fixes drawing colors when switching
paper/chalkboard, improves resource gauge contrast and separates used and
remaining material, and fits recorded lessons below permanent controls.
Manual pan/zoom and existing recordings are preserved.

Signed APK: **14,288,607 bytes**, SHA-256
`fee593851cd06e33509f671665108c4dc84adc8ae3cfcc8a0712f9f19fd26870`. Source: `bf4a650f474d160a048bab1954b5d2912d8214f0`.
Original production certificate, non-debuggable manifest and 16 KB ZIP/ELF
alignment verified. Upgrade from the exact public code 18 APK preserved
all ten data files at installation and first launch. All 22 instrumentation
tests pass; release lint has no errors and five existing warnings.

This is an explicitly authorized alpha. Atlas remains 152 definitions /
77 recordings / 75 pending. Three content completeness tests remain red;
seven previous technical/test failures were fixed. The 72 experimental
entries remain separate. Physical tablet, pen/palm, Windows and child
acceptance are open. GitHub Actions stay disabled; local checks are not CI.

Only Fyzika descriptions, APK link and screenshots change in the primary
catalog and fallback. Other rows and unrelated columns are preserved.
Sources, signing material and Mac installer remain private.

---

Earlier release evidence follows unchanged.

# Fyzika pastelkou — 2026-09-18, drawing controls and attempt replay

Release **0.1.16-android.18 (code 18)** improves navigation, contextual
stroke editing and rotation, undo/redo labels, visible-scene teacher forms,
resource indicators and optional haptics (off by default). The last attempt
can be replayed, slowed and inspected frame by frame without changing the
simulation or the current drawing. Earlier features remain included.

Signed APK: **14,284,511 bytes**, SHA-256
`eb745cead25b7aec100018dc0bd1f4edd7d5f42973b3a42a01cc2b0228f411b5`.
Build source: `be778a0c2a5fb6cd1bdf012aac12b8af636e1f7d`.
Original certificate, production package identity, non-debuggable manifest,
16 KB ZIP/ELF alignment and embedded licences are verified. Updating the
exact public code 17 APK preserved all ten files at installation. First
launch added only haptics=false to the profile and retained the previous
profile as its backup; the other eight files were unchanged. All 22 native
instrumentation checks and release lint passed (five existing warnings).
Selected signed-app touch checks covered preparation, drawing, running,
pausing, replay, stepping, returning and the author overview. The new
1280×800 screenshot is an unedited capture of this exact signed release.

This remains an alpha requiring Android 9+, ARM64 and Vulkan. The regular
Atlas remains 152 definitions / 77 recordings / 75 awaiting gameplay proof;
the 72 experimental entries are separate. Ten existing full-suite failures
were reproduced on the implementation baseline; the private D87 protocol
records their scope. Physical tablet, pen/palm, native Windows, assistive
technology use and child acceptance remain open. GitHub Actions are disabled;
local checks are not CI. The user expressly authorized this alpha release.

Only Fyzika's descriptions, APK link and screenshots change in the primary
catalog and offline fallback. Other applications, counters and old URLs are
preserved. Public files are the APK, installation notes, checksums, notices
and upstream MPL source archive. Application sources, signing material and
Mac installer remain private. The supported build generates matching HTML,
service-worker and asset fingerprints. Publication verification is recorded
in the private release protocol after deployment.

# Previous release — 2026-09-17, illustrated experiment groups

Release **0.1.15-android.17 (code 17)** makes all 72 experimental lessons
available through **Menu → Další pokusy** in five illustrated groups.
Experiment settings keep the scene visible; the prepared experiment starts
only with Spustit. Readable measurements, units and touch hints support larger text.
The teacher editor and all earlier features remain included.

Signed APK: **14,210,783 bytes**, SHA-256
`6e4502688ac52925bd5020fed3cd08360d46df5c73b0d5ee3d26045eea95b566`.
Build source: `092703e6002c3321b4d7a5681f0493983169baf3`; implementation:
`b9f673952b90a5b3856e09ca949767a859ee0557`.

The app owner verified the original signing certificate, package identity
`cz.fyzikapastelkou`, non-debuggable manifest, 16 KB ZIP/ELF alignment and
licences. Updating the exact public code 16 APK to code 17 preserved all
eleven files after installation and first launch; the installed APK matches
this release byte for byte. All 21 instrumentation tests passed. Lint had
zero errors and five existing warnings. The signed release passed selected
native checks for five groups, optics, a 0° to 1° change, visible preparation,
undo/redo, Android Back and restoration after force-stop/restart. These
checks used an isolated API 35 ARM64 emulator; they are not physical-device
acceptance. GitHub Actions remain disabled; local verification is not CI.

The two new screenshots are unedited 1280×800 captures from that exact
signed release: experiment groups and a settings panel alongside the scene.
All five earlier screenshots retain their paths. The app stays an Android
alpha requiring Android 9+, ARM64 and Vulkan. Atlas counts remain 152
definitions, 77 recorded solutions and 75 awaiting gameplay verification.
Physical tablet, pen/palm, native Windows and child acceptance remain open.

Only Fyzika's descriptions, Android link and screenshot list change in the
primary catalog and offline fallback. The versioned public files comprise
APK, installation notes, checksums, third-party notices and the upstream
MPL-2.0 source archive. Application source, signing material and Mac packages
stay private. Older URLs, other applications and counters are preserved.
Matching HTML/service-worker/JavaScript fingerprints are generated by the
supported build, with an explicit APK MIME/attachment/cache rule.

Publication checks use complete public HTTP responses and exact hashes,
primary/fallback comparison, and automated source/PWA tests. An unresolved
Browser Use policy check prevents visual browser, actual download-button
and installed-PWA update verification in this task. Automated tests and
HTTP downloads do not establish those visual checks.

# Previous release — 2026-09-17, teacher editor completion

Release **0.1.14-android.16 (code 16)** completes the agreed teacher editor
features. Teachers draw fixed lines and free bodies into their tasks, refine
them with an explicit comparison preview, and retain the original samples.
Laboratory setup values are independent of child permissions; controls and
sound panels can be added or removed. Optical editing adds a screen, blocking
obstacles and direct settings groups. Validated undo/redo history survives
restarting. Drawn lessons and drafts with history need this version or newer
on the receiving device; older files remain readable.

Signed APK: **14,161,631 bytes**, SHA-256
`3914526ef159602a9f24659c70f890130a87cdf83278785d78e931c1a6245639`.
Original release signature, package identity, non-debuggable manifest, licence
assets and 16 KB ZIP/ELF alignment are verified. Updating the exact public
code 15 APK to code 16 preserved all eleven files, including preferences,
after installation and first launch. Signed-app drawing, comparison preview, cancellation, confirmation and
undo/redo across two restarts passed. All 32 selected ARM64 core tests,
20 instrumentation tests and release lint passed; one fixture generator was
intentionally ignored and lint retained five existing warnings. The test
assertion was updated for draft format 4; the signed artifact is unchanged.
Production publication succeeded. All five public files and the native
screenshot match their local hashes. The primary catalog matches the fallback;
only the four intended Fyzika fields changed and the other 28 rows were preserved.
An existing isolated Chrome session moved to the new PWA cache on ordinary
reload. Expanded release notes and the new image loaded; the actual download
button saved the exact signed APK. One QA click changed the initiated-download
count from 17 to 18, not an installation count. No page errors were recorded.
The private D85 report contains the full public-download and browser receipt.

The app is still an alpha. Atlas counts remain 152 definitions, 77 recorded
solutions and 75 awaiting gameplay verification. Physical tablet, pen/palm,
Windows and child acceptance remain deferred. Application source and signing
material stay private. Only Fyzika's descriptions, APK link and screenshot list
change; other applications and counters are preserved. The new screenshot is an unedited native capture from this signed APK.
The five versioned
release files include installation instructions and upstream licence material.
GitHub Actions remain disabled by the author; local tests are not CI.

# Previous release — 2026-09-17, general stroke refinement

Release **0.1.13-android.15 (code 15)** adds manual refinement of a general
mechanical stroke. Menu → Nástroje → Zpřesnit tah shows the original and
proposed path before confirmation; undo restores the original. The helper
reduces small wobble, straightens nearly straight segments and smooths curves
while preserving distinct corners and endpoints. It does not recognize named
shape templates. Fixed and movable crayon strokes are supported during
preparation and teacher trials; attached strokes, wires, ropes and liquids
are left unchanged. Confirmed paths are saved alongside original samples;
older apps reject the new construction format, including nested transfers.

The release also includes named editor choices, angles shown in degrees and
specific explanations when a task cannot be shared. Existing laboratories,
custom lesson transfer and optical composition remain included. The regular
Atlas still has 152 definitions, 77 recorded winning solutions and 75 awaiting
gameplay verification; the new demonstration is outside that catalog.

Signed APK: **14,087,903 bytes**, SHA-256
`d88f8d52b5a6487d146f44a56481a5f128d8fd8cb7203b4dca096e815456f8c2`.
Original certificate, release identity, non-debuggable manifest, embedded
notices and 16 KB ZIP/ELF alignment verified. The exact public code 14 → 15
upgrade preserved all nine local files after installation and first launch.
The new screenshot is an unedited capture from this signed release on an
API 35 ARM64 emulator. Other screenshots retain their versioned paths.

Validation includes 1342 opt-in core tests, 18 new tests in the default build,
58 integration checks, nine GPU captures, 39 checks executed as ARM64 Android binaries (18 new refinement checks), release lint and 20 instrumentation tests. Signed-app preview,
confirm/cancel, undo/redo and restart were also checked. Exact evidence and
intentional ignored reports are recorded in the private D84 protocol. GitHub Actions remain disabled; local results are
not CI. Physical tablet, pen/palm, native Windows and child acceptance remain
open. Application source and signing material stay private. Only Fyzika's
catalog descriptions, APK link and screenshots change; other rows and
counters are preserved. Production publication succeeded: all five public files
match their local hashes, and the primary catalog matches the fallback. Other
28 rows and all unrelated fields were preserved. The existing browser session
updated its PWA cache on ordinary reload; the new screenshot and expanded notes
loaded. One actual Stáhnout click downloaded the exact APK and increased the
initiated-download count from 16 to 17 (not an installation count). No page
errors were recorded. The private D84 receipt contains the full evidence.

## Previous release — 0.1.12

Release **0.1.12-android.14 (code 14)** adds verified transfer of
custom laboratory lessons and free optical composition in the teacher editor.
Mirrors, thin and physical lenses share add/copy/remove, controls and undo.
The transfer preserves the original child task and verifies the solution again
on import, including timed piston heating. New laboratory packs require this
version at the receiving end; older files remain readable.

The signed APK is **14,038,751 bytes**, SHA-256
`0a05bc1fd792a0767471e470c859f18d5fdc153bbd61cf8aa83cde4fa1f49a7d`.
Signature, package identity, non-debuggable manifest, embedded licences and
16 KB ZIP/ELF alignment passed. Updating the exact public code 13 preserved
all nine files; first launch migrated only workspace version 1 to 2 and kept
the pre-migration workspace as its recovery backup. The installed APK matches.

Validation: 1318 opt-in and 1296 default core tests, 31 integration tests,
29 selected tests executed on ARM64 Android, release lint, 20 Android
instrumentation tests, Clippy and formatting. Intentional ignored reports are
listed in the private D82 evidence. Native signed-app checks cover optical
add/copy/remove, undo/redo, numeric editing, restart, a winning horizon trial
and local publication to children. This is not a full manual teacher audit.
The leading screenshot is an unedited capture of this signed version's new
optical editor; older captures retain their versioned paths.

Release scope remains alpha, private application source and public Android APK.
Physical tablet, pen/palm, native Windows and child sessions remain open.
D81 shape refinement stays a separate plan. GitHub Actions remain disabled;
these are local checks. Primary catalog switches only after public downloads
match; only Fyzika descriptions, link and screenshots may change. Counters
and unrelated catalog rows are preserved. Matching fallback/PWA assets are
generated by `build_site.cjs`. Production deployment succeeded. All five public downloads and the static
assets match the release commit. The primary catalog changed only the four
authorized Fyzika fields; other rows and counters were preserved. The existing
browser session moved to the new PWA cache on ordinary reload. Two actual QA
download clicks incremented the initiated-download counter from 14 to 16; the
complete named APK matches the SHA-256 above. Expanded release notes, new
screenshot and page-error checks passed. The private D82 publication receipt
contains exact commits, hashes and screenshots.

## Previous release — 2026-09-16

Version **0.1.11-android.13 (code 13)** includes the completed shared-core
laboratories: a heated piston, 27 magnetism and sound lessons, 15 optics
lessons (including physical lens shape/material, image, magnifier and telescope),
and 29 interactive physics explanations in “Jak to doopravdy funguje”.
These lessons have controls, measurements, goals, explanations, teacher variants
and saved preparation. They retain the M1–M4 crayons, drawn water/oil, undo,
teacher workflow, transfer of saved work and preceding physics fixes.

This is still an **alpha**. The regular Atlas remains 152 definitions in 12
chapters, with 77 recorded winning solutions and 75 awaiting gameplay
verification. The new laboratories are separate from that count. Neither
physical tablet/pen/palm testing, native Windows nor child/teacher sessions
are certified by this release. The separate shape-refinement proposal is
not implemented or included.

The signed ARM64 APK requires Android 9+ and Vulkan. It is **13,985,503 bytes**;
SHA-256: `e7339403674897d822848a8a140dabf7d5289d12b3b784b37188e9d64f094f74`.
The original signing certificate is retained; install over the existing app
without uninstalling. The exact public code 12 → code 13 update was checked
on an isolated API 35 ARM64 emulator: all nine original files remained byte
identical after installation and first launch. The installed APK matches this
artifact byte for byte. Package identity, non-debuggable status, absence of
permissions, signature, 16 KB zip/ELF alignment and embedded companion licences
were checked. Android lint and 20 instrumentation tests passed, as did 57
selected local core checks, Clippy with warnings denied and formatting.
All 64 selected core tests also passed directly on ARM64 Android. Native checks
confirmed the horizon goal and restored preparation, and changing the lens
material index moved the visible focus from 5.063 m to 4.507 m. Detailed
results and limitations are recorded in the private D80 report.
An emulator does not prove physical-device performance.

The versioned folder contains APK, installation notes, third-party notices,
SHA256SUMS.txt and the unchanged MPL-2.0 source archive for generational-arena
0.2.9. Application source, signing material and macOS installer stay private.
GitHub Actions in the app repository remain disabled by the author's decision;
these are local build and test results, not passing CI.

Only the Fyzika catalog record (Supabase apps.id = 29), its offline fallback,
versioned public files and screenshots change. Counters and other records are
preserved. The CMS link switches only after deployment and a complete public
APK download with matching hash. The supported build regenerates matching
catalog/HTML/service-worker cache fingerprints. The new APK has an explicit
MIME/attachment/immutable-cache rule and stays outside PWA precache; older
release folders remain available.

The new lead screenshot is an unedited native capture from this exact release
on the API 35 ARM64 emulator, showing the ship beyond the horizon after changing
distance. The retained water screenshot is from 0.1.10, and the regular mission,
play and editor screenshots are from 0.1.3. These are application captures,
not proof of physical tablet or child acceptance.
