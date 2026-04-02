import * as React from "react";

import { FormFieldWrapper } from "@/components/shared/form-field-wrapper";
import { Select } from "@/components/ui/select";

interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
}

export const SelectField = React.forwardRef<HTMLSelectElement, SelectFieldProps>(
  ({ id, label, error, hint, required, children, ...props }, ref) => (
    <FormFieldWrapper error={error} hint={hint} htmlFor={id} label={label} required={required}>
      <Select id={id} ref={ref} {...props}>
        {children}
      </Select>
    </FormFieldWrapper>
  ),
);

SelectField.displayName = "SelectField";
