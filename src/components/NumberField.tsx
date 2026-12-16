interface NumberFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

export function NumberField({ id, label, value, min, max, onChange }: NumberFieldProps) {
  const valid = Number.isFinite(value) && value >= min && value <= max;

  return (
    <div className="wizard-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step="0.1"
        value={Number.isFinite(value) ? value : ""}
        aria-invalid={!valid}
        aria-describedby={!valid ? `${id}-error` : undefined}
        onChange={(event) => {
          const nextValue = event.target.value;
          onChange(nextValue === "" ? Number.NaN : Number(nextValue));
        }}
      />
      {!valid && <small id={`${id}-error`} className="wizard-error">Введите число от {min} до {max} м.</small>}
    </div>
  );
}
