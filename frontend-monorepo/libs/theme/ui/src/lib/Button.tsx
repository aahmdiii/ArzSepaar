// button.component.tsx
// eslint-disable-next-line no-restricted-imports
import { Button as MuiButton } from '@mui/material';
import { ButtonProps as MuiButtonProps } from '@mui/material/Button';

// Only include variant, size, and color
type ButtonBaseProps = Pick<MuiButtonProps, 'variant' | 'size' | 'color'>;

// Use all except disableRipple
// type ButtonBaseProps = Omit<MuiButtonProps, "disableRipple">;

export interface ButtonProps extends ButtonBaseProps {
  label: string;
}

// const Button = ({ label, ...rest }: ButtonProps) => (
//   <MuiButton {...rest}>{label}</MuiButton>
// );
// export default Button;
