import { useEffect, useRef, useState } from "react";
import { MdLocationOn } from "react-icons/md";
import { searchPlaces } from "../../services/routesApi";
import { PLACE_TYPES } from "../../utils/places";

const TYPING_PAUSE_MS = 300;
const MIN_LETTERS = 2;

// A text field that suggests known places. Any typed text is allowed.
const PlaceInput = ({ id, label, placeholder, value, onChange, children }) => {
  const [places, setPlaces] = useState([]);
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const timer = useRef(null);
  const latestQuery = useRef("");

  useEffect(() => () => clearTimeout(timer.current), []);

  const showResult = (query, found, note) => {
    if (latestQuery.current !== query) return;
    setPlaces(found);
    setMessage(note);
    setActiveIndex(-1);
    setOpen(true);
  };

  const close = () => {
    clearTimeout(timer.current);
    latestQuery.current = "";
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleChange = (event) => {
    onChange(event.target.value);
    close();

    const query = event.target.value.trim();
    if (query.length < MIN_LETTERS) return;
    latestQuery.current = query;
    timer.current = setTimeout(async () => {
      try {
        const found = await searchPlaces(query);
        showResult(query, found, found.length ? "" : "No matching place found");
      } catch {
        showResult(query, [], "Suggestions are not available right now");
      }
    }, TYPING_PAUSE_MS);
  };

  const choose = (place) => {
    onChange(place.name);
    close();
  };

  const handleKeyDown = (event) => {
    if (!open) return;
    if (event.key === "Escape") {
      close();
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      choose(places[activeIndex]);
    } else if (event.key === "ArrowDown" && places.length > 0) {
      event.preventDefault();
      setActiveIndex((activeIndex + 1) % places.length);
    } else if (event.key === "ArrowUp" && places.length > 0) {
      event.preventDefault();
      setActiveIndex(activeIndex <= 0 ? places.length - 1 : activeIndex - 1);
    }
  };

  const listId = `${id}-places`;
  const optionId = (index) => `${listId}-${index}`;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold text-gray-700">
        {label}
      </label>
      <div className="flex gap-3 items-start flex-col md:flex-row">
        <div className="relative flex-1 w-full">
          <MdLocationOn className="absolute left-4 top-3 text-xl text-gray-400" />
          <input
            id={id}
            type="text"
            role="combobox"
            aria-expanded={open && places.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={
              activeIndex >= 0 ? optionId(activeIndex) : undefined
            }
            autoComplete="off"
            maxLength={100}
            placeholder={placeholder}
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onBlur={close}
            className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
          />
          <ul
            id={listId}
            role="listbox"
            aria-label={`Suggestions for ${label}`}
            hidden={!open || places.length === 0}
            // Keeps the focus in the field, so a tap is not lost to onBlur.
            onMouseDown={(event) => event.preventDefault()}
            className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-72 overflow-y-auto z-20 py-1"
          >
            {places.map((place, index) => (
              <li
                key={`${place.type}-${place.name}`}
                id={optionId(index)}
                role="option"
                aria-selected={index === activeIndex}
                onClick={() => choose(place)}
                className={`flex items-center justify-between gap-3 px-4 py-3 text-sm text-gray-900 cursor-pointer hover:bg-gray-50 ${
                  index === activeIndex ? "bg-green-50" : ""
                }`}
              >
                <span className="min-w-0 break-words">
                  {place.name}
                  {place.matchedText !== place.name && (
                    <span className="text-gray-500"> ({place.matchedText})</span>
                  )}
                </span>
                <span className="text-xs text-gray-500 flex-shrink-0">
                  {PLACE_TYPES[place.type]}
                </span>
              </li>
            ))}
          </ul>
          <p role="status" className="text-xs text-gray-500 empty:hidden mt-1">
            {open ? message : ""}
          </p>
        </div>
        {children}
      </div>
    </div>
  );
};

export default PlaceInput;
