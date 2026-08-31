function SearchBar({ searchValue, onSearchChange, filters = [], action, placeholder }) {
  return (
    <div className="toolbar">
      <input
        className="search-input"
        type="search"
        placeholder={placeholder || "Search"}
        value={searchValue}
        onChange={(event) => onSearchChange(event.target.value)}
      />

      {filters.map((filter) => (
        <select
          key={filter.name}
          className="select-input"
          value={filter.value}
          onChange={(event) => filter.onChange(event.target.value)}
        >
          {filter.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ))}

      {action ? action : null}
    </div>
  );
}

export default SearchBar;
