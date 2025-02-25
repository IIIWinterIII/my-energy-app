import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import "./Search.scss";
import { faSearch } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";

function Search() {
  const [searchFocus, setSearchFocus] = useState(false);

  // const fullFilling = () => {

  // }

  return (
    <div
      className={`search-container ${
        searchFocus === true ? "search-focus" : ""
      }`}
    >
      <div className="fixed-line">
        <FontAwesomeIcon
          onClick={() => setSearchFocus(false)}
          className="icon-search"
          icon={faSearch}
        />
        <input
          onClick={() => setSearchFocus(true)}
          className="search-bar"
          type="text"
          placeholder="Поиск по названию"
        />
      </div>
    </div>
  );
}

export default Search;
