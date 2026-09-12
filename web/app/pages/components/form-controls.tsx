import { cn } from "@/lib/cn";

type FieldProps = {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  defaultValue?: string;
  className?: string;
  autoComplete?: string;
};

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-border-warm bg-cream-soft px-3.5 py-2.5 text-sm text-ink placeholder:text-muted";

export function Input({
  label,
  name,
  type = "text",
  required,
  placeholder,
  defaultValue,
  className,
  autoComplete,
}: FieldProps) {
  return (
    <label className={cn("block text-xs font-medium uppercase tracking-[0.12em] text-muted", className)}>
      {label}
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        defaultValue={defaultValue}
        autoComplete={autoComplete}
        className={fieldClass}
      />
    </label>
  );
}

type SelectProps = {
  label: string;
  name: string;
  options: { value: string; label: string }[];
  defaultValue?: string;
  required?: boolean;
  className?: string;
};

export function Select({ label, name, options, defaultValue, required, className }: SelectProps) {
  return (
    <label className={cn("block text-xs font-medium uppercase tracking-[0.12em] text-muted", className)}>
      {label}
      <select name={name} defaultValue={defaultValue} required={required} className={fieldClass}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function DatePicker({
  label,
  name,
  defaultValue,
  required,
  className,
}: Omit<FieldProps, "type" | "placeholder" | "autoComplete">) {
  return (
    <Input
      label={label}
      name={name}
      type="date"
      defaultValue={defaultValue}
      required={required}
      className={className}
    />
  );
}
