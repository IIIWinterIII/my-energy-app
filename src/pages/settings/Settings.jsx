import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRotateLeft,
  faCheck,
  faChevronLeft,
  faCircleCheck,
  faDatabase,
  faDownload,
  faHandPointer,
  faMobileScreenButton,
  faPalette,
  faTrashCan,
  faUser,
  faUserGroup,
  faTriangleExclamation,
  faUpload,
} from "@fortawesome/free-solid-svg-icons";

import { useCollection } from "../../store/collectionContext";
import BottomSheet from "../../components_global/sheet/BottomSheet";
import { useToast } from "../../components_global/toast/toastContext";
import { getStorageInfo, requestPersistentStorage } from "../../store/db";
import {
  ACCENTS,
  resolveTheme,
  TEXT_COLORS,
  THEMES,
  UI_SCALES,
  haptic,
} from "../../utils/theme";
import {
  canPromptInstall,
  isIos,
  isStandalone,
  onInstallAvailabilityChange,
  promptInstall,
} from "../../utils/install";
import { CANS, formatDate, pluralize } from "../../utils/collection";
import "./Settings.scss";

function formatBytes(bytes) {
  if (bytes == null) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} КБ`;
  return `${(bytes / 1024 / 1024).toFixed(1)} МБ`;
}

function Toggle({ label, hint, checked, onChange }) {
  return (
    <label className="setting-row">
      <span>
        <span className="setting-label">{label}</span>
        {hint && <span className="setting-hint">{hint}</span>}
      </span>
      <input
        type="checkbox"
        className="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}

Toggle.propTypes = {
  label: PropTypes.string.isRequired,
  hint: PropTypes.string,
  checked: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
};

function Settings() {
  const collection = useCollection();
  const { settings, updateSettings, resetAppearance } = collection;
  const showToast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const importInput = useRef(null);
  const [pendingImport, setPendingImport] = useState(null);

  const [storage, setStorage] = useState({ persisted: null, usage: null });
  const [installable, setInstallable] = useState(canPromptInstall());

  useEffect(() => {
    getStorageInfo().then(setStorage);
  }, [collection.items]);

  useEffect(
    () => onInstallAvailabilityChange(() => setInstallable(canPromptInstall())),
    [],
  );

  const set = (patch) => {
    haptic(5);
    updateSettings(patch);
  };

  const isLight = resolveTheme(settings.theme) === "light";
  const customText = settings.textColor?.startsWith("#")
    ? settings.textColor
    : null;

  // ===== Данные =====
  const handleExport = async () => {
    const json = JSON.stringify(collection.exportData());
    const fileName = `energy-collection-${new Date().toISOString().slice(0, 10)}.json`;
    const file = new File([json], fileName, { type: "application/json" });

    // На телефоне удобнее сразу отправить файл в мессенджер/облако.
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: "Моя коллекция энергетиков",
        });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Резервная копия сохранена");
  };

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      setPendingImport({ data, info: collection.inspectBackup(data) });
    } catch (error) {
      showToast(
        error.message.startsWith("Это")
          ? error.message
          : "Не удалось прочитать файл",
      );
    }
  };

  const applyImport = (mode) => {
    const { data } = pendingImport;
    if (
      mode === "replace" &&
      !window.confirm("Твоя текущая коллекция будет заменена. Продолжить?")
    )
      return;
    const { count, importId } = collection.importData(data, mode);
    setPendingImport(null);
    if (mode === "friend") {
      showToast("Коллекция друга сохранена");
      navigate(`/friends/${importId}`);
    } else {
      showToast(`Загружено: ${count} ${pluralize(count, CANS)}`);
    }
  };

  const handlePersist = async () => {
    const granted = await requestPersistentStorage();
    setStorage(await getStorageInfo());
    showToast(
      granted
        ? "Готово: браузер не будет удалять данные"
        : "Браузер отказал. Установи приложение на главный экран — это помогает",
    );
  };

  const handleReset = (mode) => {
    const message =
      mode === "demo"
        ? "Заменить коллекцию стартовым набором? Твои записи будут удалены."
        : "Удалить ВСЮ коллекцию? Это нельзя отменить. Сначала сделай резервную копию.";
    if (!window.confirm(message)) return;
    if (mode === "demo") collection.resetToDemo();
    else collection.clearAll();
    showToast(
      mode === "demo"
        ? "Стартовая коллекция восстановлена"
        : "Коллекция очищена",
    );
  };

  return (
    <div className="page settings-page">
      <header className="settings-header">
        <button
          type="button"
          className="settings-back"
          aria-label="Назад"
          onClick={() =>
            location.key !== "default" ? navigate(-1) : navigate("/stats")
          }
        >
          <FontAwesomeIcon icon={faChevronLeft} />
        </button>
        <h1 className="page-title">Настройки</h1>
      </header>

      {/* ===== Живой предпросмотр ===== */}
      <div className="settings-preview" aria-hidden="true">
        <div className="preview-top">
          <span className="preview-dot" />
          <span>
            <b>Tornado energy</b>
            <small>Watermelon · ★★★★☆</small>
          </span>
        </div>
        <p>Так будет выглядеть текст в приложении.</p>
        <div className="preview-row">
          <span className="chip active">Активный</span>
          <span className="chip">Обычный</span>
          <span className="btn btn-primary btn-small">Кнопка</span>
        </div>
      </div>

      <section className="settings-card">
        <h2 className="settings-title">
          <FontAwesomeIcon icon={faUser} /> Профиль
        </h2>
        <label className="profile-name">
          <span className="setting-label">Твоё имя</span>
          <span className="setting-hint">
            Его увидят друзья, когда ты отправишь им свою коллекцию
          </span>
          <input
            type="text"
            maxLength={40}
            placeholder="Например, Саша"
            value={collection.profile.name}
            onChange={(event) =>
              collection.updateProfile({ name: event.target.value })
            }
          />
        </label>
      </section>

      <section className="settings-card">
        <h2 className="settings-title">
          <FontAwesomeIcon icon={faPalette} /> Оформление
        </h2>

        <p className="setting-label">Тема</p>
        <div className="theme-grid">
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              className={`theme-tile ${settings.theme === theme.id ? "active" : ""}`}
              aria-pressed={settings.theme === theme.id}
              onClick={() => set({ theme: theme.id })}
            >
              <span
                className={`theme-swatch ${theme.id === "system" ? "theme-swatch-system" : ""}`}
                style={
                  theme.swatch
                    ? {
                        background: theme.swatch[0],
                        "--swatch-card": theme.swatch[1],
                      }
                    : undefined
                }
              />
              <span className="theme-name">{theme.label}</span>
            </button>
          ))}
        </div>

        <p className="setting-label">Акцентный цвет</p>
        <div className="color-row">
          {ACCENTS.map((accent) => (
            <button
              key={accent.id}
              type="button"
              className={`color-dot ${settings.accent === accent.id ? "active" : ""}`}
              style={{ "--dot": accent.color, "--dot-ink": accent.ink }}
              aria-label={accent.label}
              aria-pressed={settings.accent === accent.id}
              onClick={() => set({ accent: accent.id })}
            >
              {settings.accent === accent.id && (
                <FontAwesomeIcon icon={faCheck} />
              )}
            </button>
          ))}
        </div>

        <p className="setting-label">Цвет текста</p>
        <div className="text-color-row">
          {TEXT_COLORS.map((tone) => {
            const color =
              (isLight ? tone.light : tone.dark) ?? "var(--text-default)";
            const active =
              settings.textColor === tone.id ||
              (!settings.textColor && tone.id === "default");
            return (
              <button
                key={tone.id}
                type="button"
                className={`text-tone ${active ? "active" : ""}`}
                aria-pressed={active}
                onClick={() => set({ textColor: tone.id })}
              >
                <span className="text-tone-sample" style={{ color }}>
                  Аа
                </span>
                <span className="text-tone-name">{tone.label}</span>
              </button>
            );
          })}
          <label className={`text-tone ${customText ? "active" : ""}`}>
            <span
              className="text-tone-sample text-tone-custom"
              style={{ color: customText ?? undefined }}
            >
              Аа
            </span>
            <span className="text-tone-name">Свой</span>
            <input
              type="color"
              className="visually-hidden"
              value={customText ?? (isLight ? "#14171a" : "#f2f4f5")}
              onChange={(event) =>
                updateSettings({ textColor: event.target.value })
              }
            />
          </label>
        </div>

        <p className="setting-label">
          <FontAwesomeIcon icon={faHandPointer} /> Размер интерфейса
        </p>
        <p className="setting-hint">
          Меняет размер кнопок, текста и отступов во всём приложении
        </p>
        <div className="segmented scale-picker">
          {UI_SCALES.map((scale) => (
            <button
              key={scale.id}
              type="button"
              className={Number(settings.uiScale) === scale.id ? "active" : ""}
              aria-pressed={Number(settings.uiScale) === scale.id}
              aria-label={scale.label}
              onClick={() => set({ uiScale: scale.id })}
            >
              <span style={{ fontSize: `${scale.id * 15}px` }}>A</span>
            </button>
          ))}
        </div>
        <p className="setting-hint scale-caption">
          {
            UI_SCALES.find((scale) => scale.id === Number(settings.uiScale))
              ?.label
          }
        </p>

        <Toggle
          label="Плотная сетка"
          hint="Больше энергетиков на экране"
          checked={Boolean(settings.gridDense)}
          onChange={(gridDense) => set({ gridDense })}
        />
        <Toggle
          label="Анимации"
          hint="Плавные переходы и эффекты"
          checked={settings.animations !== false}
          onChange={(animations) => set({ animations })}
        />
        <Toggle
          label="Вибрация"
          hint="Лёгкий отклик при нажатиях (Android)"
          checked={settings.haptics !== false}
          onChange={(haptics) => {
            updateSettings({ haptics });
            if (haptics) navigator.vibrate?.(15);
          }}
        />

        <button
          type="button"
          className="btn btn-block"
          onClick={() => {
            resetAppearance();
            showToast("Оформление сброшено");
          }}
        >
          <FontAwesomeIcon icon={faArrowRotateLeft} /> Сбросить оформление
        </button>
      </section>

      {!isStandalone() && (
        <section className="settings-card">
          <h2 className="settings-title">
            <FontAwesomeIcon icon={faMobileScreenButton} /> Установить на
            телефон
          </h2>
          {installable ? (
            <>
              <p className="setting-hint">
                Приложение будет открываться с главного экрана и работать без
                интернета.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={promptInstall}
              >
                Установить
              </button>
            </>
          ) : (
            <p className="setting-hint">
              {isIos()
                ? "В Safari нажми «Поделиться» → «На экран „Домой“». Так приложение работает без интернета, а данные хранятся надёжнее."
                : "Открой меню браузера и выбери «Установить приложение» или «Добавить на главный экран»."}
            </p>
          )}
        </section>
      )}

      <section className="settings-card">
        <h2 className="settings-title">
          <FontAwesomeIcon icon={faDatabase} /> Данные
        </h2>
        <div className={`storage-status ${storage.persisted ? "ok" : "warn"}`}>
          <FontAwesomeIcon
            icon={storage.persisted ? faCircleCheck : faTriangleExclamation}
          />
          <div>
            <p>
              {storage.persisted
                ? "Хранилище защищено от автоочистки"
                : "Браузер может очистить данные при нехватке места"}
            </p>
            <p className="storage-hint">
              Всё хранится только на этом устройстве
              {storage.usage != null &&
                ` · занято ${formatBytes(storage.usage)}`}
            </p>
          </div>
        </div>
        {storage.persisted === false && (
          <button
            type="button"
            className="btn btn-block"
            onClick={handlePersist}
          >
            Защитить данные
          </button>
        )}

        <div className="data-actions">
          <button type="button" className="btn" onClick={handleExport}>
            <FontAwesomeIcon icon={faDownload} /> Экспорт
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => importInput.current?.click()}
          >
            <FontAwesomeIcon icon={faUpload} /> Импорт
          </button>
        </div>
        <p className="setting-hint">
          Экспорт — один файл со всей коллекцией, фото и настройками. Это и
          резервная копия для нового телефона, и способ показать коллекцию
          другу: он откроет файл через «Импорт» и увидит её отдельно от своей.
        </p>
        <input
          ref={importInput}
          type="file"
          accept="application/json,.json"
          className="visually-hidden"
          tabIndex={-1}
          onChange={handleImport}
        />

        <div className="danger-zone">
          <button
            type="button"
            className="btn btn-block"
            onClick={() => handleReset("demo")}
          >
            <FontAwesomeIcon icon={faArrowRotateLeft} /> Вернуть стартовую
            коллекцию
          </button>
          <button
            type="button"
            className="btn btn-danger btn-block"
            onClick={() => handleReset("clear")}
          >
            <FontAwesomeIcon icon={faTrashCan} /> Удалить всё
          </button>
        </div>
      </section>

      <BottomSheet
        open={Boolean(pendingImport)}
        title="Импорт коллекции"
        onClose={() => setPendingImport(null)}
      >
        {pendingImport && (
          <div className="import-sheet">
            <div className={`import-summary ${pendingImport.info.ownership}`}>
              <span className="import-avatar">
                <FontAwesomeIcon
                  icon={
                    pendingImport.info.ownership === "mine"
                      ? faUser
                      : faUserGroup
                  }
                />
              </span>
              <div>
                <p className="import-owner">
                  {pendingImport.info.ownership === "mine"
                    ? "Это твоя резервная копия"
                    : pendingImport.info.ownerName
                      ? `Коллекция: ${pendingImport.info.ownerName}`
                      : "Чья это коллекция — неизвестно"}
                </p>
                <p className="setting-hint">
                  {pendingImport.info.count}{" "}
                  {pluralize(pendingImport.info.count, CANS)}
                  {pendingImport.info.exportedAt &&
                    ` · сохранена ${formatDate(pendingImport.info.exportedAt)}`}
                </p>
              </div>
            </div>

            {pendingImport.info.ownership !== "mine" && (
              <button
                type="button"
                className="import-option primary"
                onClick={() => applyImport("friend")}
              >
                <b>Открыть как коллекцию друга</b>
                <span>
                  Хранится отдельно, твоя коллекция не изменится. Можно смотреть
                  и забирать энергетики себе.
                </span>
              </button>
            )}
            <button
              type="button"
              className={`import-option ${pendingImport.info.ownership === "mine" ? "primary" : ""}`}
              onClick={() => applyImport("replace")}
            >
              <b>Восстановить как мою</b>
              <span>
                Заменить текущую коллекцию, список желаний и настройки
                содержимым файла.
              </span>
            </button>
            <button
              type="button"
              className="import-option"
              onClick={() => applyImport("merge")}
            >
              <b>Объединить с моей</b>
              <span>Добавить энергетики из файла к своей коллекции.</span>
            </button>
          </div>
        )}
      </BottomSheet>

      <p className="settings-footer">Энергетики · карманная коллекция</p>
    </div>
  );
}

export default Settings;
