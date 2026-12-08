/** Campo numérico con el prefijo de córdobas. */
export default function MoneyInput({ id, value, onChange, onBlur, invalid }) {
  return (
    <div className="pd-money">
      <span aria-hidden="true">C$</span>
      <input
        id={id}
        className="adm-input num"
        type="number"
        inputMode="decimal"
        min={0}
        step="any"
        placeholder="0"
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        aria-invalid={invalid}
        aria-describedby={`${id}-msg`}
      />
    </div>
  );
}
