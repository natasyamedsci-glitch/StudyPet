# STUDYPET — Final Companion Choice & Evolution Implementation Guide

> **Purpose:** Implement the three final companion choices using the supplied evolution illustrations, while preserving the existing STUDYPET project, retro desktop layout, working features, and user data.
>
> This is an implementation brief for the existing codebase. It is **not** permission to rebuild the application from scratch.

## Reference illustrations included with this guide

The companion evolution illustrations are included in the `assets/` folder of the accompanying ZIP. Keep the Markdown file and the `assets/` folder together so these images render in Markdown previews.

### 1. Aconite Kitty — Tea, Mug & Chill Lo-Fi

![Aconite Kitty six-stage evolution reference](assets/aconite-kitty-evolution-reference.jpg)

### 2. Florapup — Nature & Botany

![Florapup six-stage evolution reference](assets/florapup-evolution-reference.jpg)

### 3. Lunapurr — Celestial companion: Moonlight, Dreams & Imagination

![Lunapurr six-stage evolution reference](assets/lunapurr-evolution-reference.jpg)

**Important asset rule:** These are evolution reference sheets, not finished single-pet sprites. Do not display the entire reference sheet as the live pet in My World. Use the references to create or implement six individual stage sprites/renderers for each companion.

---

## 1. Core instruction: preserve the existing project

- Work inside the existing STUDYPET project and inspect the actual source files before editing.
- Do **not** rebuild the application, replace the overall layout, or remove working features.
- Keep the existing retro/pixel-art desktop interface, colors, controls, navigation, study tools, shop, inventory, planner, journal, quests, statistics, sound effects, and existing window frame unless a change below explicitly requires an adjustment.
- Keep existing project file names and script paths. Do not load a second copy of `PetManager` or duplicate application scripts.
- Make a full backup before changing files.
- Implement in small, testable steps. After each step, check the browser Console and test the relevant interaction.
- Do not silently reset, replace, or discard existing user data. Use a versioned migration and preserve existing saves wherever possible.
- The user's request is primarily about companion choice, companion visuals, naming, evolution, and scenery aesthetics. Avoid unrelated redesigns or changes to gameplay balance.

---

## 2. Final onboarding choice: exactly three companions

The onboarding screen must offer these three final choices, using the supplied illustrations above:

### A. Aconite Kitty

- **Card title:** Aconite Kitty
- **Subtitle:** Tea, Mug & Chill Lo-Fi
- **Identity:** A cozy cat companion associated with tea/coffee, books, lo-fi study sessions, mindful breaks, and calm focus.
- **Visual direction:** White/cream kitten, lavender and purple accents, cozy mug/books, soft celestial details at later stages.
- **Evolution reference:** `assets/aconite-kitty-evolution-reference.jpg`

### B. Florapup

- **Card title:** Florapup
- **Subtitle:** Nature & Botany
- **Identity:** A botanical nature companion with a puppy/hound-like silhouette, leaf details, clover, blossoms, moss, and forest magic.
- **Visual direction:** Sage and leaf greens, cream fur, sprouting leaves, clover, flowering brambles, leafy mane, and a golden forest/celestial finale.
- **Evolution reference:** `assets/florapup-evolution-reference.jpg`

### C. Lunapurr

- **Card title:** Lunapurr
- **Subtitle:** Celestial companion — Moonlight, Dreams & Imagination
- **Identity:** A celestial cat companion associated with moonlight, dreams, imagination, night skies, gentle magic, and serene reflection.
- **Visual direction:** Lavender, moonlit white, soft blue, violet, starlight, crescent-moon motifs, celestial accessories, and a luminous final form.
- **Evolution reference:** `assets/lunapurr-evolution-reference.jpg`

### Do not show other choices in new-user onboarding

- The final new-user selection screen must show **Aconite Kitty, Florapup, and Lunapurr only**.
- Do not show Pyrolux as a fourth new-user option in this onboarding flow.
- Do not delete the existing Pyrolux species data or break an existing saved user who already owns Pyrolux. Preserve legacy saves and render them safely, but hide Pyrolux from the new-user selection screen unless the user later requests it.
- Do not display an incomplete species choice.

### Companion cards must be functional

1. Make each entire card clickable by mouse and keyboard.
2. Only one card can be selected at a time.
3. Show a clear selected state (border, check mark, highlight, or equivalent styling consistent with the current UI).
4. Show the companion name, subtitle, short personality description, starting egg, and an evolution-path preview on each card or in a detail panel.
5. The Continue/Confirm button must remain disabled until a valid choice is selected.
6. Save the selected companion ID in the central application state and local save when the user confirms.
7. On confirmation, initialize the egg, palette, companion art, evolution line, and dialogue personality for that exact selection.
8. The companion choice must produce a visibly different pet on the main screen. Never render the Aconite cat by default after a user selected Florapup or Lunapurr.

### Separate internal species identity from display names

Use separate values:

- `speciesId`: the stable internal ID for the chosen companion.
- `species.displayName`: the user-facing companion name (Aconite Kitty, Florapup, or Lunapurr).
- `pet.name`: the user's personal nickname for the pet.
- `scholarName`: the user's name as the STUDYPET scholar/player.

These values must never overwrite one another.

### Backward compatibility for Lunapurr

The existing project may store the moon/starlight companion internally as `lunafox`.

- Prefer keeping `lunafox` as the internal ID for compatibility with existing saves and current species data.
- Display its public name as **Lunapurr** throughout the interface.
- Do not create two separate duplicate entries for `lunafox` and `lunapurr`.
- If the project already uses a different stable ID, preserve that ID and add a display-name mapping instead of breaking saved data.
- Existing Lunafox users should see the updated Lunapurr presentation without losing their level, EXP, pet name, inventory, equipment, or study progress.

---

## 3. Evolution system shared by all three companions

All three companions use the same six progression milestones so the game rules remain understandable and consistent.

| Stage key | Display stage | Unlock level |
|---|---|---:|
| `egg` | Egg | Level 1 |
| `baby` | Baby | Level 2 |
| `young` | Young | Level 3 |
| `teen` | Teen | Level 6 |
| `adult` | Adult | Level 10 |
| `mythical` | Mythical / final form | Level 15 |

- Use these six levels as the source of truth for progression for all three companions.
- For Aconite Kitty and Lunapurr, the prominent level labels in their supplied illustrations show this progression.
- The Florapup reference does not print level numbers; apply the same shared thresholds to Florapup for consistent gameplay.
- Ignore small garbled or contradictory captions printed near the bottom of the supplied infographics. Use the large level labels and the table above.
- Do not use descending or contradictory level ranges.
- Evolution should update from the user's actual level/XP state; do not simply change the displayed name.

---

## 4. Aconite Kitty — exact cat evolution line

Use the Aconite Kitty illustration in Section 0 as the source for its identity, colors, and six visual forms.

| Stage | Unlock level | Form name | Description / visual direction |
|---|---:|---|---|
| Egg | 1 | **Pixel Snooze Egg** | A gentle, warm pixel-art egg wrapped in a soft lavender glow; use the cat-paw egg motif from the reference. |
| Baby | 2 | **Pixel Kitten** | A tiny, round, cuddly white kitten with sleepy ears. |
| Young | 3 | **Tea Sipper Kit** | A cheerful young cat with a cozy mug and purple details. |
| Teen | 6 | **Lo-Fi Scholar Cat** | A taller, more confident study cat with books/headphones or the study details shown in the reference. |
| Adult | 10 | **Zen Study Master** | A mature, elegant cat with a calm pose, a richer outfit, books, and warm magical details. |
| Mythical | 15 | **Celestial Astral Neko** | A luminous celestial cat with a crescent moon, ornate accessories, and a magical final silhouette. |

Requirements:

- Aconite Kitty must remain a cat at all six stages.
- Each form must be visibly different at a glance. Change body proportions, face/pose, ears, tail, outfit, props, markings, and/or magical effects as it evolves.
- Keep a consistent character identity and white/lavender/purple palette.
- Do not return the same hard-coded kitten SVG for every stage.
- Do not render a fox for Aconite Kitty.
- Use distinct sprites/assets or six separate stage-aware SVG renderers.

---

## 5. Florapup — exact nature companion evolution line

Use the Florapup illustration in Section 0 as the source for its identity, colors, and six forms.

| Stage | Unlock level | Form name | Description / visual direction |
|---|---:|---|---|
| Egg | 1 | **Moss Sprout Egg** | A cream/green egg with a small sprout and moss/leaf details. |
| Baby | 2 | **Sproutling** | A tiny, cuddly nature pup with small leaves/sprouts and a soft green appearance. |
| Young | 3 | **Clover Bark** | A playful young companion with clover/leaf features and a leafy tail. |
| Teen | 6 | **Bramble Hound** | A taller, agile nature hound with flowering brambles and leafy body details. |
| Adult | 10 | **Forest Guardian** | A majestic forest companion with a fuller botanical mane and antler/branch-like details as shown. |
| Mythical | 15 | **Celestial Yggdrasil Hound** | A luminous nature guardian with a golden tree/branch crown and celestial forest effects. |

Requirements:

- Preserve Florapup as its own nature/pup/hound identity. Do not turn it into Aconite Kitty or Lunapurr.
- Use sage green, leaf green, cream, and warm botanical accents.
- Each stage must have a visibly different silhouette and botanical features.
- The egg and every later stage must be rendered as Florapup-specific artwork.
- Use six individual sprites/assets or six distinct SVG renderers.

---

## 6. Lunapurr — exact celestial cat evolution line

Use the Lunapurr illustration in Section 0 as the source for its identity, palette, and six visual forms.

The supplied reference labels the progression as Egg, Baby, Young, Teen, Adult, and Mythical Cat, with the same shared level milestones: 1, 2, 3, 6, 10, and 15.

| Stage | Unlock level | Display stage name | Description / visual direction |
|---|---:|---|---|
| Egg | 1 | **Egg** | A pale moonlit egg with a small cat motif and soft lavender/celestial glow. |
| Baby | 2 | **Baby** | A tiny, cuddly celestial kitten with soft moonlit colors. |
| Young | 3 | **Young** | A lively young cat with clearer celestial details and a small moon/star accessory. |
| Teen | 6 | **Teen** | A graceful taller cat with more elaborate lunar clothing/accessories. |
| Adult | 10 | **Adult** | A mature moonlit cat with a flowing celestial cape or outfit and stronger starlight details. |
| Mythical | 15 | **Mythical Cat** | A majestic final celestial cat with ornate lunar/celestial accessories, luminous effects, and the most elaborate silhouette. |

Requirements:

- Display the companion name **Lunapurr**, not Lunafox, in new-user UI.
- Use the subtitle **Celestial companion — Moonlight, Dreams & Imagination**.
- Keep a cat silhouette at every stage. Do not use fox-specific visuals or fox tails for the Lunapurr reference line.
- Preserve the internal `lunafox` ID if needed to protect existing saves, but map its display name and visuals to Lunapurr.
- The supplied image does not provide unique proper names for each Lunapurr form beyond the stage labels. Do not invent additional official form names. Use the stage labels in this table unless the project owner later supplies approved names.
- Use lavender, moonlit white, soft blue, violet, silver, and restrained gold accents.
- Make all six forms visibly distinct; the Mythical Cat should be the most ornate and magical.
- Use six individual sprites/assets or six distinct SVG renderers.

---

## 7. Main-screen pet must follow the selected companion

This is a critical requirement.

The existing main screen may currently always render the Aconite-style cat. Fix the rendering flow so the live companion is selected from saved `speciesId` **and** its current `stage`.

- Aconite Kitty selected → show the Aconite Kitty egg/cat form for the current stage.
- Florapup selected → show the Florapup egg/nature-pup/hound form for the current stage.
- Lunapurr selected → show the Lunapurr egg/celestial-cat form for the current stage.
- After hatching and after every evolution, refresh the same main-screen pet container with the correct new form.
- When the user navigates away and returns, keep the same selected companion and current form.
- When the browser reloads, restore the chosen companion and form from the saved state.
- Do not use a conditional that sends every species or every non-egg stage to a generic cat renderer.
- The pet rendering function should accept at least `(speciesId, stage, equippedItems)` and dispatch to the correct species-and-stage renderer.
- A fallback renderer may be used only for an invalid/unknown species, and it must not overwrite the saved selection.

The choice of companion must have a real, visible effect throughout My World, Pet Profile, evolution notifications, speech, and equipment previews.

---

## 8. Onboarding, scholar name, pet nickname, and dynamic UI labels

The current onboarding already asks for the scholar's name and a pet/kitten name. Keep that flow unless a UI change is necessary for the egg sequence.

### Onboarding fields

- Scholar/player name: save as `scholarName` or map to the existing equivalent field.
- Companion choice: save the selected internal `speciesId`.
- Pet nickname: keep the name entered by the user; it can be assigned while the companion is an egg and displayed after hatching. If no nickname was provided, prompt for it after hatching.
- Do not ask the user to name the same pet twice.

### Dynamic names everywhere

Use a single central source of truth.

- Main greeting: use the entered scholar name.
- Scholar/profile label: use the entered scholar name.
- Pet name and speech: use the pet's custom nickname.
- Species/type label: use the selected companion display name (Aconite Kitty, Florapup, or Lunapurr).
- Replace stale hard-coded `aconite` branding in the title bar with `STUDYPET / studypet.exe`.
- Search the whole project for hard-coded placeholder names and stale labels. Update user-facing references without deleting legitimate catalog data.
- Re-render affected UI elements immediately after the user changes their name or companion selection.
- Restore both names correctly after browser reload.

Do not confuse `scholarName`, `pet.name`, and `species.displayName`.

---

## 9. Hatching and evolution behavior

### New users

- A brand-new user begins with the egg belonging to the companion selected during onboarding.
- Do not default every new user to Aconite, Florapup, or Lunapurr when they have already chosen a different one.
- The egg must appear in My World and Pet Profile before hatching.
- Keep its species ID, pet nickname, and selected companion information in the save.

### Hatching

- Connect the existing Study Timer completion handler to the PetManager's study-reward/hatching method.
- The first successfully completed focus session or configured first-study milestone triggers hatching exactly once.
- Show a short sequence: egg shake → cracks/glow → hatch/reveal → congratulatory message.
- Reveal the correct baby form for the chosen species.
- Keep the pet's pre-entered nickname; if empty, ask the user to choose a name after hatching.
- Do not hatch just because a page was refreshed or a view was rendered.

If the current timer calls `window.petManager.processExpGain(expReward)` once when a session completes, make that same successful reward event check the hatching milestone. Alternatively call `window.petManager.completeFocusSession(expReward)` exactly once. Do not call both for the same session.

### Evolution

When a pet reaches levels 2, 3, 6, 10, or 15:

1. Update the current stage in central state.
2. Render the correct selected-species illustration for the new stage.
3. Update stage and form labels.
4. Preserve nickname, scholar name, species ID, EXP, stats, and equipped items.
5. Trigger a one-time evolution animation and notification.
6. Save the new state.
7. Ensure the same event is not shown again on every refresh.

Required notification:

- `PET EVOLUTION!`
- Previous stage → new stage
- New stage illustration
- New stage/form label
- New stage description
- A short congratulatory quote from the selected companion

---

## 10. Pet equipment, clothing, and accessories

Connect the existing Shop and Inventory to the PetManager equipment system.

Equipment slots:

- `head`: hats, crowns, bows, flower crowns
- `neck`: scarves, collars, necklaces, pendants
- `body`: sweaters, shirts, dresses, armor, jackets
- `back`: capes, wings, backpacks
- `special`: handheld items, floating companions, halos, visual effects

Required behavior:

- Purchased items appear in Inventory.
- Only owned items can be equipped.
- Clicking Equip visibly changes the actual companion illustration immediately.
- Clicking Unequip removes that visual item immediately.
- Provide a preview on the currently selected companion before equipping where practical.
- Show the equipment slot and equipped status.
- An `Equipped` text label alone is not sufficient; the live pet artwork must change.
- Add equipment as separate visual layers (behind/body/front/head as appropriate).
- Use the actual catalog item IDs. Inspect the Shop catalog before mapping item IDs; do not guess.
- Keep accessories aligned to the selected species and current stage.
- Keep equipped accessories visible and correctly positioned after evolution.
- If an item is incompatible with a stage/species, explain this and keep the item owned; do not delete it.
- Preserve ownership and equipment configuration through browser refresh and local save.

---

## 11. Pet dialogue and personality quotes

Keep the existing speech bubble (`#pet-speech-bubble`) if present. The pet should speak short, context-aware lines.

Support dialogue for:

- Idle/greeting
- Petting
- Feeding
- Playing
- Cleaning
- Sleeping/resting
- Study session started
- Study session completed
- Egg hatching
- Level up
- Evolution
- Accessory equipped/removed (optional)

Use companion-specific personality:

- **Aconite Kitty:** cozy, gentle, bookish, lo-fi, tea/coffee, mindful breaks, calm encouragement.
- **Florapup:** growth, patience, nature, plants, botany, gentle enthusiasm, encouragement.
- **Lunapurr:** moonlight, dreams, stars, imagination, peaceful reflection, soft magical encouragement.

Requirements:

- Use multiple quotes per context and choose randomly without immediately repeating the same line.
- Keep dialogue short enough for the existing speech bubble.
- Use the current pet nickname and scholar name naturally where appropriate; never display blank or `undefined` values.
- Show dialogue as in-game text. Do not require text-to-speech or audio narration unless it already exists.
- Keep compatibility with the existing speech bubble or dispatch the existing custom speech event if the bubble is absent.

Example original quotes:

- Aconite: “One page at a time. We can do this together!”
- Aconite: “Tiny break time. Stretch your paws and sip something warm.”
- Florapup: “Little steps make strong roots. You're growing every day!”
- Florapup: “Let's water our ideas and see them bloom!”
- Lunapurr: “The moon says it's okay to rest for a moment.”
- Lunapurr: “Dream big, little scholar. Even stars start as tiny lights.”
- Shared: “I am proud of you. Every little study session counts.”

---

## 12. Window scenery — use the previously supplied fantasy landscape reference

Change only the scenery visible **inside the existing window**. Keep the rest of the current desktop/window layout and pixel-art interface intact.

Use the previously supplied landscape illustration as the art-direction reference:

- Dreamy pastel fantasy meadow
- Lavender/pink/blue twilight sky
- Distant mountains and a fairytale castle
- Waterfalls in the distance
- Reflective lake or stream in the foreground
- Flowering trees and blossoms framing the scene
- Warm lanterns and small glowing lights
- A crescent moon when appropriate for the time of day

Requirements:

- Place the scenery inside the current window viewport/container only.
- Preserve the existing window frame, size, position, borders, controls, and surrounding UI.
- Use a responsive cover crop without stretching the artwork or covering window controls.
- Do not replace the entire STUDYPET desktop background or interface.

### Real local time

The scene must follow the user's actual device/browser local clock, not a fixed or random cycle.

- Read local time from the browser's `Date` object.
- Update periodically (for example, once per minute) and when the page becomes visible again.
- Use configurable morning, daytime, evening, and night time bands.
- Morning/day: brighter pastel sky and warmer sunlight.
- Evening: pink, peach, and violet sunset lighting.
- Night: deeper indigo/violet lighting, visible moon and stars.
- Keep any existing clock display synchronized with the same local-time source.

### Weather

- Preserve existing weather logic, settings, or API if present.
- Do not invent real-world weather based only on the time.
- If real weather data exists, layer the appropriate effect over the background.
- If there is no weather source, label decorative weather as in-game ambience.
- Day/night lighting must still follow the local clock when a weather effect is active.

---

## 13. Automatic local saving and data safety

Use browser `localStorage` for device-local progress. The user should not need to press Save after every action.

Persist at least:

- Scholar/player name
- Selected companion/species ID
- Pet nickname
- Egg/hatching state
- Pet stage, level, EXP, and evolution history
- Pet stats: happiness, hunger, energy, mood, cleanliness, interactions
- Owned/equipped cosmetics and equipment slots
- Coins/currency and inventory
- Study sessions, total study time, and streaks
- Tasks, deadlines, quests, and achievements
- Journal entries, statistics, and settings

Technical requirements:

- Use a centralized, versioned save/load mechanism such as `studypet-save-v1`, or migrate the existing save key safely.
- Load saved state before rendering the initial companion and onboarding-dependent UI.
- Save after every successful state-changing action.
- Preserve existing `dataStore.saveState()` behavior and mirror the full app state locally where appropriate.
- Do not overwrite a valid save with defaults on initial load.
- Handle missing, malformed, or partial data safely.
- Keep old user data and migrate the legacy `lunafox` species to the Lunapurr display name without resetting progress.
- Preserve existing `pyrolux` saves even though Pyrolux is not a new-user choice.
- Save on relevant visibility/page lifecycle events as a backup; do not rely only on `beforeunload`.
- Show a subtle `Progress Saved` indicator if it fits the existing UI.
- Explain that localStorage is browser/device-local, not cloud sync; clearing site data or switching devices can remove/miss the local save.

---

## 14. Existing PetManager integration points

Inspect the actual current project before wiring these methods.

### Study Timer / hatching

If the timer calls `window.petManager.processExpGain(expReward)` once on successful focus completion, make that same event check the hatching milestone. Otherwise call `window.petManager.completeFocusSession(expReward)` exactly once. Do not call both for one session.

### Rename

Call the Rename function from the actual Rename/Save button event handler, not from the species data object or during module initialization.

### Equipment

Connect the real Shop/Inventory Equip and Unequip buttons to the installed PetManager methods using actual catalog IDs and slots. Verify method names in the current code before wiring.

### Dialogue

Use the existing `#pet-speech-bubble` if present. Keep the dialogue system compatible with current interactions.

### Main-screen renderer

Inspect `renderPetSVG()` and all call sites. Remove any unconditional logic that sends every species or every non-egg stage to the Aconite cat renderer. The renderer must dispatch by both selected species ID and current stage.

---

## 15. Testing checklist — do not mark complete without testing

### Companion Choice and onboarding

- [ ] The onboarding presents exactly Aconite Kitty, Florapup, and Lunapurr as new-user choices.
- [ ] Each card includes its matching reference image/evolution preview, title, subtitle, and short description.
- [ ] The whole card is clickable by mouse and keyboard.
- [ ] The selected card has a clear selected state.
- [ ] Only one companion can be selected.
- [ ] Continue is disabled until a valid selection is made.
- [ ] Confirming a choice saves the correct internal species ID.
- [ ] The initial egg matches the selected choice.
- [ ] Pyrolux is hidden from new-user onboarding but existing Pyrolux saves remain valid.
- [ ] Existing `lunafox` saves display as Lunapurr without losing progress.

### Correct main-screen companion

- [ ] Choosing Aconite Kitty displays an Aconite egg/cat.
- [ ] Choosing Florapup displays a Florapup egg/nature-pup/hound.
- [ ] Choosing Lunapurr displays a Lunapurr egg/celestial cat.
- [ ] The main-screen companion changes to the selected species immediately after onboarding.
- [ ] The correct companion remains after navigation and browser refresh.
- [ ] No hard-coded Aconite cat appears when Florapup or Lunapurr is selected.

### Evolution

- [ ] Egg: Level 1.
- [ ] Baby: Level 2.
- [ ] Young: Level 3.
- [ ] Teen: Level 6.
- [ ] Adult: Level 10.
- [ ] Final/Mythical: Level 15.
- [ ] Aconite forms match the Aconite reference and names.
- [ ] Florapup forms match the Florapup reference and names.
- [ ] Lunapurr forms match the Lunapurr reference and labels.
- [ ] Every stage has a visibly different illustration.
- [ ] Evolution notification appears once per actual evolution.
- [ ] Evolution preserves nickname, species ID, stats, inventory, and equipment.

### Naming and dialogue

- [ ] Scholar name appears correctly in greetings/profile areas.
- [ ] Pet nickname appears correctly wherever the pet is addressed.
- [ ] Pet can be renamed later.
- [ ] The species label is not confused with the pet nickname.
- [ ] Quotes match the selected companion's personality.
- [ ] Quotes vary and do not immediately repeat.
- [ ] No blank or `undefined` name appears.

### Equipment

- [ ] Shop purchase adds the item to Inventory.
- [ ] Equip visibly changes the actual companion sprite.
- [ ] Unequip removes the visual overlay.
- [ ] Accessories fit each supported stage/species or show a clear compatibility message.
- [ ] Equipment remains after evolution and refresh.

### Window scenery and local time

- [ ] Landscape appears only inside the existing window.
- [ ] Existing window frame and main desktop remain intact.
- [ ] Morning/day/evening/night follow the device's actual local clock.
- [ ] Scenery updates after time passes and after returning to the tab.
- [ ] Existing weather source/settings remain active if available.

### Saving and regression

- [ ] Names, companion choice, pet stage, EXP, stats, equipment, study progress, and other persisted data survive refresh.
- [ ] Closing/reopening the browser restores local progress on the same device/browser.
- [ ] Existing users' meaningful progress is preserved.
- [ ] No duplicate PetManager script is loaded.
- [ ] No JavaScript syntax/runtime errors appear in Console.
- [ ] Existing timer, planner, shop, inventory, journal, quests, and statistics still work.

---

## 16. Safe implementation order

Implement in small, testable steps:

1. Back up the project and inspect the actual state schema, script order, and current species catalog.
2. Implement the three-card Companion Choice and central state binding.
3. Implement the three species-specific egg/stage renderers and make the main-screen pet follow the selected choice.
4. Connect hatching, naming, rename, shared level thresholds, and one-time evolution notifications.
5. Add companion-personality quotes.
6. Connect actual Shop/Inventory purchases, Equip/Unequip actions, and stage-aware wearable overlays.
7. Add the supplied fantasy landscape to the existing window and apply local-clock lighting while preserving weather integration.
8. Verify local autosave and migration, including legacy `lunafox` and existing `pyrolux` saves.
9. Run the full testing checklist and fix regressions.

After implementation, report:
- Files changed
- Current and new functions reused/added
- How each companion choice maps to its species renderer
- Which UI handlers are connected and which still need wiring
- Which art assets were created versus still needed
- Whether the scenery reference asset was available
- Test results and remaining limitations

**Do not claim a feature is complete merely because data or a method exists. It is complete only when the UI interaction works, the visible result is correct, the state saves, and it passes the relevant test.**---

# ADDENDUM — STUDYPET Gameplay, Calendar, Pet Status, Economy & UI Improvements

> **Priority and compatibility:** This addendum extends the three-companion implementation guide above. It does not replace the earlier companion, evolution, scenery, equipment, dialogue, autosave, or data-safety requirements. Implement only the additions and targeted fixes below. Preserve all working features and the current visual identity. Do not rebuild the app or make unrelated redesigns.
>
> **Conflict resolution:** Where this addendum explicitly changes a previous instruction, this addendum takes precedence. In particular, hatching and evolution should show a celebration popup only; they must **not** automatically open a pet-renaming prompt. Users can still rename their pet manually from Pet Profile.

## 17. Calendar integrated with Planner Tasks and Events

Add a functional Calendar view that reads from the same central data source as Academic Planner / Tasks and Events. Do not create a separate disconnected set of calendar records.

### Calendar behavior

- Display a month grid with previous/next month controls and a clear `Today` action.
- Show visible markers on dates containing planner tasks, assignments, exams, or user-created events. Use distinct marker colors or shapes for task, deadline, exam, and event types; include a small legend.
- If several items fall on one day, show a compact count or stacked markers without overflowing the date cell.
- Clicking a date opens a day-detail panel listing that date's items with title, type, due time, priority, and status.
- Clicking a calendar item opens the corresponding existing Planner/Task/Event detail or edit view.
- New tasks/events created in Planner must appear on the calendar immediately. Changes to dates, titles, or completion status must update the calendar without duplicate entries.
- Respect the user's local time zone for date grouping. Avoid off-by-one-day errors when parsing date-only values; use local date components for date-only planner entries.
- Support empty states such as `Nothing scheduled for this day` and clear visual distinction between overdue, due today, upcoming, and completed items.
- Completed tasks remain visible with a completed marker or muted styling so the user can review their schedule.

### Data integrity

- Use existing task/event IDs and records as the source of truth.
- Do not create a second calendar-only copy of a task.
- Saving or editing an item in either Planner or Calendar must update the same record and trigger the existing save mechanism.
- Calendar markers are read-only summaries; completing a task from the calendar must call the same idempotent task-completion function used by Planner.

## 18. Pet Status & Skills panel on the Home / My World screen

Add a clearly visible **Pet Status & Skills** panel to the main screen. This panel is about the companion's game state and must remain visually separate from the user's academic Statistics page.

### Pet needs / status values

Show pet-specific meters or indicators for:

- Hunger — full / hungry / starving status, with an understandable 0–100 meter.
- Happiness — sad / okay / happy / delighted mood state.
- Energy — tired / rested / energetic state.
- Cleanliness — clean / dusty / needs a bath.
- Bond / Friendship — accumulated relationship progress from positive interactions.
- Current mood — a derived label (for example: Cozy, Sleepy, Excited, Hungry, Sad, Content), not an arbitrary unrelated random state.

Use accessible labels and icons as well as color; never communicate a status through color alone. Keep the pet's meters and the user's own productivity statistics in separate UI sections.

### Fair decay and recovery rules

- Pet needs may change gradually while the game is used, but avoid punishing the user for closing the browser or missing a day.
- Use elapsed-time calculations based on timestamps, not a decrement that assumes every interval fired while the browser was open.
- Cap offline decay to a modest maximum (for example, 6–8 hours) and prevent any value from going below 0 or above 100.
- Do not cause pet death, permanent loss, or removal of owned items because the user was away.
- Feeding, playing, petting, bathing/cleaning, and sleeping must visibly affect the relevant meters and save the result.
- Ensure repeated clicks cannot produce unbounded rewards or push stats above 100.
- Make status thresholds and decay rates configurable in one place and document them.

### Pet skills summary

Show unlocked and locked companion skills directly in the Pet Status & Skills panel, with:

- Skill name and short description.
- Passive or active classification.
- Unlock requirement (pet level, evolution stage, or an existing achievement).
- Current status: Locked / Unlocked / Ready / On cooldown, as applicable.
- A short explanation of the gameplay effect.

Retain the three selected companions' distinct identities. Example skill themes:

**Aconite Kitty — Tea, Mug & Chill Lo-Fi**
- Cozy Focus: a modest focus-session bonus or a focus-streak support effect.
- Tea Time: a restorative break reminder or small recovery interaction.
- Purrfect Concentration: unlocks a lo-fi study ambience or a focus-room cosmetic effect.

**Florapup — Nature & Botany**
- Growth Bloom: earns a small garden seed/decoration progress reward from completed study goals.
- Nature's Memory: supports review reminders or spaced-repetition prompts.
- Garden Guardian: unlocks garden growth visuals from consistent study streaks.

**Lunapurr — Moonlight, Dreams & Imagination**
- Dreamlight: unlocks a moonlit focus ambience or visual effect.
- Moonlit Memory: supports spaced-repetition or revision reminders.
- Starlight Inspiration: offers reflective journaling prompts or daily encouragement.

These are gameplay themes, not permission to invent large or exploitable coin multipliers. Keep bonuses modest, explain their effects, and make active skills genuinely usable from the UI. Do not show a skill as usable if it has no implemented behavior.

## 19. Brew Coffee mini-game: skill-based and non-exploitable rewards

The current Brew Coffee mini-game can be farmed by clicking repeatedly. Replace the trivial click-to-reward loop with a short skill-based sequence while preserving its coffee-brewing theme, artwork, and integration with the pet.

### Suggested mini-game flow

Use three short, understandable steps, such as:

1. **Grind timing:** stop a moving indicator within a target zone.
2. **Pour control:** hold/release or tap at the correct moment to reach the target fill level without underfilling or overflowing.
3. **Brew temperature / serving:** make one timing or balance choice to keep the drink in the ideal range.

- Show clear instructions before the round and a visible progress indicator for each step.
- Score the result from timing accuracy, pour accuracy, and temperature/serving accuracy.
- Add difficulty variation (target zones and timing speed) so repeated rounds are not solved by clicking the same place.
- Provide a practice mode that gives no coins, so users can learn without farming rewards.
- Award coins and pet joy only once after a round is fully completed. Clicking `Pour`, `Drink`, or `Share with Companion` repeatedly must never duplicate a reward.
- Cancelled, abandoned, or incomplete rounds grant no completion reward.
- Add a reasonable reward-bearing play limit or cooldown (for example, up to 3 coin-rewarded rounds per day); additional practice can remain available without coins.
- Persist daily reward claims and round IDs so refreshes cannot replay a completed reward.

### Suggested mini-game score rewards

Use this conservative starting table; keep all values configurable:

| Final score | Coins | Pet happiness |
|---:|---:|---:|
| 0–49 | 0 | 0 |
| 50–64 | 2 | +1 |
| 65–79 | 4 | +2 |
| 80–89 | 6 | +3 |
| 90–96 | 9 | +4 |
| 97–100 | 12 | +5 |

- Clamp pet happiness at 100.
- Never award the maximum reward merely for opening or clicking through the game.
- Show a results screen with the score breakdown and reward; save the completed round before allowing another reward-bearing round.

## 20. Shop & Inventory must both be accessible and fully functional

The current `Shop & Inventory` area shows only the Shop. Add two clear views/tabs inside the existing area:

- **Shop** — browse and purchase items.
- **My Inventory** — view all owned items, filter them by category, preview them, equip/use/place them, or unequip/remove them.

Do not replace the existing Shop layout wholesale. Extend its navigation and keep existing item catalog and currency systems where possible.

### Item categories

At minimum, distinguish:

- Wearables: hats, crowns, scarves, clothes, wings, capes, accessories.
- Furniture: shelves, tables, chairs, rugs, plants, lamps, wall decor, small decorations.
- Room / environment themes: complete room or scenery skins.
- Consumables: food, drinks, cleaning supplies, or other existing usable items.

### Every purchasable item must have a real result

Inspect the actual item catalog and map every purchasable item ID to a valid category, slot or placement anchor, renderer/effect, and action. Do not infer item behavior from a display label alone.

- If it is a wearable, equipping it must visibly overlay the currently selected pet.
- If it is furniture, placing/equipping it must visibly add it to the My World / Home scene.
- If it is a room theme, applying it must change the room/scenery visible in the main screen while preserving the desktop and window layout.
- If it is a consumable, using it must affect the relevant pet stat or game state and consume the item once.
- If an item has no implemented visual or gameplay effect yet, mark it `Coming Soon` / unavailable and disable purchase. Do not charge coins for a no-op item.
- Buying an item must deduct currency once, add it to Inventory once, and persist it.
- Equip / Place / Use must update the central state, re-render the affected view immediately, and save.
- Unequip / Remove must undo the visual effect while keeping the owned item in inventory.
- Prevent duplicate purchase/reward exploits and prevent spending coins below zero.

### Furniture and room examples that must be visibly represented

Implement visible scene placements for examples already present or requested in the catalog, including:

- Oak Bookshelf
- Bonsai Tree
- Pastel Handwoven Rug
- Cozy Attic Study
- Enchanted Forest Nook
- Twilight Library
- Sunlit Greenhouse

Treat individual furniture separately from full room themes. Furniture should be placed in visible, sensible anchors (floor, wall, desk, shelf, corner, window-side) in the current My World scene. Room themes should switch the room/background while retaining placed furniture where compatible.

- Save furniture placement, room theme, and equipped state.
- When the user changes companion or pet evolution stage, decorations must remain in the room and wearables must remain attached/adapted to the pet.
- Add a preview before purchasing or placing high-value decorations where practical.

### Rarity-based price balancing

Increase prices, especially for Rare and higher rarity items, but keep the economy achievable using the focus rewards in Section 22. Use these as starting price bands and inspect the actual shop catalog before applying them:

| Rarity | Wearables | Furniture |
|---|---:|---:|
| Common | 100–180 coins | 180–350 coins |
| Uncommon | 220–360 coins | 400–750 coins |
| Rare | 500–850 coins | 900–1,500 coins |
| Epic | 1,100–1,700 coins | 1,800–2,800 coins |
| Legendary | 2,200–3,500 coins | 3,200–4,500 coins |

Room / environment themes may cost approximately 2,500–5,000 coins depending on rarity and complexity. Keep exact catalog prices configurable. Do not apply a price increase to an item that is not purchasable or has no working effect.

## 21. Task completion must be one-time and idempotent

Fix the Planner task completion behavior so a completed task cannot be clicked repeatedly to generate repeated rewards.

- When the user marks a task complete, immediately set its status to `completed`, store `completedAt`, and disable or replace the completion button with a non-interactive `Completed` state.
- A completed task must not grant EXP, coins, quest progress, or streak credit again when clicked, refreshed, revisited, or triggered by duplicate events.
- Use a persistent reward-claim flag or transaction/event ID per task (for example, `completionRewardClaimedAt` or `rewardClaimed: true`). The reward function must check this flag before granting anything.
- If the app supports reopening an accidentally completed task, that action must not make the same task rewardable again. Keep the reward claim permanently associated with that task ID.
- Prevent two rapid clicks from racing and granting duplicate rewards; update state before rendering or awarding rewards.
- Keep completed tasks visible in Planner and Calendar with a clear completed style.

## 22. Focus timers, Deep Lock mode, Custom timer, and coin rewards

Fix the Deep Lock focus timer, which currently stops or fails to count down when its lock-screen overlay is active.

### Reliable timer implementation

- Use a timestamp/deadline-based timer (`endTime` / `Date.now()` or an equivalent monotonic time strategy) as the source of truth. Do not rely on decrementing a counter only when `setInterval` fires.
- Update the visible countdown at a short interval for display, but calculate remaining time from the deadline every time.
- The Deep Lock overlay must not pause, cover, or block the timer's update logic. It may limit navigation within the app, but it must not freeze JavaScript timing.
- Recalculate remaining time on `visibilitychange`, window focus, and after returning from a background tab.
- Persist active session start/end timestamps and paused state so a refresh can restore the correct remaining time or present a safe resume prompt.
- Pause/resume must add/subtract time correctly. Do not grant completion rewards if the session was abandoned or did not reach its valid end.
- Keep a clear, accessible emergency exit/confirmation flow for Deep Lock; do not claim to lock the operating system or prevent users from closing the browser.
- At completion, fire exactly one completion event and prevent duplicate EXP/coin awards.

### Custom timer

- Allow users to choose a custom duration through a numeric input or clear duration controls.
- Enforce sensible configurable limits (suggested: minimum 10 minutes, maximum 180 minutes).
- Display the selected duration before the user starts.
- Custom sessions must use the same reliable timer engine and autosave/resume behavior as the preset sessions.
- Do not silently substitute a preset duration when the user has selected a custom value.

### Suggested focus coin rewards

Use the following starting economy. Rewards are granted only after a valid session is completed:

| Focus mode | Duration | Coins |
|---|---:|---:|
| Pomodoro | 25 minutes | 12 |
| Extended | 50 minutes | 30 |
| Custom | User-selected | 1 coin per 5 completed minutes, maximum 20 coins |

Examples:
- Custom 25-minute session = 5 coins.
- Custom 50-minute session = 10 coins.
- Custom 100-minute session = 20 coins (cap).

This makes a custom session less lucrative than a preset session of the same duration, while still giving users control of their study time. Do not award the full custom reward for a partially completed session. If pause is supported, count only actual focused time and resume from the correct remaining duration.

- Coins must be calculated from the session type and verified completed duration, not from a user-editable display string.
- Each completed focus session has a unique ID and a one-time reward claim.
- Store the session record and reward result before presenting the completion screen.
- Keep all reward values in one configuration object for future balancing.

## 23. EXP progression must show remaining EXP and scale harder over time

The Home pet panel and Pet Profile must display:

- Current pet level.
- Current EXP within the current level.
- EXP required for the next level.
- A visible progress bar.
- Exact remaining EXP needed to reach the next level.
- Next evolution milestone and its level requirement, if not yet reached.

Use a progressively increasing EXP requirement rather than the same small threshold at every level. Suggested configurable starting formula:

`expToNextLevel(level) = 100 + 20 * (level - 1) + 5 * (level - 1) ** 2`

Example requirements for the next level:

| Current level | EXP required to reach next level |
|---:|---:|
| 1 | 100 |
| 2 | 125 |
| 3 | 160 |
| 4 | 205 |
| 5 | 260 |
| 6 | 325 |
| 7 | 400 |
| 8 | 485 |
| 9 | 580 |
| 10 | 685 |
| 11 | 800 |
| 12 | 925 |
| 13 | 1,060 |
| 14 | 1,205 |

- Apply the existing companion evolution milestones consistently: Egg 1, Baby 2, Young 3, Teen 6, Adult 10, Mythical 15.
- The pet must not evolve merely because its displayed label changed; stage must be derived from the real level/progression state.
- Preserve already earned EXP and level during migration. If old saves use a different EXP scale, write a safe migration that does not reduce the user's current level or destroy earned progress.
- Do not award EXP repeatedly for the same completed task, mini-game round, or focus session.
- Keep the EXP formula in one documented configuration function so difficulty can be tuned without editing multiple files.

## 24. Main screen layout and labels

Make only the following targeted UI adjustments. Preserve the existing layout style, window frame, desktop interface, and other controls.

- The Home button currently labeled `Notebook` opens the Future Me letter page. Rename its visible label to **Future Me** or **Letters to Future Me** so the label matches its destination. Do not change the destination or remove the feature.
- Separate pet interaction buttons (Pet / Play / Feed / Bathe or Clean / Sleep, as currently supported) into a visually distinct companion interaction group near the pet display. Keep general quick actions (Study, Add Task, Calendar, Journal, etc.) in their own group.
- Change the Home `Pet Shop` button icon from a bucket emoji to a shop/storefront emoji such as `🏪` or an existing matching icon asset. Keep its existing destination and functionality.
- Remove the visible **Official Reference Sheet** view/tab from the Pet & Evolution user interface. Do not delete the underlying reference assets or species data used by the implementation guide.
- Keep navigation labels, button actions, and page destinations consistent. Do not silently leave an old label pointing to an unrelated page.

## 25. Daily motivational messages for the user

Add a motivational message area on the Home screen, separate from pet dialogue and separate from academic statistics.

- Show a short, supportive message that encourages consistency without shaming the user for missed days.
- Rotate or select one message per day (or allow a user-triggered refresh with a reasonable limit); do not change on every component re-render.
- Keep messages concise and visually consistent with the cozy STUDYPET aesthetic.
- Include a varied set of original messages, for example:
  - “Small steps still move you forward.”
  - “You do not have to finish everything today. Just begin with one thing.”
  - “Rest is part of progress, too.”
  - “A little focus today is a gift to your future self.”
  - “Progress is not a race. Keep growing at your own pace.”
- Do not present motivational messages as medical or mental-health advice.
- Save the selected daily message/date so it remains stable during the day.

## 26. Location permission and real local weather

Add optional location-based weather personalization while preserving the existing real-time local clock behavior.

### Consent and privacy

- Do not request location automatically on first page load.
- Explain why location is requested and ask the user to click an explicit `Enable local weather` / `Use my location` control.
- Only then call the browser Geolocation API.
- If permission is denied, unavailable, or times out, keep the app working and offer manual city selection or clearly labeled decorative in-game weather.
- Do not block onboarding or other features if location permission is denied.
- Store only the minimum location information needed. Prefer a user-approved city/region label; do not expose precise coordinates in the interface or save them unless the weather provider requires them.
- Provide a setting to disable location-based weather and clear stored location data.

### Weather integration

- Inspect whether the current app already has a weather provider/API. Reuse the existing provider if present rather than adding a duplicate.
- If no provider exists, make the provider/API configurable and do not hard-code secret API keys in client-side source code. If a secure key/backend is unavailable, explain the limitation and offer manual city selection or decorative ambient weather instead of pretending the weather is live.
- Refresh weather at a reasonable interval and handle network/API failures with a graceful fallback.
- Overlay weather visuals (rain, clouds, clear, etc.) inside the scenery window without replacing its background or frame.
- Keep the day/evening/night lighting tied to the device's actual local `Date` clock regardless of the weather result.
- Clearly distinguish real weather from decorative in-game ambience.

## 27. Hatching and evolution popups: no automatic rename prompt

This section overrides any earlier instruction that says to prompt for a pet name immediately after hatching.

- When the egg hatches, show only the hatching celebration popup with the new companion illustration, stage name, description, and a short pet quote.
- Do **not** automatically open a name input, rename dialog, or companion selection prompt after hatching.
- When the pet evolves to Baby, Young, Teen, Adult, or Mythical, show only the `PET EVOLUTION!` celebration popup with previous stage → new stage, new illustration, stage name, description, and a short quote.
- Do not ask the user to rename the pet at every stage.
- Keep the user's existing custom pet name unchanged through hatching and all evolutions.
- Provide a separate, optional **Rename Pet** action in Pet Profile or the pet settings area. The user chooses when to rename; it is never forced by a hatch/evolution event.
- Ensure each popup appears once for the corresponding event, not on every page load or refresh.

## 28. Shop / Inventory and world-decor regression rules

Before marking the Shop complete, inspect every item in the actual catalog and verify its expected behavior. The examples below are explicit acceptance targets:

- `Oak Bookshelf`: visible bookshelf placed in the room.
- `Bonsai Tree`: visible potted bonsai placed in the room.
- `Pastel Handwoven Rug`: visible floor rug.
- `Cozy Attic Study`: changes to the matching room/environment theme.
- `Enchanted Forest Nook`: changes to the matching room/environment theme.
- `Twilight Library`: changes to the matching room/environment theme.
- `Sunlit Greenhouse`: changes to the matching room/environment theme.

For every catalog item, create a verification map containing `itemId`, category, rarity, price, purchase handler, inventory representation, action (equip/place/use), renderer/effect, and save field. Test each item at least once. If an item has no renderer/effect yet, do not allow purchase until implemented.

## 29. Regression testing and completion report

Do not report success simply because there are no syntax errors. Test the visible behavior and the state changes.

### Calendar
- [ ] Planner tasks and events appear on the correct dates.
- [ ] Date markers distinguish tasks, deadlines, exams, events, and completed items.
- [ ] Selecting a date shows its items; selecting an item opens the same Planner record.
- [ ] Edits in Planner update Calendar and vice versa without duplicates.

### Pet status and skills
- [ ] Home shows pet status meters separately from user Statistics.
- [ ] Feeding, playing, petting, cleaning/bathing, and sleeping update the correct meters.
- [ ] Mood is consistent with the pet's needs.
- [ ] Unlocked and locked skills show the right requirement and working effects.
- [ ] Needs change fairly and do not punish long offline periods excessively.

### Brew Coffee mini-game
- [ ] The mini-game requires timing/skill across multiple steps.
- [ ] Repeated clicks cannot repeatedly grant coins or joy.
- [ ] A completed round is rewarded once and stored.
- [ ] Practice mode provides no currency.
- [ ] Daily reward limit/cooldown is enforced.

### Shop and Inventory
- [ ] Shop and My Inventory are both accessible.
- [ ] Buying deducts coins once and adds the item once.
- [ ] Wearables visibly appear on the pet.
- [ ] Furniture visibly appears in My World.
- [ ] Room themes visibly change the environment.
- [ ] Consumables visibly affect the appropriate stat and are consumed once.
- [ ] Every purchasable item has a verified effect; no-op items cannot be purchased.
- [ ] Rarity prices follow the configured economy and high-rarity items are meaningfully more expensive.

### Tasks and timers
- [ ] A completed task cannot grant duplicate rewards.
- [ ] The completed button becomes disabled/non-interactive.
- [ ] Deep Lock timer continues accurately while its overlay is active.
- [ ] Timer recovers correctly after tab switching, visibility changes, pause/resume, and refresh.
- [ ] Custom duration can be set and is honored.
- [ ] Pomodoro, Extended, and Custom sessions award the configured coin amounts only once after completion.

### EXP and motivation
- [ ] Home shows current EXP, required EXP, progress bar, remaining EXP, and next evolution milestone.
- [ ] EXP requirements increase according to the configured curve.
- [ ] The same task/session cannot grant duplicate EXP.
- [ ] Daily motivation is visible, stable for the day, and separate from pet dialogue.

### UI and location weather
- [ ] `Notebook` is relabeled to `Future Me` / `Letters to Future Me` and still opens the correct page.
- [ ] Pet interaction buttons are grouped separately from general quick actions.
- [ ] Pet Shop uses a storefront/shop icon, not a bucket icon.
- [ ] Official Reference Sheet is no longer visible as a Pet & Evolution tab/view.
- [ ] Location permission is requested only after explicit user action.
- [ ] Denied location permission does not break the app.
- [ ] Weather source/fallback is honestly labeled and local-time lighting remains correct.

### Existing feature and data preservation
- [ ] The three companion choices and their reference identities remain intact.
- [ ] Hatching/evolution still work and no automatic rename prompt appears.
- [ ] Pet name and scholar name remain correct across the app.
- [ ] Pet quotes, skills, equipment, furniture, room theme, tasks, calendar, timer, shop, inventory, planner, journal, quests, and statistics survive refresh.
- [ ] Existing saves and legacy companion IDs are preserved safely.
- [ ] No duplicate scripts, console errors, broken navigation, or regressions remain.

## 30. Safe implementation order for this addendum

Implement these changes in small batches, not all at once:

1. Inspect current project files, schemas, timer engine, task reward handler, shop item catalog, and scene renderer. Make a backup. Do not edit until the real implementation points are identified.
2. Fix one-time task completion and reliable timer behavior (Deep Lock, Pomodoro, Extended, Custom).
3. Implement EXP curve and exactly-once focus/task reward transactions.
4. Add the Calendar using the existing Planner/Events data source.
5. Add Home Pet Status & Skills and daily motivation panel.
6. Upgrade Brew Coffee mini-game with score-based, limited rewards.
7. Add Shop/My Inventory views and item-by-item renderer/effect mapping; implement furniture and room themes in My World.
8. Apply targeted Home UI label/button grouping changes and hide Official Reference Sheet from the user-facing tab.
9. Add opt-in location permission and real weather integration/fallback.
10. Run the full regression checklist, verify local autosave, and report any item or API that remains unsupported.

For each batch, report exactly which files were changed, which existing functions were reused, and which tests passed or failed. Preserve the existing project layout and the three companion evolution lines. **Do not delete, replace, or silently simplify any previously implemented feature.**
