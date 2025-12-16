import { forwardRef } from 'react';
import { TextField } from '@mui/material';
import { maskPhone, maskCPF, maskCEP, maskDate, maskCurrency } from '../../utils/masks';

export type MaskType = 'phone' | 'cpf' | 'cep' | 'date' | 'currency';

interface MaskedTextFieldProps {
  mask?: MaskType;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  value?: string;
  defaultValue?: string;
  label?: string;
  placeholder?: string;
  fullWidth?: boolean;
  error?: boolean;
  helperText?: string;
  disabled?: boolean;
  required?: boolean;
  type?: string;
  InputLabelProps?: any;
  inputProps?: any;
  multiline?: boolean;
  rows?: number;
  sx?: any;
  name?: string;
  [key: string]: any; // Para permitir outras props do TextField
}

const MaskedTextField = forwardRef<HTMLInputElement, MaskedTextFieldProps>(
  ({ mask, onChange, value, ...props }, ref) => {
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      let maskedValue = event.target.value;

      if (mask) {
        switch (mask) {
          case 'phone':
            maskedValue = maskPhone(event.target.value);
            break;
          case 'cpf':
            maskedValue = maskCPF(event.target.value);
            break;
          case 'cep':
            maskedValue = maskCEP(event.target.value);
            break;
          case 'date':
            maskedValue = maskDate(event.target.value);
            break;
          case 'currency':
            maskedValue = maskCurrency(event.target.value);
            break;
        }
      }

      // Cria um novo evento com o valor mascarado
      const syntheticEvent = {
        ...event,
        target: {
          ...event.target,
          value: maskedValue,
        },
      } as React.ChangeEvent<HTMLInputElement>;

      if (onChange) {
        onChange(syntheticEvent);
      }
    };

    return (
      <TextField
        {...props}
        inputRef={ref}
        onChange={handleChange}
        {...(value !== undefined ? { value } : {})}
      />
    );
  }
);

MaskedTextField.displayName = 'MaskedTextField';

export default MaskedTextField;
