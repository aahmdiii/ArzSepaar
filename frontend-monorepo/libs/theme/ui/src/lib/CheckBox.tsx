// checkbox.component.tsx

import {Checkbox as MuiCheckbox, CheckboxProps as MuiCheckboxProps} from '@mui/material';

// Only include variant, size, and color
type CheckBoxBaseProps = Pick<MuiCheckboxProps, 'disabled' | 'defaultChecked' | 'color'>;

// Use all except disableRipple
// type CheckBoxBaseProps = Omit<MuiCheckboxProps, "disableRipple">;

export interface CheckBoxProps extends CheckBoxBaseProps {
    label: string;
}

export const CheckBox = ({...rest}: CheckBoxProps) => <MuiCheckbox {...rest}/>;