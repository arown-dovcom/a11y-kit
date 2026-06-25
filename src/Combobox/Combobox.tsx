import React, { useEffect, useId, useRef, useState } from "react";

export interface ComboboxProps {
  /** Visible label — associated to the input for screen readers. */
  label: string;
  /** Options to choose from. */
  options: string[];
  /** Controlled selected value (optional). */
  value?: string;
  /** Called when an option is selected. */
  onChange?: (value: string) => void;
  /** Placeholder text. */
  placeholder?: string;
}

/**
 * Accessible combobox with list autocomplete.
 *
 * Implements the WAI-ARIA Combobox pattern (editable, list autocomplete):
 * - input has role="combobox", aria-expanded, aria-controls, aria-autocomplete="list"
 * - the popup is a role="listbox" of role="option" items
 * - DOM focus stays on the input; the active option is tracked with aria-activedescendant
 * - keyboard: ArrowDown/ArrowUp to move, Enter to select, Escape to close
 */
export function Combobox({
  label,
  options,
  value,
  onChange,
  placeholder,
}: ComboboxProps) {
  const [query, setQuery] = useState(value ?? "");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const rootRef = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const listboxId = useId();
  const optionId = (i: number) => `${listboxId}-opt-${i}`;

  const filtered = options.filter((o) =>
    o.toLowerCase().includes(query.toLowerCase())
  );
  const isOpen = open && filtered.length > 0;
  const active =
    isOpen && activeIndex >= 0 && activeIndex < filtered.length ? activeIndex : -1;

  // Close when clicking outside.
  useEffect(() => {
    function onDocMouseDown(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("mousedown", onDocMouseDown);
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, []);

  function select(option: string) {
    setQuery(option);
    setOpen(false);
    setActiveIndex(-1);
    onChange?.(option);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) {
          setOpen(true);
          setActiveIndex(0);
        } else {
          setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
        }
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!open) {
          setOpen(true);
          setActiveIndex(filtered.length - 1);
        } else {
          setActiveIndex((i) => Math.max(i - 1, 0));
        }
        break;
      case "Enter":
        if (isOpen && active >= 0) {
          e.preventDefault();
          select(filtered[active]);
        }
        break;
      case "Escape":
        if (open) {
          e.preventDefault();
          setOpen(false);
          setActiveIndex(-1);
        }
        break;
      default:
        break;
    }
  }

  return (
    <div className="a11y-combobox" ref={rootRef}>
      <label className="a11y-combobox__label" htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        className="a11y-combobox__input"
        type="text"
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? optionId(active) : undefined}
        autoComplete="off"
        placeholder={placeholder}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActiveIndex(-1);
        }}
        onKeyDown={handleKeyDown}
        onFocus={() => {
          if (query) setOpen(true);
        }}
      />
      <ul
        id={listboxId}
        role="listbox"
        aria-label={label}
        className="a11y-combobox__listbox"
        hidden={!isOpen}
      >
        {filtered.map((option, i) => (
          <li
            key={option}
            id={optionId(i)}
            role="option"
            aria-selected={i === active}
            className={
              "a11y-combobox__option" +
              (i === active ? " a11y-combobox__option--active" : "")
            }
            onMouseDown={(e) => {
              e.preventDefault();
              select(option);
            }}
            onMouseEnter={() => setActiveIndex(i)}
          >
            {option}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Combobox;
