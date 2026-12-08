/** Select nativo con etiqueta, para los filtros de la barra. */
export default function FilterSelect({ label, value, onChange, options }) {
  return (
    <label className="adm-field">
      <span>{label}</span>
      <select className="adm-select" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}
