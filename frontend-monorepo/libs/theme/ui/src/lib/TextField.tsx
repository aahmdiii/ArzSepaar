// checkbox.component.tsx

import {
  TextField as MuiTextField,
  TextFieldProps as MuiTextFieldProps,
} from '@mui/material';

// Only include variant, size, and color
type TextFieldBaseProps = Pick<MuiTextFieldProps, 'variant' | 'disabled'>;

// Use all except disableRipple
// type TextFieldBaseProps = Omit<MuiTextFieldProps, "disableRipple">;

export interface TextFieldProps extends TextFieldBaseProps {
  label: string;
}

const TextField = ({ ...rest }: TextFieldProps) => <MuiTextField {...rest} />;
export default TextField;
