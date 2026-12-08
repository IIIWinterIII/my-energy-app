import PropTypes from "prop-types";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass, faXmark } from "@fortawesome/free-solid-svg-icons";

import "./Search.scss";

function Search({ value, onChange }) {
  return (
    <div className="search">
      <form
        className="search-field"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          // Прячем клавиатуру по «Найти», чтобы были видны результаты.
          event.currentTarget.querySelector("input")?.blur();
        }}
      >
        <FontAwesomeIcon className="search-icon" icon={faMagnifyingGlass} />
        <input
          className="search-input"
          type="search"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
          placeholder="Название, бренд или вкус"
          aria-label="Поиск по коллекции"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        {value && (
          <button
            type="button"
            className="search-clear"
            aria-label="Очистить поиск"
            onClick={() => onChange("")}
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        )}
      </form>
    </div>
  );
}

Search.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
};

export default Search;
