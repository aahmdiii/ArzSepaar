import { FC } from 'react';
import { IKeyboard, KeyboardButtonType } from '@checkout/app/modules/pos/core/model';
import Typography from '@mui/material/Typography';
import {
  KeyboardBtn,
  KeyboardBtnContainer,
  KeyboardBtnGroup,
  KeyboardIconSvg
} from '@checkout/app/modules/pos/core/styled';
import { colors } from '@new-arzsepaar/theme-ui';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import ClearIcon from '@new-arzsepaar/assets/svg/close-circle.svg';
import Backspace from '@new-arzsepaar/assets/svg/backspace-fill.svg';
import SubmitIcon from '@new-arzsepaar/assets/svg/arrow-right.svg';
// Component for one Button
export const KeyboardButton: FC<KeyboardButtonType> = ({
  value,
  callback,
  children,
  color,
}) => {
  const onClickButton = () => {
    callback(value);
  };
  return (
    <KeyboardBtnContainer>
      <KeyboardBtn
        variant={'contained'}
        setColor={color ?? '#DFEEDE'}
        onClick={onClickButton}
      >
        {children ?? (
          <Typography variant={'xLargeMedium'} color={'tertiary.600'}>
            {value}
          </Typography>
        )}
      </KeyboardBtn>
    </KeyboardBtnContainer>
  );
};

// Component for Keyboard
const Keyboard: FC<IKeyboard> = ({ onButtonClickKeyboard }) => {
  const handleButtonClick = (numberVal: number|string) => {
    onButtonClickKeyboard(numberVal);
  };

  const numberKey = Array.from({ length: 9 }).map((_, index) => (
    <KeyboardButton
      key={index}
      value={index + 1}
      callback={handleButtonClick}
    />
  ));

  return (
    <KeyboardBtnGroup>
      {/* Numbers 1 to 9 */}
      {numberKey}
      <KeyboardButton value={0} callback={handleButtonClick} />
      <KeyboardButton value="00" callback={handleButtonClick} />
      <KeyboardButton value="." callback={handleButtonClick} />
      <KeyboardButton
        value={'clear'}
        color={(colors.error as ArzSepaarColor).main}
        callback={handleButtonClick}
      >
        <KeyboardIconSvg>
          <ClearIcon />
        </KeyboardIconSvg>
      </KeyboardButton>

      <KeyboardButton value={'backspace'} color={'#F7931A'} callback={handleButtonClick}>
        <KeyboardIconSvg>
          <Backspace />
        </KeyboardIconSvg>
      </KeyboardButton>

      <KeyboardButton
        value={'submit'}
        color={colors.success['400']}
        callback={handleButtonClick}
      >
        <KeyboardIconSvg>
          <SubmitIcon />
        </KeyboardIconSvg>
      </KeyboardButton>
    </KeyboardBtnGroup>
  );
};

export default Keyboard;
