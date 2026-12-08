import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowUpRightFromSquare,
  faClipboard,
  faMagnifyingGlass,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";

import BottomSheet from "../../../components_global/sheet/BottomSheet";
import { catalog } from "../../../data/catalog";
import { resolveImage } from "../../../dataEnergy";
import { matchesQuery } from "../../../utils/collection";
import { compressImage } from "../../../utils/image";
import {
  importImageFromUrl,
  searchProductPhotos,
  webSearchLinks,
} from "../../../utils/onlineImages";
import "./OnlinePhotoSheet.scss";

const TABS = [
  { id: "search", label: "Поиск" },
  { id: "link", label: "Ссылка / буфер" },
];

function OnlinePhotoSheet({ open, initialQuery, onClose, onPick }) {
  const [tab, setTab] = useState("search");
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | loading | done | error | offline
  const [pickingId, setPickingId] = useState(null);
  const [link, setLink] = useState("");
  const [linkError, setLinkError] = useState("");

  useEffect(() => {
    if (open) setQuery(initialQuery);
  }, [open, initialQuery]);

  // Поиск с небольшой задержкой, пока пользователь печатает.
  useEffect(() => {
    if (!open || tab !== "search") return undefined;
    if (!query.trim()) {
      setResults([]);
      setStatus("idle");
      return undefined;
    }
    if (!navigator.onLine) {
      setStatus("offline");
      return undefined;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setStatus("loading");
      try {
        setResults(await searchProductPhotos(query, controller.signal));
        setStatus("done");
      } catch (error) {
        if (error.name !== "AbortError") setStatus("error");
      }
    }, 450);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, tab, query]);

  // Фото, встроенные в приложение, — находятся мгновенно и без интернета.
  const localResults = useMemo(
    () =>
      query.trim()
        ? catalog.filter(
            (entry) =>
              entry.image.startsWith("asset:") && matchesQuery(entry, query),
          )
        : [],
    [query],
  );

  const pick = async (key, load) => {
    setPickingId(key);
    setLinkError("");
    try {
      const result = await load();
      onPick(result);
      onClose();
    } catch (error) {
      if (key === "link") setLinkError(error.message);
      else setStatus("error");
    } finally {
      setPickingId(null);
    }
  };

  const pickFile = (file) =>
    pick("link", async () => ({
      image: await compressImage(file),
      stored: "local",
    }));

  // Кнопка «Вставить»: картинка или ссылка из буфера обмена.
  const pasteFromClipboard = async () => {
    setLinkError("");
    try {
      if (navigator.clipboard?.read) {
        const entries = await navigator.clipboard.read();
        for (const entry of entries) {
          const type = entry.types.find((t) => t.startsWith("image/"));
          if (type) {
            pickFile(await entry.getType(type));
            return;
          }
        }
      }
      const text = await navigator.clipboard.readText();
      if (text) setLink(text.trim());
      else setLinkError("Буфер обмена пуст");
    } catch {
      setLinkError("Нет доступа к буферу. Нажми в поле и выбери «Вставить»");
    }
  };

  return (
    <BottomSheet open={open} title="Фото из интернета" onClose={onClose}>
      <div className="segmented photo-tabs" role="tablist">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? "active" : ""}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "search" ? (
        <>
          <label className="photo-search">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
            <input
              type="search"
              enterKeyHint="search"
              placeholder="Например, Tornado energy"
              aria-label="Что искать"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>

          {localResults.length > 0 && (
            <>
              <p className="photo-group-title">В приложении</p>
              <div className="photo-results photo-results-local">
                {localResults.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    className="photo-result"
                    onClick={() => {
                      onPick({ image: entry.image, stored: "local" });
                      onClose();
                    }}
                  >
                    <img src={resolveImage(entry.image)} alt="" />
                    <span className="photo-result-title">{entry.name}</span>
                  </button>
                ))}
              </div>
              <p className="photo-group-title">В интернете</p>
            </>
          )}

          {status === "loading" && (
            <p className="photo-status">
              <FontAwesomeIcon icon={faSpinner} spin /> Ищу в базе продуктов…
            </p>
          )}
          {status === "offline" && (
            <p className="photo-status">Нет интернета</p>
          )}
          {status === "error" && (
            <p className="photo-status">
              Не удалось загрузить. Проверь интернет и попробуй ещё раз
            </p>
          )}
          {status === "done" && results.length === 0 && (
            <p className="photo-status">
              В базе ничего не нашлось — попробуй поиск ниже
            </p>
          )}

          {results.length > 0 && (
            <div className="photo-results">
              {results.map((result) => (
                <button
                  key={result.id}
                  type="button"
                  className="photo-result"
                  disabled={Boolean(pickingId)}
                  onClick={() =>
                    pick(result.id, () => importImageFromUrl(result.full))
                  }
                >
                  <img src={result.thumb} alt="" loading="lazy" />
                  <span className="photo-result-title">{result.title}</span>
                  {pickingId === result.id && (
                    <span className="photo-result-loading">
                      <FontAwesomeIcon icon={faSpinner} spin />
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          <p className="photo-credit">
            Фото из открытой базы Open Food Facts (CC BY-SA)
          </p>

          <div className="photo-web">
            <p>
              Не нашлось? Открой поиск картинок, нажми на фото и выбери
              «Копировать» или «Копировать адрес изображения», затем вставь во
              вкладке «Ссылка / буфер».
            </p>
            <div className="photo-web-links">
              {webSearchLinks(query || initialQuery).map(
                ({ id, label, url }) => (
                  <a
                    key={id}
                    className="btn btn-small"
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setTab("link")}
                  >
                    {label} <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                  </a>
                ),
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="photo-link">
          <button
            type="button"
            className="btn btn-block"
            onClick={pasteFromClipboard}
          >
            <FontAwesomeIcon icon={faClipboard} /> Вставить из буфера
          </button>
          <p className="photo-or">или вставь ссылку на картинку</p>
          <input
            type="url"
            inputMode="url"
            placeholder="https://…/energy.jpg"
            value={link}
            onChange={(event) => {
              setLink(event.target.value);
              setLinkError("");
            }}
            onPaste={(event) => {
              const file = [...event.clipboardData.files].find((f) =>
                f.type.startsWith("image/"),
              );
              if (file) {
                event.preventDefault();
                pickFile(file);
              }
            }}
          />
          {link && /^https?:/.test(link) && (
            <img
              key={link}
              className="photo-link-preview"
              src={link}
              alt="Предпросмотр"
              onError={(event) => (event.currentTarget.style.display = "none")}
            />
          )}
          {linkError && <p className="photo-error">{linkError}</p>}
          <button
            type="button"
            className="btn btn-primary btn-block"
            disabled={!link.trim() || pickingId === "link"}
            onClick={() => pick("link", () => importImageFromUrl(link))}
          >
            {pickingId === "link" ? (
              <FontAwesomeIcon icon={faSpinner} spin />
            ) : (
              "Использовать фото"
            )}
          </button>
        </div>
      )}
    </BottomSheet>
  );
}

OnlinePhotoSheet.propTypes = {
  open: PropTypes.bool.isRequired,
  initialQuery: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
  onPick: PropTypes.func.isRequired,
};

export default OnlinePhotoSheet;
