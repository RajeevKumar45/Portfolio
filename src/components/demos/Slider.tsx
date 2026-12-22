interface SliderProps {
  id: string;
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

export function Slider({ id, label, value, unit, min, max, onChange }: SliderProps) {
  const shown = Math.round(value);
  const text = unit === '%' ? `${shown}%` : `${shown} ${unit}`;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-[0.9375rem]">
        <label htmlFor={id} className="text-panel-muted">
          {label}
        </label>
        <output htmlFor={id} className="font-medium tabular-nums">
          {text}
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="range"
        min={min}
        max={max}
        value={shown}
        aria-valuetext={text}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}
