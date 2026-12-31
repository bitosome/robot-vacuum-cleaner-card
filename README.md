# Robot Vacuum Cleaner Card

A dedicated Home Assistant robot control card with Space Hub's shared tile surfaces, typography and under-tile glow. See what the robot is doing, clean every room on the robot's current map, or choose an ordered sequence of its rooms with settings per room.

Drag rooms into the desired order, then toggle the rooms to include. Each enabled tile shows its sequence number. During cleaning, drag or toggle untouched rooms directly, then **Apply changes** to update the remaining queue. Current and completed rooms stay protected. Press **Start sequence · 3 rooms** to start. The committed sequence runs in Home Assistant, even after the dashboard closes.

Faults appear under **Sequence activity → Errors & warnings**, with the affected room, reported time and resolution time. Resolved warnings remain in the shared history; they do not mean the robot still has a fault. This requires companion v0.14.1 or newer.

An unresolved interrupted sequence keeps its assigned room tiles and settings visible: **Cleaned** means every assigned pass was confirmed; a partly finished room shows its confirmed pass count. These outcomes survive returning to the dock and dashboard reloads. A new plan uses separate selection state, while earlier results remain in **Sequence activity**.

## Features

- Robot status, battery, overall sequence progress, and optional current-pass cleaning area/time.
- Explicit room selection, pause, resume, stop and return-to-dock controls.
- Numbered room selection with visible selected, queued, cleaning and completed states.
- Persistent sequence activity: each room’s vacuum/mop passes, verified outcomes and times, including interrupted runs and the previous five sequences.
- Manual **Vacuum**, **Mop**, **Vacuum & mop**, and **Vacuum then mop** modes, with supported suction, water, mop route and ×1/×2 controls.
- A read-only **Zones & areas** report that shows which Roborock rooms each Home Assistant area claims, which robot rooms no area covers yet, and which mapped areas the robot no longer reports.
- Room-first sequencing: the tiles are the robot's own rooms, each cleaning one room at a time in your order with its own mode, suction, water, mop route and repeat count.
- The [queue integration](https://github.com/bitosome/ha-robot-cleaner-queue) verifies the robot's own successful cleaning record before moving to the next room. Pauses, recharge breaks and mop washing do not finish a room. A room that begins slowly after the robot docks — while the dock is still washing or drying the mop — is waited out rather than abandoned.
- Command acknowledgement, errors, unavailable states and interrupted-queue recovery.
- Touch and keyboard controls, a visual configuration editor, responsive layout, reduced motion and theme support.

## Requirements

Room starts and saved plans require the [Robot Cleaner Queue](https://github.com/bitosome/ha-robot-cleaner-queue) integration with `control_version: 5` or newer and the native Roborock integration. Install the card and companion separately through HACS (Dashboard and Integration respectively), include the companion's YAML package, then restart Home Assistant.

Native robot rooms need no Home Assistant area mapping. Area mappings supply shared room names/icons and are shown in **Zones & areas**. Older companions that report only `room_targets` can still run mapped-area plans with common settings; update the companion for settings per robot room. An unavailable companion never turns an empty selection into a whole-home clean.

### Continue after an interruption

Companion `control_version: 6` adds recovery of the retained sequence. **Continue sequence** resumes its confirmed unfinished robot job, or continues with the next pending pass. If the robot no longer retains that job, **Retry current pass** repeats only the unconfirmed pass; all confirmed passes remain done. If the robot already continued on its own, **Continue sequence** reconnects tracking and the remaining rooms without restarting the current pass. **Check dock completion** handles a sequence whose floor cleaning is already complete. The companion validates current robot state and room settings before allowing each action.

A clean-water warning may stay latched after refilling. When the companion identifies that specific recoverable case, the card asks you to confirm **I refilled the tank** before continuing. This acknowledgement belongs only to the current pass, not future cleaning. Other faults and uncertain commands remain blocked with a reason.

During a native charging break, the hero, room and activity show **Charging to continue**, and measured area/time are labelled **Pass so far**. **Continue now** appears only with the new companion and is enabled only when it confirms the retained room job can safely resume. It does not start a whole-home clean. Commands carry the run and pass identity so an old dashboard cannot continue a different sequence. Native scheduling and battery rules still apply; the card does not promise an automatic resume time.

**Optional**

- Status, battery, progress, area, time, error and dock-error entities. They only affect what is displayed; safety decisions always use the native coordinator's own state, not your sensor mapping. The robot's `supported_features` decides which physical controls appear.

**Compatibility**

- Verified against **Home Assistant Core 2026.9.4** and python-roborock 7.4.2. Untested cores, other robot platforms and other Roborock protocols are not claimed to work; the integration fails closed rather than guessing.
- The card and the integration are versioned and installed independently. The card detects capabilities at runtime, so an older integration keeps working, and a newer card says so when a capability response is incomplete.

## Install the card

Build with `npm ci && npm run build`, then copy `dist/robot-vacuum-cleaner-card.js` to `/config/www/robot-vacuum-cleaner-card.js`. Register `/local/robot-vacuum-cleaner-card.js` as a JavaScript module in Home Assistant's dashboard resources.

To install through HACS:

1. Open **HACS → Custom repositories** and enter `https://github.com/bitosome/robot-vacuum-cleaner-card`.
2. Select **Dashboard**, add the repository, then download the latest release.
3. Reload the browser and add **Robot Vacuum Cleaner Card** to your dashboard.

HACS downloads `robot-vacuum-cleaner-card.js` from the published GitHub release. The source-only default branch is hidden because its generated `dist/` directory is not committed. If adding the repository previously failed before the first release, retry after refreshing HACS.

This repository ships the frontend only. The [Robot Cleaner Queue](https://github.com/bitosome/ha-robot-cleaner-queue) integration is a separate install — see [Requirements](#requirements).

## Configure

```yaml
type: custom:robot-vacuum-cleaner-card
entity: vacuum.robot
name: Robot
battery_entity: sensor.robot_battery
status_entity: sensor.robot_status
cleaning_entity: binary_sensor.robot_cleaning
current_room_entity: sensor.robot_current_room
progress_entity: sensor.robot_cleaning_progress
area_entity: sensor.robot_cleaning_area
time_entity: sensor.robot_cleaning_time
error_entity: sensor.robot_vacuum_error
dock_error_entity: sensor.robot_dock_error
queue_entity: sensor.robot_cleaner_queue
```

All cleaning and movement controls call the integration directly. Legacy `queue_script` and `require_queue` keys are ignored; a missing integration disables controls, with no script or native-vacuum fallback. Use the integration’s native cleaning-plan button for a wall switch.

Rooms, their names and their floors come from the robot, so there is no room list to maintain. The only per-room configuration left is optional appearance:

```yaml
area_overrides:
  kitchen: {name: Kitchen, icon: mdi:stove}   # by Home Assistant area id
  "0_13": {name: Dining area, icon: mdi:table-chair}   # or by robot room id
```

Entity names above are examples. `rooms` and `full_clean_entity` are **read but unused**: routine buttons are no longer part of any plan, so a configuration that still carries them keeps loading and simply ignores them. Without robot rooms the card falls back to Home Assistant's mapped areas (`room_targets`), which is the only other plan the companion can run. Optional `activity_entity` can identify an externally initiated room clean (`cleaning`, `active` or `on`); it never proves completion. The robot's `supported_features` determines available physical controls. `area_overrides` styles a tile by the Home Assistant area id a room is mapped to, or by the robot room id (`0_12`) when it has none.

Configure the optional telemetry entities you have. Missing values are omitted. The top sequence bar counts completed rooms. A room counts only after every assigned pass and repeat is confirmed, including both vacuum and mop. Final docking is reported separately, so 100% rooms cleaned does not claim the robot has finished returning or dock care. Whole-home plans without named rooms show confirmed passes instead. This is verified work, not elapsed-time or floor-coverage estimation. Native percentages are shown only for a clean outside the sequence. Cleaning metrics belong to the current job, not the complete multi-room sequence. The robot's current-room reading describes location; a room tile is marked completed only by the queue integration's verified cleaning record.

## Plan on the main screen

The card starts with the robot’s name, its icon in a disc that lights up while it cleans, and its battery. The status tile below holds the state, the progress and the one main action. Robot tools—**Find, Dock, Map, Settings, Care and Details**—follow directly below it as tiles, three to a row, above plan settings and all rooms. **Dock** opens the shared modal with **Wash mops**, **Empty bin** and **Dry mops**, when supported. Each row shows the native state and a Start/Stop action. Supported controls that are temporarily unavailable remain visible and disabled; the companion checks action-specific supplies, jobs and command ownership before dispatch. A supported Stop remains available during queue-owned dock care. **Return to dock** is the separate movement action. Unsupported tools stay hidden.

Every room is one compact tile: drag handle, icon, name, sequence number, settings cog and switch. During a clean, its state stands under the name in words. A line under the name says its mode, suction, water, route and repeat count, for example **Vacuum & mop · Max · High · Standard · ×2**; it wraps on a narrow screen instead of being cut. Open the cog in a room tile to edit its settings in the shared modal, even before selecting the room. The **Room defaults** row shows the default mode and opens the same editor for defaults; closing either modal keeps edits and their existing save or queue-apply behavior. Only relevant native options appear: vacuum omits water; mop omits suction. Routes follow the LocalRock app: Vacuum, Vacuum & mop and Mop offer every route, and Vacuum then mop offers Standard and Fast only; a vacuum room without a chosen route runs on Standard. Suction uses **Quiet**, **Balanced**, **Turbo**, **Max**, and **Max+**; **Max+ is available only in Vacuum mode**, including when connected to an older companion. Mixed modes stop at Max. A saved Max+ mixed-mode room remains visible but needs an explicit correction before starting or saving. **Water flow** offers Low, Medium, and High; the Roborock app’s custom 1–30 control is not exposed by the current integration. **Use defaults** removes a room override. **Room defaults** affects rooms without overrides. **Apply to all rooms** explicitly replaces custom settings and loaded-plan overrides on the current map, while keeping the selected room order and other floors unchanged. Editing sends no robot command.

Drag rooms by their handles to arrange the cleaning order, then use each room’s toggle to include or exclude it. Toggling never changes the order or starts cleaning. Enabled rooms show their sequence numbers. Handles also support Arrow Up/Down and Home/End; Escape cancels a drag. The rest of each tile remains available for normal touch scrolling. **Start sequence · N rooms** starts exactly that order. **Select all** explicitly includes every room on the current map. No selection means Start is disabled.

Each native room finishes all its passes before the next room. **Vacuum then mop ×2** vacuums that room twice, then mops it twice, then advances. Completion counts cleaning stages internally; room tiles only say Completed after all that room's stages finish.

On the current companion, the selection and exact per-room settings save automatically in Home Assistant for the wall switch, without starting cleaning. Older companions retain **Save plan** and **Reload** controls. One plan is stored per robot and survives restarts/browser changes. A retired Roborock routine plan must be replaced explicitly; it never falls back to full-house cleaning. Missing rooms, map changes and unsupported settings are rejected rather than silently substituted.

## Reliability and recovery

Execution lives in the companion, not in a browser timer. It applies settings, waits for native readback, sends one start, and requires the robot's successful cleaning record before advancing. Pauses, recharging and dock care are not completion. Deferred settings resume only where no command was attempted; uncertain physical commands are never replayed.

With companion v0.13.0, **Restoring sequence** keeps the committed room order, settings and completed passes visible after Home Assistant restarts. The companion checks the native robot job and its cleaning record before continuing pending passes; the card never invents completion or automatically starts a replacement job. A retained paused or charging robot can offer **Resume robot** or **Continue now**. Its confirmation resumes the robot's current job, and the sequence still requires a matching cleaning record before advancing. A changed run, pass or robot job invalidates that confirmation. If the previous pass cannot be verified, the existing recovery controls explain what needs review instead of silently marking it done.

The card shows committed settings while a sequence runs. Acknowledgement windows disable motion while still allowing a new draft to be edited or saved. **Stop** cancels remaining work and stops; **Return to dock** returns the robot and cancels remaining work. After Stop is confirmed, **Return to dock** stays available for an idle robot away from its dock, including a cancelled or interrupted sequence. It does not require a startable cleaning plan and stays hidden while docked, returning or receiving dock care. **Clear sequence** clears execution state; it does not stop the robot. With a history-capable companion, the activity record remains available.

A specific empty clean-water warning permits vacuum-only work. Mopping still needs water; a mixed plan can begin with a vacuum-only room, but later mopping cannot bypass the dock checks. Firmware may refuse an otherwise available action.

## Robot feature coverage

Only supported native Home Assistant controls are offered. Supported dock controls stay visible when temporarily unavailable; the card never enables entities automatically.

| Feature | Support |
| --- | --- |
| Vacuum, mop, simultaneous vacuum/mop, sequential vacuum then mop | Per room, with supported suction/water/route and ×1/×2 |
| Ordered rooms, repeat passes, saved plan, hardware toggle | Home Assistant queue integration |
| Pause/resume/stop/dock/find | Native supported features and live state |
| Dust emptying, mop washing/drying | Dock panel; action-specific readiness and supplies |
| Map display and map selection | View-only map image; native map selector in Settings while idle; no automatic map switching between rooms |
| Volume, DND and quiet hours, child lock, emptying mode | Native controls in Settings |
| Off-peak charging and times | Conditional on native entities being enabled and available |
| Mop/water-box attachment, tank warnings, drying time, last clean, lifetime totals | Read-only Details, when native entities exist |
| Consumable time remaining | Care panel; reset counters after servicing in the Roborock app |
| Map editing, no-go zones, virtual walls, obstacle photos, camera, SmartPlan/AI cleaning, custom numeric water flow | Not implemented: no verified safe native control contract; use Roborock app |
| Scheduled starts | Home Assistant automations can call the saved-plan service; no schedule editor in this card |

This is not complete Roborock app parity. Coverage depends on robot model, firmware and the native integration. See the [official Roborock integration documentation](https://www.home-assistant.io/integrations/roborock/) and the companion's [execution contract](https://github.com/bitosome/ha-robot-cleaner-queue/blob/main/docs/queue-backend.md). Offline tests verify commands and recovery, not physical cleaning.

## Hardware toggle

Call `robot_cleaner_queue.control` with `{command: toggle_saved, vacuum: vacuum.robot}`. When idle it runs the saved room plan. Holding again while busy cancels future rooms, stops the unfinished job when necessary and returns to the dock. With companion v0.17.0, the retained dock-care checkpoint requires emptying if vacuuming was observed and mop washing if mopping was observed. The companion observes native automatic care first and dispatches only missing required work, subject to current dock availability and supplies. Legacy service/storage names containing `preset` remain for compatibility, but no Roborock routine is executed.

## Develop and preview

```sh
npm ci
npm run check
python3 -m http.server 8767 --bind 127.0.0.1
```

`npm run check` typechecks, builds and runs the frontend tests against the shipping bundle. The backend queue suites belong to the [queue integration](https://github.com/bitosome/ha-robot-cleaner-queue) repository.

Open `http://127.0.0.1:8767/preview/`. The interactive preview is entirely local and never connects to a robot. It includes selection, start/pause/resume, room completion, docking, recharging, mop washing, faults and unavailable states, plus dark/light themes and phone widths.

## Design provenance

Space Hub Card is the design reference; the room list and shared modal editors follow the NIBE dashboard’s compact surfaces and progressive disclosure. The shared tokens, glow helper, stacking model and modal shell are bundled from `@bitosome/ha-card-ui`. See [provenance](src/shared/PROVENANCE.md). There is no runtime dependency on another local checkout.

This is a public, reusable project. Examples contain no production configuration, household maps or credentials. MIT licensed.

### Shared room settings

With queue companion v0.15.0+, defaults, individual room settings (including
unselected rooms), selection and tile order save automatically to Home Assistant.
They survive browser refreshes, integration updates and HA restarts, and are shared
by all authorized users. Other dashboards refresh from published revisions.
Wait for the saving indicator to finish before closing the dashboard. A failed or
conflicting save retains the local edits and offers Retry/Reload; it never silently
overwrites another user's revision.

**Apply to all rooms** remains explicit: it makes every room on the current map
inherit the defaults and autosaves the result. **Use defaults** removes one room's
override. Other floors retain their preferences. Selected-room changes also update
the shared wall-switch plan after preferences finish saving. Saving never starts a
robot or alters a running sequence; pending-run edits still use their separate Apply
operation. Older companions retain manual save controls for compatibility.

### Saved plan on opening the card

The saved wall-switch plan preloads automatically when the robot is available and
no sequence is active. Its room order and effective cleaning settings are restored
without starting a clean. Current companions autosave changes and show saving or
conflict status. On older companions, **Save plan** becomes available only when
that plan changes; reverting the change disables it again. **Reload** discards
legacy plan edits and restores the shared saved plan. **Save plan** is at the end of
the compact **Wall switch** row.

Loaded plan settings are separate from shared defaults/room preferences. Reading
or reloading a plan never replaces unrelated preferences. With companion v0.9.1,
other dashboards refresh when a plan is saved; a locally changed draft is preserved
and a conflicting save is rejected until reloaded. Unavailable rooms/maps or options
are reported for review rather than silently substituted. Active sequences keep
their own frozen settings and are never started by loading a plan.


### Floor cleaning and dock care

With queue companion v0.17.0, the card keeps floor results and dock care separate,
including a partial sequence cancelled and sent back to the dock. Required bin
emptying and mop washing are tracked in the integration's persisted checkpoint.
**Dock** and **Sequence activity** show each required action, its observed outcome
and its confirmation time. Docked or charging state alone cannot mark care done.
An interrupted checkpoint offers **Resume dock care** only when the companion
allows it; the request is bound to the displayed run and checkpoint revision.
With companion v0.18.0, **Skip** (and **Skip dock care** in Dock) lets you waive
owed care when you do not need it now. Nothing is sent to the robot or dock, the
steps stay unconfirmed and are shown as skipped, and a new plan can start.
Completed rooms stay completed and stopped rooms stay stopped. Unfinished care
does not become a successful full-house clean. Passive mop drying remains visible
after verified care and does not hold the next clean for its full drying duration.
The card sends no cleanup timers or low-level Roborock commands.

If a room-start response fails, the card explains that the queue is observing the
robot without sending another start. A confirmed late start can continue normally.
An unresolved outcome still stops for review after the original deadline. Saving
or preloading a plan never starts or resumes the interrupted sequence.


### Recovering from a stopped sequence

With queue v0.10.1 (execution_version 3), a historical stopped run is shown separately
from the robot's current state. When fresh robot telemetry confirms readiness, Start
runs the currently selected plan without requiring a separate clear step. The saved
plan is preloaded and remains editable. Clear stopped sequence releases execution state;
it never moves the robot or changes the saved plan, and works while the robot is offline.
With a history-capable companion, clearing does not delete recorded activity.

Current faults, unavailable telemetry and unresolved commands still show their reason.
Controls for a later app-started cleaning job do not resume the old sequence. Known
Roborock mop/wash states omitted by HA's activity mapping use a fresh, connected
backend observation for display; unavailable and error states remain authoritative.


### Sequence activity and interrupted cleaning

**Sequence activity** is a compact record separate from the editable **Next plan**.
Its summary shows confirmed rooms and the run state; expand it for the ordered rooms,
mode pills and times. Paused or interrupted runs open automatically. A room is complete
only when every assigned pass is confirmed, including both parts of vacuum-then-mop
and every repeat. A successful vacuum remains visible if mopping is interrupted.
A confirmed mopping pass proves the floor was covered, not that water reached it: when
the robot reported its own water tank empty during the pass, the pass shows **Water ran
out** with the time, and the room tile reads **Cleaned · water ran out**. While the robot
mops with an empty tank, a warning appears under the status. This needs companion 0.20.0
or newer.
Final dock care is tracked separately from successful floor cleaning.

Refilling water, clearing the queue, controlling an app-started clean, editing the next
plan or reopening the dashboard cannot erase the server record. The selector retains
the latest sequence and the previous five. A new start creates a separate record;
it does not imply that unfinished passes in the earlier sequence were resumed.

Times use Home Assistant’s configured time zone. A native successful cleaning record
supplies its finish time; when only verification time is known, its accessible label
says **Completion confirmed**. An incomplete pass shows when cleaning was observed.
Missing historical timestamps say **Time unavailable**; the card never estimates them.
Room names in stored runs stay frozen even if the current map changes.

The companion exposes compact `run_history_version: 1` / `history_revision` attributes.
The card retrieves full records through the read-only `robot_cleaner_queue.get_history`
response service for its configured vacuum, caches them by revision, and ignores stale
responses after a robot or revision change. Full pass histories are kept out of sensor
attributes so they do not exceed Home Assistant Recorder’s state-size limit. A failed
refresh retains the last read record and offers Retry. Older companions show only their
retained stage/count evidence, without fabricated timestamps or browser-only storage.

### Robot overview

The overview reads from top to bottom: the robot’s name and battery, a status tile with overall progress and contextual actions that is lit while the robot cleans, the always-visible Find/Dock/Map/settings tiles, and expandable **Sequence activity** as a row of its own. The **Room defaults** row (and **Wall switch** with an older companion) stands above the rooms when idle; both are hidden during cleaning. All tiles and rows share the same left and right edges. During dock care, the next room remains visible without repeating the status or showing inactive floor-cleaning counters. All actions, command safeguards and saved-plan behavior are unchanged.

### Edit an in-progress sequence

With a queue companion exposing `queue_edit_version: 1`, choose **Edit remaining** to
remove, add or drag rooms that have not started. The current room, all its remaining
passes/repeats and completed rooms stay fixed. Remaining rooms keep their frozen
settings; newly added rooms begin with the shared room settings, which can also be
adjusted within this draft.

Toggling, dragging and editing settings only changes the draft. **Apply changes**
updates the shared queue through `robot_cleaner_queue.update_queue`; it does not
send a robot command or change the saved wall-switch plan or shared room defaults.
Removing every pending room leaves the current room and normal dock care to finish.
**Cancel** discards the draft.

The server supplies the protected/pending room boundary and a run/revision guard.
If the robot advances to another room or another user changes the queue, the draft
locks and offers **Reload remaining**. It never silently overwrites newer progress.
The card waits for the shared queue revision before reporting an applied change.
Restart recovery and final dock care may temporarily make editing unavailable.


### Automatically shared plan (companion v0.15.0+)

Your idle room selection **is** the saved wall-switch plan. Toggling, reordering or changing selected-room settings saves automatically after a short pause; there is no Save plan button. The full tile order includes disabled rooms. It is stored in Home Assistant, shared by authorized users, restored on reload/restart and retained through updates. Saving status and failures are visible. Conflicting saves never overwrite another user's changes silently: reload the shared plan or review the failure. Empty selection disables wall-switch launch rather than cleaning the whole house. Live **Edit remaining / Apply changes** still changes only the current run.

Sorting uses Home Assistant's native `ha-sortable`, loaded through its built-in entities editor, with native autoscrolling and drop rollback before Lit updates the room order. Drag from the handle in either direction; keyboard arrows/Home/End also work. No custom pointer-driven sort implementation is shipped. If the HA component cannot load, keyboard sorting remains available; a standalone preview cannot reproduce HA sorting without loading that native component.

## Shared design

The build bundles [`@bitosome/ha-card-ui`](https://github.com/bitosome/ha-card-ui), the versioned Space Hub design and behavior library. Its tokens, under-tile activation glows, MDI controls and shared native dialog controller are included in this card's JavaScript. Home Assistant does not need a separate library resource or another card installed. The release URL and integrity are pinned by `package-lock.json`; see [provenance](src/shared/PROVENANCE.md).

Dock, Map, Settings, Care, Details, Room defaults, per-room settings and recovery confirmations use the shared modal shell. In a modal, the settings stand together on a tile, each with its icon in a disc, its name and its control; a note about when changes apply stands under them, and a footer appears only when it has buttons. Room planning stays inline with a line of selected settings, native drag handles and selection toggles; sequence activity stays collapsed on the main card. Every settings editor opens from the same cog icon. Started rooms remain inspectable but read-only, and changes to remaining rooms stay in a draft until Apply changes is pressed. Shared autosave, native HA sorting, bound recovery and explicit Apply/Cancel for an active queue retain their domain behavior. Closing a modal does not cancel or duplicate a dispatched command.
