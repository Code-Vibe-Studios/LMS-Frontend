import * as React from "react";

import { FormFieldWrapper } from "@/components/shared/form-field-wrapper";
import { Textarea } from "@/components/ui/textarea";

interface TextareaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
}

export const TextareaField = React.forwardRef<HTMLTextAreaElement, TextareaFieldProps>(
  ({ id, label, error, hint, required, ...props }, ref) => (
    <FormFieldWrapper error={error} hint={hint} htmlFor={id} label={label} required={required}>
      <Textarea id={id} ref={ref} {...props} />
    </FormFieldWrapper>
  ),
);

TextareaField.displayName = "TextareaField";
