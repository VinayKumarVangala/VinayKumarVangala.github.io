# Interaction Specification — VK's Workspace

**Status:** Phase 0 — Draft  
**Last updated:** 2026-11-26

## 1. Global Behaviour

- Desktop displays immediately on first visit; no forced boot animation. Optional very short, skippable startup transition on first visit.
- Initial viewport immediately communicates: owner's name, professional identity, short introduction, available application shortcuts, navigation dock.
- Every application has an obvious close action; consistent window headers.
- No unexpected scroll-position resets; visitor context preserved when switching applications.
- External navigation obvious (opens in new tab with clear external-link indicator).
- No modal stacking; clear confirmation before destructive actions.
- Small optional first-visit hint explaining the dock and launcher; dismissible permanently; no forced tutorial.

## 2. Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| Super | Open application launcher |
| Alt + Tab | Cycle between open applications |
| Escape | Close topmost modal or popover |
| Ctrl + Shift + P | Open command launcher (only if no browser/assistive conflict) |

Browser shortcuts are not hijacked unnecessarily.

## 3. Launcher

- Accessible via top-left launcher button, Super key, or documented shortcut.
- Centered floating panel with search input, application list, recent applications, keyboard navigation.
- Search matches application names, aliases, and descriptions (e.g., `projects` → Projects, `github` → Open Source, `terminal` → Terminal, `resume` → Resume viewer, `contact` → Contact).
- Enter opens highlighted application; Escape closes; arrow keys change highlight; clicking opens.
- Empty search shows a helpful empty state (not a fake OS search).

## 4. Dock

- Custom consistent icons (Lucide), tooltips on hover, subtle icon enlargement on hover.
- Active application indicator; minimized application indicator.
- Click to open or focus an application; clicking an already-open app focuses its existing instance (no duplicate windows unless multi-instance supported).
- Dock remains accessible above other windows; supports keyboard focus and activation.
- 10 applications: Home, About, Experience, Projects, Engineering Lab, Open Source, Knowledge Base, Resume, Contact, Settings.

## 5. Window Manager

- Each window: open, close, minimize, maximize, restore, focus, drag, resize, internal scrolling, responsive positioning.
- Window header: icon + title (left); minimize / maximize-restore / close (right).
- Clicking anywhere inside a window brings it to foreground (higher z-index).
- Dragging the header moves the window; dragging content does not move it.
- Resizing respects minimum dimensions.
- Minimized windows remain available from the dock; clicking a minimized dock icon restores.
- Maximized windows occupy the workspace without covering the top panel or dock.
- Closing removes the window from the active stack; opening an already-open singleton focuses the existing instance.
- Reasonable default positions and sizes; windows never become permanently inaccessible outside the viewport.
- Drag/resize work with mouse, touch, and keyboard alternatives.

## 6. States Provided

Loading, empty, error, and success states for all data-dependent UI (GitHub sync, resume download, clipboard copy, etc.). No fake loading animations.

## 7. Accessibility Interactions

- Semantic HTML; keyboard navigation; visible focus indicators.
- Accessible icon labels; appropriate ARIA roles; focus management for windows/dialogs.
- Reduced-motion support respected.
- Keyboard-accessible project filters; accessible alternatives to drag-and-drop.
- Desktop experience usable without a mouse.
