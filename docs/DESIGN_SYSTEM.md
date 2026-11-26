# Design System — VK's Workspace

**Status:** Phase 0 — Draft  
**Last updated:** 2026-11-26

## 1. Visual Direction

Modern Linux desktop aesthetic inspired by KDE Plasma, Hyprland/Wayland, and minimal Arch workstations. Original visual identity — not a pixel-for-pixel copy of any existing desktop environment. Subtle glassmorphism, carefully designed technical dashboards, neutral readable windows, selective green accent.

## 2. Colour Palette (Obsidian / Graphite / Signal Green)

All colours defined as CSS variables in `src/styles/globals.css`. No scattered hex values in components.

| Token | Hex | Purpose |
|---|---|---|
| `--color-background` | #101312 | Main desktop background |
| `--color-background-elevated` | #171C19 | Secondary surface |
| `--color-surface` | #202725 | Application windows |
| `--color-surface-raised` | #29322E | Cards and active elements |
| `--color-border` | #35413B | Subtle outlines |
| `--color-accent` | #A6F28B | Primary interaction accent |
| `--color-accent-hover` | #C1FFA6 | Hover states |
| `--color-primary-text` | #E7EAE5 | Main typography |
| `--color-secondary-text` | #A8B3AB | Descriptions |
| `--color-muted-text` | #78847C | Metadata |
| `--color-success` | #83D69A | Verified positive status |
| `--color-warning` | #F0C779 | Warnings |
| `--color-error` | #E88787 | Errors |

## 3. Colour Usage Rules

- Green accent used selectively — never large bright-green backgrounds.
- Application windows neutral and readable.
- Transparency used sparingly; not every panel blurred.
- Sufficient text contrast (WCAG AA).
- Colour communicates interaction/status, not decoration.
- No excessive gradients or neon effects.

## 4. Typography

| Role | Font | Fallback |
|---|---|---|
| Primary interface | Inter or Manrope | system-ui, sans-serif |
| Terminal / technical mono | JetBrains Mono | Consolas, monospace |
| Display headings (if required) | Manrope / Inter | system-ui, sans-serif |

Typography remains readable at all screen sizes. Fonts loaded with `font-display: swap` to avoid layout shift.

## 5. Layout Principles

- Controlled full-viewport desktop layout.
- Important information visible; avoid overlapping windows by default.
- Respect screen safe areas; consistent spacing; predictable window dimensions.
- Comfortable text widths; long content scrolls inside its window, not the desktop.
- Result feels like a polished workspace, not unrelated floating cards.

## 6. Themes (minimum four)

| Theme | Description |
|---|---|
| Obsidian | Default dark theme (primary palette above). |
| Mist | Light theme. |
| Neon | Restrained cyberpunk theme. |
| Classic | KDE-inspired classic desktop. |

Each theme defines: background, surface, text, accent, border, shadow, wallpaper configuration. Theme switching updates the interface without a page refresh and persists to localStorage. No theme breaks text contrast or layout.
