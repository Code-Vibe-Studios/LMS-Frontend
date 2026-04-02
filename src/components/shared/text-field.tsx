import * as React from "react";

import { FormFieldWrapper } from "@/components/shared/form-field-wrapper";
import { Input } from "@/components/ui/input";

interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
}

export const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(
  ({ id, label, error, hint, required, ...props }, ref) => (
    <FormFieldWrapper error={error} hint={hint} htmlFor={id} label={label} required={required}>
      <Input id={id} ref={ref} {...props} />
    </FormFieldWrapper>
  ),
);

TextField.displayName = "TextField";
