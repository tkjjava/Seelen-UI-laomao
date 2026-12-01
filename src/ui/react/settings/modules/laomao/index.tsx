import { FancyToolbarSide, HideMode, SeelenWegMode, SeelenWegSide } from "@seelen-ui/lib/types";
import type { ResourceId, WidgetId } from "@seelen-ui/lib/types";
import { Button, Modal, message } from "antd";
import { useTranslation } from "react-i18next";

import { patchToolbarConfig } from "../resources/Widget/fancyToolbar/application.ts";
import { patchWegConfig } from "../resources/Widget/seelenweg/application.ts";
import { patchWmConfig } from "../resources/Widget/WindowManager/application.ts";
import { getWidgetConfig, patchWidgetConfig } from "../resources/Widget/application.ts";
import { DEFAULT_SETTINGS, saveSettings, settings } from "../../state/mod.ts";
import { cx } from "libs/ui/react/utils/styling";

import cs from "./index.module.css";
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
 *
 * Logic unchanged from the previous version; only the page layout changed.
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

/** on = green dot, off = gray dot, attention = yellow dot (state differs from what the suite expects). */
type StatusTone = "on" | "off" | "attention";

interface StatusRowProps {
  label: string;
  tone: StatusTone;
  stateText: string;
}

function StatusRow({ label, tone, stateText }: StatusRowProps) {
  return (
    <li className={cs.statusRow} data-tone={tone}>
      <span className={cs.statusDot} aria-hidden="true" />
      <span className={cs.statusLabel}>{label}</span>
      <span className={cs.statusState}>{stateText}</span>
    </li>
  );
}

function isWidgetOn(id: WidgetId): boolean {
  return getWidgetConfig(id)?.enabled ?? false;
}

export function Laomao() {
  const { t } = useTranslation();

  const isApplied = settings.value.activeThemes.includes(LAOMAO_THEME_ID as ResourceId);
  const toolbarOn = settings.value.byWidget["@seelen/fancy-toolbar"]?.enabled ?? false;
  const dockOn = settings.value.byWidget["@seelen/weg"]?.enabled ?? false;
  const wmEnabled = settings.value.byWidget["@seelen/window-manager"]?.enabled;

  const onText = t("laomao.state_on");
  const offText = t("laomao.state_off");

  const suiteWidgets: { id: WidgetId; label: string }[] = [
    { id: LAOMAO_COUNTDOWN_ID, label: t("laomao.widgets_countdown") },
    { id: LAOMAO_TODO_ID, label: t("laomao.widgets_todo") },
    { id: LAOMAO_CLOCK_ID, label: t("laomao.widgets_clock") },
    { id: LAOMAO_AUDIO_BAR_ID, label: t("laomao.widgets_audio") },
  ];
  const optionalWidgets: { id: WidgetId; label: string }[] = [
    { id: LAOMAO_POMODORO_ID, label: t("laomao.widgets_pomodoro") },
    { id: LAOMAO_CALENDAR_ID, label: t("laomao.widgets_calendar") },
    { id: LAOMAO_NOTES_ID, label: t("laomao.widgets_notes") },
    { id: LAOMAO_LAUNCHER_ID, label: t("laomao.widgets_launcher") },
  ];

  const onApply = (minimal: boolean) => {
    Modal.confirm({
      centered: true,
      content: minimal ? t("laomao.minimal_confirm") : t("laomao.apply_confirm"),
      okText: minimal ? t("laomao.minimal_mode") : t("laomao.apply"),
      onOk: async () => {
        try {
          await applyLaomaoSuite(minimal);
          message.success(minimal ? t("laomao.minimal_applied") : t("laomao.applied"));
        } catch (error) {
          message.error(String(error));
        }
      },
      title: minimal ? t("laomao.minimal_mode") : t("laomao.apply"),
    });
  };

  const onRestore = () => {
    Modal.confirm({
      centered: true,
      content: t("laomao.restore_confirm"),
      okButtonProps: { danger: true },
      okText: t("laomao.restore"),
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
    <div className={cs.page}>
      {/* 1. Hero: what this is + the one primary action */}
      <section className={cx(cs.card, cs.hero)} data-applied={isApplied}>
        <div className={cs.heroHead}>
          <h2 className={cs.title}>{t("laomao.title")}</h2>
          <span className={cs.pill} data-tone={isApplied ? "on" : "off"}>
            {isApplied ? t("laomao.status_applied") : t("laomao.status_not_applied")}
          </span>
        </div>
        <p className={cs.lead}>{t("laomao.description")}</p>
        <div className={cs.actions}>
          <Button type="primary" size="large" onClick={() => onApply(false)}>
            {isApplied ? t("laomao.reapply") : t("laomao.apply")}
          </Button>
          <Button size="large" onClick={() => onApply(true)}>
            {t("laomao.minimal_mode")}
          </Button>
        </div>
        <p className={cs.hint}>{t("laomao.minimal_mode_description")}</p>
      </section>

      {/* 2. What one click changes (and what it never touches) */}
      <section className={cs.card}>
        <h3 className={cs.cardTitle}>{t("laomao.what_changes_title")}</h3>
        <ul className={cs.changeList}>
          <li>{t("laomao.change_toolbar")}</li>
          <li>{t("laomao.change_dock")}</li>
          <li>{t("laomao.change_widgets")}</li>
          <li>{t("laomao.change_theme")}</li>
        </ul>
        <p className={cs.keep}>{t("laomao.keeps_note")}</p>
      </section>

      {/* 3. Live status: one row per thing the suite controls */}
      <section className={cs.card}>
        <h3 className={cs.cardTitle}>{t("laomao.status_title")}</h3>
        <ul className={cs.statusList}>
          <StatusRow label={t("laomao.item_theme")} tone={isApplied ? "on" : "off"} stateText={isApplied ? onText : offText} />
          <StatusRow label={t("laomao.item_toolbar")} tone={toolbarOn ? "on" : "off"} stateText={toolbarOn ? onText : offText} />
          <StatusRow label={t("laomao.item_dock")} tone={dockOn ? "on" : "off"} stateText={dockOn ? onText : offText} />
          {wmEnabled !== undefined && (
            <StatusRow
              label={t("laomao.item_tiling")}
              tone={wmEnabled && isApplied ? "attention" : wmEnabled ? "on" : "off"}
              stateText={wmEnabled && isApplied ? t("laomao.tiling_attention") : wmEnabled ? onText : offText}
            />
          )}
        </ul>

        <h4 className={cs.subTitle}>{t("laomao.suite_widgets_title")}</h4>
        <ul className={cs.statusList}>
          {suiteWidgets.map(({ id, label }) => {
            const on = isWidgetOn(id);
            return <StatusRow key={id} label={label} tone={on ? "on" : "off"} stateText={on ? onText : offText} />;
          })}
        </ul>

        <h4 className={cs.subTitle}>{t("laomao.optional_widgets_title")}</h4>
        <ul className={cs.statusList}>
          {optionalWidgets.map(({ id, label }) => {
            const on = isWidgetOn(id);
            return <StatusRow key={id} label={label} tone={on ? "on" : "off"} stateText={on ? onText : offText} />;
          })}
        </ul>
        <p className={cs.hint}>{t("laomao.optional_widgets_hint")}</p>
      </section>

      {/* 4. Optional manual polish, collapsed so it never competes with the button */}
      <details className={cx(cs.card, cs.fold)}>
        <summary className={cs.foldSummary}>{t("laomao.manual_steps")}</summary>
        <ol className={cs.stepList}>
          {LAOMAO_MINIMAL_STEPS.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </details>

      <details className={cx(cs.card, cs.fold)}>
        <summary className={cs.foldSummary}>{t("laomao.external_only_title")}</summary>
        <p className={cs.hint}>{t("laomao.external_only_note")}</p>
        <ul className={cs.externalList}>
          {LAOMAO_EXTERNAL_ONLY.map((item) => (
            <li key={item.name}>
              <span className={cs.externalName}>{item.name}</span>
              <span className={cs.externalNote}>{item.note}</span>
            </li>
          ))}
        </ul>
      </details>

      {/* 5. Restore: always visible, last, with the manual undo steps next to it */}
      <section className={cx(cs.card, cs.restore)}>
        <div className={cs.restoreHead}>
          <div>
            <h3 className={cs.cardTitle}>{t("laomao.restore")}</h3>
            <p className={cs.hint}>{t("laomao.restore_description")}</p>
          </div>
          <Button danger onClick={onRestore}>
            {t("laomao.restore")}
          </Button>
        </div>
        <details className={cs.innerFold}>
          <summary className={cs.foldSummary}>{t("laomao.restore_manual_title")}</summary>
          <ol className={cs.stepList}>
            {LAOMAO_RESTORE_STEPS.map((step) => <li key={step}>{step}</li>)}
          </ol>
        </details>
      </section>
    </div>
  );
}
