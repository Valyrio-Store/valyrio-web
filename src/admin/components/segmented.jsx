/** Control segmentado (Todas / Tienda / Encargo). */
export default function Segmented({ label, value, onChange, options }) {
  return (
    <div className="adm-seg" role="group" aria-label={label}>
      {options.map(([v, l]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>
          {l}
        </button>
      ))}
    </div>
  );
}
