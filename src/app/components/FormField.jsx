import { useId, useState } from "react";

export default function FormField({ label, as: Control = "input", error, onChange, children, ...props }) {
  const id = useId();
  const [validationError, setValidationError] = useState("");
  const message = error || validationError;

  return (
    <div className="denim-field">
      <label htmlFor={id}>{label}</label>
      <Control
        {...props}
        id={id}
        aria-invalid={message ? true : undefined}
        aria-describedby={message ? `${id}-error` : undefined}
        onInvalid={(event) => {
          event.preventDefault();
          const field = event.currentTarget;
          setValidationError(field.validationMessage);
          if (field.form?.querySelector(":invalid") === field) field.focus();
        }}
        onChange={(event) => {
          setValidationError("");
          onChange?.(event);
        }}
      >
        {children}
      </Control>
      {message && <p className="denim-field-error" id={`${id}-error`} role="alert">{message}</p>}
    </div>
  );
}
