/* Core types shared across the workspace. Content types live in src/content/schema.ts. */

export type ThemeId = 'obsidian' | 'mist' | 'neon' | 'classic';

export interface WindowState {
  windowId: string;
  appId: string;
  title: string;
  position: { x: number; y: number };
  dimensions: { width: number; height: number };
  zIndex: number;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  previousPosition?: { x: number; y: number };
  previousDimensions?: { width: number; height: number };
}
