import React from "react";

export type TextFieldProps = {
  placeholder?: string;
  helpText?: string;
  onChange?: (value: string) => void;
  value?: string;
  disabled?: boolean;
};

export const TextField = ({
  disabled,
  placeholder,
  helpText,
  onChange,
  value = "",
}: TextFieldProps) => {
  return (
    <div>
      <div className="gpc-text-field">
        <input
          type="text"
          placeholder={placeholder}
          onChange={(e) => onChange?.(e.target.value)}
          value={value}
          disabled={disabled}
        />
      </div>
      {helpText && <div className="text-field__help-text">{helpText}</div>}
    </div>
  );
};

export default TextField;
