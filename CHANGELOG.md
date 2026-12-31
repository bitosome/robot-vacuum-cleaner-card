# Changelog

## 0.25.0 — 2026-12-31

- One kind of tile everywhere: the icon in a round disc on the left, the name and its value beside it. All tiles and rows share the same left and right edges; rooms are no longer set in.
- The robot's icon, name and battery moved out of the status tile to the top of the card. The icon lights up while the robot cleans.
- The status tile holds the state, the progress and one main action. The area and time of the current pass are small readings with an icon. While the robot cleans, the tile is lit like every other active tile. **Return to dock** no longer competes with **Resume robot**, **Continue now** or a recovery action: it is the main action only when there is no other.
- **Find, Dock, Map, Settings, Care** and **Details** are six tiles below the status, three to a row. A tool is hidden or disabled in the same cases as before.
- **Sequence activity** and **Room defaults** are rows with their icon on the left. Room defaults shows the default mode at its end; its saving state is its second line. "Shared plan" and the saving state of the plan moved beside the **Rooms** heading.
- A room is one compact tile, about 72 pixels high instead of 126: drag handle, icon, name with its settings in one line of text, sequence number, cog and switch. Long settings wrap instead of being cut. While nothing can be switched, the cog takes the end of the tile. The number, the cog and the switch stand in the middle of the tile at every width.
- During a clean, a room says **Cleaned**, **Cleaning** or **Queued** in words only. The check mark and the clock beside its number are gone; what they said is in the tooltip and the description for screen readers.
- Dialogs: settings, dock actions, care and details stand on tiles, without lines between the settings. Every setting has its own icon in a disc on the left; **Mode** no longer shows the same drop as **Water flow**. Do not disturb, child lock and off-peak charging are switches; the words On and Off are gone. The voice volume shows its value while you drag.
- Dialogs: notes such as "Changes apply to the robot immediately." stand under the settings in small text. A footer appears only with buttons. "Live state from Home Assistant" is gone. A question such as "Clean-water tank refilled?" is plain text above two equal buttons.
- **Room defaults**: **Apply to all rooms** has a row of its own; **Reload shared settings** and **Refresh rooms** share the next one. **Zones & areas** and **Sequence activity** open like every other list of the family.
- Uses `@bitosome/ha-card-ui` 2.0.0.

## 0.24.0 — 2026-12-30

- Space Hub look: rooms and panels use the family tile face with 8px gaps. A room's icon sits in a round disc that fills with the accent colour when the room is selected and with the active colour while it is being cleaned; this replaces the coloured border.
- Room states, recovery notes and run times use the readable text tones, also on a selected or active room. The number of the room being cleaned is dark on blue, like its icon.
- Uses `@bitosome/ha-card-ui` 1.14.0.

## 0.23.0 — 2026-12-12

- A mopping pass that ran out of water says so. With queue companion 0.20.0 or newer, the room tile reads **Cleaned · water ran out** with a water-alert icon, and the pass in **Sequence activity** shows **Water ran out** with the time the robot reported its tank empty. The pass stays confirmed: it covered the floor, part of it without water. Vacuum passes are never marked.
- While the robot is mopping with an empty tank, a warning says so under the status, also for a job started outside the card.
- **Errors & warnings** lists "Robot water tank empty" with its room and resolution time.
- Older companions report none of this, and the card shows nothing new with them.

## 0.22.0 — 2026-11-29

- Routes follow the LocalRock app. Vacuum rooms and Vacuum & mop rooms offer every route (Standard, Deep, Deep+, Fast); Vacuum then mop offers Standard and Fast only. A vacuum room shows its route pill and sends its route; one saved without a route loads and runs on Standard. Needs queue companion 0.19.0 for the new route table; with an older companion Vacuum still shows no route.

## 0.21.0 — 2026-11-05

- Owed dock care can be skipped. With queue companion 0.18.0 or newer, **Skip** sits beside **Resume dock care** / **Return to dock**, and **Skip dock care** is in the Dock modal. It releases the robot for new cleaning without stopping the dock or marking the bin and mops as clean; activity shows **Dock care skipped** with each step marked Skipped. The request is bound to the displayed run and checkpoint revision, and is disabled while a command awaits confirmation. Older companions show no skip action.

## 0.20.0 — 2026-11-03

- Bundle `@bitosome/ha-card-ui` 1.6.0. The sequence and cleaning progress bars are the shared family level meter, with the same 6px track as the vehicle battery, Vallox fan speed and printer progress bars; the fill keeps the active colour and still reads as a progress bar to assistive technology.
- Unselected device On/Off toggles keep their label centred instead of reserving an invisible check mark.

## 0.19.0 — 2026-11-03

- Adopt `@bitosome/ha-card-ui` 1.4.0. Pending Start, Pause, Resume, Stop, Return to dock, Continue, Clear and Save actions keep their place with the shared busy indicator, a named pending label and `aria-busy`; the polite live region still announces the wait.
- Recovery confirmations and the queue-edit Apply/Cancel footer split the width equally; Cancel keeps first focus in recovery prompts.
- Use the shared notices for command errors, water-tank warnings, unavailable controllers, stale selections and queue-edit problems, each with a severity icon, tone and status or alert role. Empty map and room states use the shared empty state.
- Status colours, focus rings and selection use the family `--family-*` aliases and the theme primary colour, so completion, active work and warnings no longer show two greens or a separate accent.
- Settings, metrics, Room defaults and activity stages use the shared chips; on/off device settings use the shared toggle with a visible check; text actions use the shared quiet button at 13px.
- Last clean, activity and dock-care times follow the Home Assistant profile language, 12/24-hour clock and time zone instead of the browser.
- Unavailable rooms now show their unavailable colour; activity times are no smaller than 11px.

## 0.18.3 — 2026-11-03

- Use the shared button style for every card action. Return to dock and Clear stopped sequence no longer use a separate 46px accent style next to Pause and Stop, and toolbar actions keep the shared 13px labels.
- The two recovery confirmation buttons are no longer stretched to unequal widths.

## 0.18.2 — 2026-11-01

- Keep confirmed rooms visibly **Cleaned** when a sequence is interrupted, cancelled into dock care or waiting for attention. Retain its assigned order and settings across a dashboard reload.
- Distinguish the interrupted sequence from an unrelated native robot job, and show a partial room’s confirmed passes without claiming the whole room is clean.
- Keep historical progress separate from the next plan: clearing, recovery or a fresh sequence cannot copy earlier completion into new room tiles.
- Add mobile release-bundle regressions for retained floor progress, dock transitions, missing map rooms, partial passes and stale-run isolation.

## 0.18.0 — 2026-10-26

- Give Dock a compact shared modal with explicit Wash mops, Empty bin and Dry mops controls, native running state and Start/Stop actions. Supported unavailable controls remain visible with an explanation.
- Keep an allowed Stop available while the queue owns dock care; every action still goes through the companion's live validation.
- Show the companion's persisted dock-care checkpoint, per-action confirmation times and a guarded Resume dock care action. Returning to the dock alone never claims a wash or emptying completed.
- Retain partial room outcomes after cancellation. Cleanup obligations recorded during active floor work do not hide Pause, Stop, Return to dock or water-error recovery.
- Add reusable synthetic dock scenarios to the preview and release-bundle regression coverage for native controls, cancellation, interrupted care and truthful history.

## 0.17.1 — 2026-10-26

- Open Room defaults and each room’s settings from the common cog into the shared modal, while retaining visible settings pills, native sorting and room toggles on the card.
- Preserve automatic shared preferences and plan saving, plus explicit Apply/Cancel for edits to a running queue. Opening an editor alone does not begin a queue transaction.
- Keep started or unavailable rooms inspectable with an accurate read-only explanation; protect against room removal, queue advancement and delayed save failures while editing.
- Use a full-width mode selector on small screens, restore focus to the clicked opener, and distinguish modal launchers from inline disclosures.

## 0.17.0 — 2026-10-25

- Bundle `@bitosome/ha-card-ui` for canonical Space Hub glows, reusable notices and the shared modal controller/shell.
- Unify Dock, Map, Settings, Care, Details and recovery confirmations under the same X, Escape, backdrop and focus lifecycle.
- Keep room settings and native draggable planning inline, including shared autosave, active queue Apply/Cancel and retained sequence activity.
- Keep dispatched settings requests independent of dialog navigation; late responses cannot close a reopened view or enable duplicate commands.

## 0.16.7 — 2026-10-25

- Adopt shared Space Hub header, action and dialog primitives without changing cleaning commands or the native HA sortable adapter.
- Give recovery confirmations the same MDI X and native focus behavior as other dialogs; protect pending opens during teardown or robot changes.
- Use compact device rows, 16px editing inputs and a bounded scroll body with fixed header/footer.
- Preserve shared plan autosave, live queue editing, suction capability restrictions and retained activity.
- Validate 299 frontend tests, including confirmation dismissal and modal lifecycle regressions.
