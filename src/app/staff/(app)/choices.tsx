type Option = { id: string; name: string };
export function ChoiceGroup({
  name,
  label,
  options,
  value,
  choose,
  required = false,
}: {
  name: string;
  label: string;
  options: Option[];
  value: string;
  choose?: (key: string) => void;
  required?: boolean;
}) {
  return (
    <fieldset className="staff-choices">
      <legend>{label}</legend>
      <div>
        {options.map((o) => (
          <label key={o.id}>
            <input
              type="radio"
              name={name}
              value={o.id}
              required={required}
              {...(choose ? { checked: o.id === value, onChange: () => choose(o.id) } : { defaultChecked: o.id === value })}
            />
            <bdi>{o.name}</bdi>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
