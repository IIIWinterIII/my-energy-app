import { useState } from "react";

import "./Search.scss";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";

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
