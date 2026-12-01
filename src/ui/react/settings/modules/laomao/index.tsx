import { FancyToolbarSide, HideMode, SeelenWegMode, SeelenWegSide } from "@seelen-ui/lib/types";
import type { ResourceId } from "@seelen-ui/lib/types";
import { Button, Modal, message } from "antd";
import { useTranslation } from "react-i18next";

import { SettingsGroup, SettingsOption, SettingsSubGroup } from "../../components/SettingsBox/index.tsx";
import { patchToolbarConfig } from "../resources/Widget/fancyToolbar/application.ts";
import { patchWegConfig } from "../resources/Widget/seelenweg/application.ts";
import { patchWmConfig } from "../resources/Widget/WindowManager/application.ts";
import { getWidgetConfig, patchWidgetConfig } from "../resources/Widget/application.ts";
import { DEFAULT_SETTINGS, saveSettings, settings } from "../../state/mod.ts";

import {
  LAOMAO_AUDIO_BAR_ID,
  LAOMAO_CALENDAR_ID,
  LAOMAO_CLOCK_ID,
  LAOMAO_COUNTDOWN_ID,
  LAOMAO_EXTERNAL_ONLY,
  LAOMAO_LAUNCHER_ID,
  LAOMAO_MINIMAL_STEPS,
  LAOMAO_NOTES_ID,
  LAOMAO_POMODORO_ID,
  LAOMAO_RESTORE_STEPS,
  LAOMAO_THEME_ID,
  LAOMAO_TODO_ID,
} from "./preset.ts";

function setLaomaoThemeActive(active: boolean) {
  const current = settings.value.activeThemes;
  const next = active
    ? current.includes(LAOMAO_THEME_ID as ResourceId) ? current : [...current, LAOMAO_THEME_ID as ResourceId]
    : current.filter((id) => id !== (LAOMAO_THEME_ID as ResourceId));
  settings.value = { ...settings.value, activeThemes: next };
}

/**
 * Applies the Laomao suite using only settings Seelen UI itself controls:
 * transparent toolbar (top, never hidden), bottom dock in Min-Content mode,
 * tiling window manager explicitly off, and the bundled Laomao theme.
 * Desktop icons, wallpaper, dynamic wallpaper and mouse pointers are
 * Windows-side or external-only and are shown as manual steps instead.
 */
async function applyLaomaoSuite(minimal: boolean) {
  patchToolbarConfig({
    enabled: true,
    hideMode: HideMode.Never,
    position: FancyToolbarSide.Top,
  });
  patchWegConfig({
    enabled: !minimal,
    hideMode: HideMode.Never,
    mode: SeelenWegMode.MinContent,
    position: SeelenWegSide.Bottom,
  });
  // Tiling window manager is off by default upstream; set it explicitly
  // so the suite state is deterministic.
  patchWmConfig({ enabled: false });
  // Desktop widgets: real built-in widgets, enabled via the generic
  // widget settings (non-@seelen ids are disabled by default upstream).
  patchWidgetConfig(LAOMAO_AUDIO_BAR_ID, { enabled: !minimal });
  patchWidgetConfig(LAOMAO_CLOCK_ID, { enabled: !minimal });
  // v2 widgets: countdown and to-do join the default suite; the rest are
  // opt-in from the widget list and stay off on first apply.
  patchWidgetConfig(LAOMAO_COUNTDOWN_ID, { enabled: !minimal });
  patchWidgetConfig(LAOMAO_TODO_ID, { enabled: !minimal });
  patchWidgetConfig(LAOMAO_POMODORO_ID, { enabled: false });
  patchWidgetConfig(LAOMAO_CALENDAR_ID, { enabled: false });
  patchWidgetConfig(LAOMAO_NOTES_ID, { enabled: false });
  patchWidgetConfig(LAOMAO_LAUNCHER_ID, { enabled: false });
  setLaomaoThemeActive(!minimal);
  await saveSettings();
}

/** Restores the Seelen UI defaults for every setting the suite touches. */
async function restoreLaomaoSuite() {
  const toolbarDefaults = DEFAULT_SETTINGS.byWidget["@seelen/fancy-toolbar"];
  const wegDefaults = DEFAULT_SETTINGS.byWidget["@seelen/weg"];
  const wmDefaults = DEFAULT_SETTINGS.byWidget["@seelen/window-manager"];
  patchToolbarConfig({
    enabled: toolbarDefaults.enabled,
    hideMode: toolbarDefaults.hideMode,
    position: toolbarDefaults.position,
  });
  patchWegConfig({
    enabled: wegDefaults.enabled,
    hideMode: wegDefaults.hideMode,
    mode: wegDefaults.mode,
    position: wegDefaults.position,
  });
  patchWmConfig({ enabled: wmDefaults.enabled });
  patchWidgetConfig(LAOMAO_AUDIO_BAR_ID, { enabled: false });
  patchWidgetConfig(LAOMAO_CLOCK_ID, { enabled: false });
  patchWidgetConfig(LAOMAO_COUNTDOWN_ID, { enabled: false });
  patchWidgetConfig(LAOMAO_TODO_ID, { enabled: false });
  patchWidgetConfig(LAOMAO_POMODORO_ID, { enabled: false });
  patchWidgetConfig(LAOMAO_CALENDAR_ID, { enabled: false });
  patchWidgetConfig(LAOMAO_NOTES_ID, { enabled: false });
  patchWidgetConfig(LAOMAO_LAUNCHER_ID, { enabled: false });
  setLaomaoThemeActive(false);
  await saveSettings();
}

export function Laomao() {
  const { t } = useTranslation();

  const isApplied = settings.value.activeThemes.includes(LAOMAO_THEME_ID as ResourceId);
  const wmEnabled = settings.value.byWidget["@seelen/window-manager"]?.enabled;

  const onApply = (minimal: boolean) => {
    Modal.confirm({
      centered: true,
      content: t("laomao.apply_confirm"),
      onOk: async () => {
        try {
          await applyLaomaoSuite(minimal);
          message.success(t("laomao.applied"));
        } catch (error) {
          message.error(String(error));
        }
      },
      title: t("laomao.apply"),
    });
  };

  const onRestore = () => {
    Modal.confirm({
      centered: true,
      content: t("laomao.restore_confirm"),
      onOk: async () => {
        try {
          await restoreLaomaoSuite();
          message.success(t("laomao.restored"));
        } catch (error) {
          message.error(String(error));
        }
      },
      title: t("laomao.restore"),
    });
  };

  return (
    <>
      <SettingsGroup>
        <SettingsOption
          label={<b>{t("laomao.title")}</b>}
          description={t("laomao.description")}
        />
        <SettingsOption
          label={t("laomao.apply")}
          action={
            <Button type="primary" onClick={() => onApply(false)}>
              {t("laomao.apply")}
            </Button>
          }
        />
        <SettingsOption
          label={t("laomao.minimal_mode")}
          description={t("laomao.minimal_mode_description")}
          action={<Button onClick={() => onApply(true)}>{t("laomao.minimal_mode")}</Button>}
        />
        <SettingsOption
          label={t("laomao.restore")}
          action={<Button danger onClick={onRestore}>{t("laomao.restore")}</Button>}
        />
        <SettingsOption
          label={isApplied ? "Laomao theme: on" : "Laomao theme: off"}
          description={t("laomao.tiling_note")}
        />
        {wmEnabled !== undefined && (
          <SettingsOption
            label={`Tiling window manager: ${wmEnabled ? "on" : "off"}`}
          />
        )}
        <SettingsOption
          label={t("laomao.widgets_audio")}
          description={
            (getWidgetConfig(LAOMAO_AUDIO_BAR_ID)?.enabled ?? false)
              ? t("laomao.widgets_on")
              : t("laomao.widgets_off")
          }
        />
        <SettingsOption
          label={t("laomao.widgets_clock")}
          description={
            (getWidgetConfig(LAOMAO_CLOCK_ID)?.enabled ?? false)
              ? t("laomao.widgets_on")
              : t("laomao.widgets_off")
          }
        />
        <SettingsOption
          label={t("laomao.widgets_countdown")}
          description={
            (getWidgetConfig(LAOMAO_COUNTDOWN_ID)?.enabled ?? false)
              ? t("laomao.widgets_on")
              : t("laomao.widgets_off")
          }
        />
        <SettingsOption
          label={t("laomao.widgets_todo")}
          description={
            (getWidgetConfig(LAOMAO_TODO_ID)?.enabled ?? false)
              ? t("laomao.widgets_on")
              : t("laomao.widgets_off")
          }
        />
        <SettingsOption
          label={t("laomao.widgets_pomodoro")}
          description={
            (getWidgetConfig(LAOMAO_POMODORO_ID)?.enabled ?? false)
              ? t("laomao.widgets_on")
              : t("laomao.widgets_off")
          }
        />
        <SettingsOption
          label={t("laomao.widgets_calendar")}
          description={
            (getWidgetConfig(LAOMAO_CALENDAR_ID)?.enabled ?? false)
              ? t("laomao.widgets_on")
              : t("laomao.widgets_off")
          }
        />
        <SettingsOption
          label={t("laomao.widgets_notes")}
          description={
            (getWidgetConfig(LAOMAO_NOTES_ID)?.enabled ?? false)
              ? t("laomao.widgets_on")
              : t("laomao.widgets_off")
          }
        />
        <SettingsOption
          label={t("laomao.widgets_launcher")}
          description={
            (getWidgetConfig(LAOMAO_LAUNCHER_ID)?.enabled ?? false)
              ? t("laomao.widgets_on")
              : t("laomao.widgets_off")
          }
        />
      </SettingsGroup>

      <SettingsGroup>
        <SettingsSubGroup label={t("laomao.manual_steps")}>
          {LAOMAO_MINIMAL_STEPS.map((step) => (
            <SettingsOption key={step} label={step} />
          ))}
          {LAOMAO_RESTORE_STEPS.map((step) => (
            <SettingsOption key={step} label={step} />
          ))}
        </SettingsSubGroup>
      </SettingsGroup>

      <SettingsGroup>
        <SettingsSubGroup label={t("laomao.external_only_note")}>
          {LAOMAO_EXTERNAL_ONLY.map((item) => (
            <SettingsOption key={item.name} label={item.name} description={item.note} />
          ))}
        </SettingsSubGroup>
      </SettingsGroup>
    </>
  );
}
