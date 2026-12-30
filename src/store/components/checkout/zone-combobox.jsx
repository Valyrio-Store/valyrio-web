import { useId, useMemo, useRef, useState } from "react";
import { formatPrice } from "../../lib/format";
import fieldStyles from "../ui/field.module.css";
import styles from "./zone-combobox.module.css";

/** Quita tildes y mayúsculas para que «estelí» encuentre «Estelí». */
const norm = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const priceLabel = (zone) => (zone.carrier === "cargo_trans" ? "según peso" : formatPrice(zone.priceNio));

/**
 * Selector de zona con buscador: escribes un barrio o una ruta y se filtra la lista.
 * Mantiene el contrato de un select (onChange con `{ target: { value } }`).
 */
export function ZoneCombobox({ zonas, value, onChange, invalid }) {
  const id = useId();
  const listId = `${id}-list`;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const input = useRef(null);
  const selected = zonas.find((z) => String(z.id) === String(value)) ?? null;

  const groups = useMemo(() => {
    const q = norm(query.trim());
    const matches = q
      ? zonas.filter((z) => norm(z.name).includes(q) || norm(z.group).includes(q))
      : zonas;
    const map = new Map();
    for (const z of matches) {
      if (!map.has(z.group)) map.set(z.group, []);
      map.get(z.group).push(z);
    }
    return [...map.entries()];
  }, [zonas, query]);

  const flat = groups.flatMap(([, list]) => list);

  const choose = (zone) => {
    onChange({ target: { value: String(zone.id) } });
    setQuery("");
    setOpen(false);
    input.current?.blur();
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, flat.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && open && flat[active]) {
      e.preventDefault();
      choose(flat[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
      setQuery("");
    }
  };

  const shownValue = open ? query : selected ? selected.name : "";
  const activeZone = flat[active];

  return (
    <div className={styles.wrap}>
      <input
        ref={input}
        className={`${fieldStyles.control} ${styles.input}`}
        type="text"
        role="combobox"
        aria-label="Zona de entrega"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && activeZone ? `${id}-${activeZone.id}` : undefined}
        aria-invalid={invalid || undefined}
        autoComplete="off"
        placeholder="Escribe tu barrio o zona"
        value={shownValue}
        onFocus={() => {
          setOpen(true);
          setActive(0);
        }}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onBlur={() => {
          setOpen(false);
          setQuery("");
        }}
        onKeyDown={onKeyDown}
      />
      {open && (
        <ul id={listId} role="listbox" className={styles.list} aria-label="Zonas disponibles">
          {flat.length === 0 && <li className={styles.empty}>No encontramos esa zona. Prueba con otro nombre.</li>}
          {groups.map(([group, list]) => (
            <li key={group} role="presentation" className={styles.group}>
              <span className={styles.groupName}>{group}</span>
              <ul role="presentation">
                {list.map((z) => {
                  const index = flat.indexOf(z);
                  const isActive = index === active;
                  const isSelected = String(z.id) === String(value);
                  return (
                    <li
                      key={z.id}
                      id={`${id}-${z.id}`}
                      role="option"
                      aria-selected={isSelected}
                      data-active={isActive || undefined}
                      className={styles.option}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setActive(index)}
                      onClick={() => choose(z)}
                    >
                      <span>{z.name}</span>
                      <small>{priceLabel(z)}</small>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
