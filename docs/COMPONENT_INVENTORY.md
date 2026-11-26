# Component Inventory — VK's Workspace

**Status:** Phase 0 — Draft  
**Last updated:** 2026-11-26

## 1. Desktop Shell (`src/components/desktop/`)

| Component | Purpose | Props (summary) | State |
|---|---|---|---|
| `DesktopShell` | Top-level desktop container; mounts wallpaper, panels, dock, window manager | `isMobile` | Planned |
| `Wallpaper` | Renders local optimized background image | `src`, `theme` | Planned |
| `IdentityWidget` | Owner name, headline, intro, tech interests, configured availability | `profile` | Planned |
| `TopPanel` | Top system panel: logo, launcher, app title, clock, theme, GitHub, settings | `currentAppTitle` | Planned |
| `Clock` | Local date/time (visitor's timezone) | none | Planned |
| `CalendarPopover` | Small calendar opened from date | `open`, `onClose` | Planned |
| `DesktopShortcuts` | Desktop application shortcut icons | `apps` | Planned |

## 2. Dock (`src/components/dock/`)

| Component | Purpose | Props (summary) | State |
|---|---|---|---|
| `Dock` | Floating bottom-centered application launcher | `items`, `activeAppId`, `minimizedAppIds`, `onItemClick` | Planned |
| `DockItem` | Single dock icon with tooltip + active/minimized indicator | `app`, `isActive`, `isMinimized` | Planned |
| `DockTooltip` | Hover tooltip for dock icons | `text` | Planned |

## 3. Launcher (`src/components/launcher/`)

| Component | Purpose | Props (summary) | State |
|---|---|---|---|
| `Launcher` | Centered floating searchable app launcher | `open`, `onClose`, `onAppSelect` | Planned |
| `LauncherSearch` | Search input | `value`, `onChange` | Planned |
| `LauncherResults` | App list + recent apps + empty state | `results`, `highlighted`, `onSelect` | Planned |
| `LauncherResultItem` | Single search result | `app`, `isHighlighted` | Planned |

## 4. Window Manager (`src/components/windows/`)

| Component | Purpose | Props (summary) | State |
|---|---|---|---|
| `WindowManager` | Centralized window state + z-index orchestration | `windows`, `onAction` | Planned |
| `Window` | Individual application window shell | `appId`, `title`, `children`, `isOpen`, `isMinimized`, `isMaximized` | Planned |
| `WindowHeader` | Icon + title (left); minimize/maximize/restore/close (right) | `appId`, `title`, `controls` | Planned |
| `WindowControls` | Minimize / Maximize-Restore / Close buttons | `windowId` | Planned |

## 5. Shared UI (`src/components/shared/`)

| Component | Purpose | State |
|---|---|---|
| `Button` | Primary/secondary/ghost buttons with accessible labels | Planned |
| `Card` | Neutral surface card for project/info content | Planned |
| `Badge` | Status/category badge (success/warning/error/muted) | Planned |
| `Spinner` | Loading indicator (real loading only, no fake animations) | Planned |
| `EmptyState` | Helpful empty state for search/filters | Planned |
| `Tooltip` | Accessible hover/focus tooltip | Planned |

## 6. Application Components (`src/applications/*/`)

One directory per application (home, about, experience, projects, engineering-lab, open-source, knowledge-base, terminal, resume, contact, settings). Each is independently implemented and registered with the desktop application manager. Heavy applications are lazy-loaded.

## 7. Icon System

Lucide React is the primary icon set. One consistent style throughout; no mixing of unrelated icon styles. Every icon has an accessible label (`aria-label` or `aria-labelledby`).

## 8. Mobile

Desktop dock replaced by compact fixed bottom navigation or application launcher below 768px. Full-screen application views; no mandatory window dragging; no horizontal overflow.
