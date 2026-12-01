/**
 * Laomao One-Click Suite preset values.
 *
 * Source of truth: `presets/laomao.json` in the project root
 * (~/workspace/laomao-beauty-tool/presets/laomao.json).
 * The values below are the subset Seelen UI itself can control, embedded
 * here because the JSON file lives outside this repository and cannot be
 * bundled at build time. Keep in sync with the JSON file when it changes.
 *
 * Items Seelen UI cannot control (hide desktop icons, wallpaper, dynamic
 * wallpaper engine, mouse pointers, music-app skins) are NOT applied by
 * code; they are shown to the user as manual steps / external-only notes.
 */

import type { WidgetId } from "@seelen-ui/lib/types";

export const LAOMAO_THEME_ID = "@laomao/theme";

/** Desktop widget ids (built-in Laomao widgets, enabled explicitly by the entry page). */
export const LAOMAO_AUDIO_BAR_ID = "@laomao/audio-bar" as WidgetId;
export const LAOMAO_CLOCK_ID = "@laomao/clock" as WidgetId;
/** v2 widgets (Lume-inspired). Countdown and to-do join the default suite; the rest are opt-in. */
export const LAOMAO_COUNTDOWN_ID = "@laomao/countdown" as WidgetId;
export const LAOMAO_TODO_ID = "@laomao/todo" as WidgetId;
export const LAOMAO_POMODORO_ID = "@laomao/pomodoro" as WidgetId;
export const LAOMAO_CALENDAR_ID = "@laomao/calendar" as WidgetId;
export const LAOMAO_NOTES_ID = "@laomao/notes" as WidgetId;
export const LAOMAO_LAUNCHER_ID = "@laomao/launcher" as WidgetId;

/** Manual steps shown to the user (Windows-side, from presets/laomao.json). */
export const LAOMAO_MINIMAL_STEPS: string[] = [
  "Change the static wallpaper: right-click an image file and set it as desktop background",
  "Personalization > Colors: use dark mode with a dark wallpaper",
  "Unpin taskbar icons and turn off taskbar widgets you do not need",
  "Move office files into a new folder; pin frequently used apps to the taskbar",
  "Right-click the desktop > View, uncheck Show desktop icons",
];

export const LAOMAO_RESTORE_STEPS: string[] = [
  "Turn off / uninstall the enabled beautification components (transparent taskbar, dock, widgets)",
  "Turn off auto-hide for the taskbar",
  "Show desktop icons again and drag items back from the desktop icons folder",
  "Restore the default wallpaper settings",
  "Delete extra shortcuts; if icons still do not show, right-click the desktop > View > Show desktop icons",
];

/** Items that can only be installed or set in their own apps (never built in). */
export const LAOMAO_EXTERNAL_ONLY: { name: string; note: string }[] = [
  { name: "Nexus Dock", note: "Closed source, free version for personal use only. Not built in." },
  {
    name: "QQ Music / NetEase Cloud Music / Kugou skins",
    note: "Change the skin inside each music app.",
  },
  { name: "Edge browser themes", note: "Install a theme from the Edge add-ons store." },
  { name: "Steam page background", note: "Set it inside the Steam client." },
  {
    name: "LiveWallpaper (dynamic wallpaper)",
    note: "Install separately (GiantappMan/livewallpaper, GPL-2.0). Use only wallpapers you own or are licensed to use.",
  },
  {
    name: "Wallpaper Engine",
    note: "Closed source, paid on Steam. Install separately, never built in.",
  },
];
