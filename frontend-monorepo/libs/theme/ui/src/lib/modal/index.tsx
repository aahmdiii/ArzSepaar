import React, {FC} from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Modal from '@mui/material/Modal';
import {IModal} from './model';
import {CustomColor} from '@mui/material/styles/createPalette';
import {StyledModal} from './styled';
import CloseIcon from '@new-zion/assets/svg/close-menu.svg';
import SvgIcon from '@mui/material/SvgIcon';
import IconButton from '@mui/material/IconButton';

const CustomModal: FC<IModal> = (
  {
    setOpen,
    open,
    title,
    explanation,
    children,
    maxWidth,
    minWidth,
  }
) => {
  const handleClose = () => setOpen(false);
  return (
    <Box>
      <Modal
        open={open}
        onClose={handleClose}
        disableRestoreFocus
      >
        <StyledModal sx={{maxWidth: maxWidth || null, minWidth}}>
          <Box textAlign="right">
            <IconButton
              disableRipple
              onClick={handleClose}
              sx={{textAlign: 'right', padding: 0}}
            >
              <SvgIcon
                sx={{width: 12, height: 12}}
              >
                <CloseIcon />
              </SvgIcon>
            </IconButton>
          </Box>
          <Typography
            color={(theme) => (theme.palette.primary as CustomColor)['dark']}
            variant="xLarge"
          >
            {title}
          </Typography>
          <Typography
            variant="smallMedium"
            color={(theme) => (theme.palette.primary as CustomColor)['contrastText']}
            sx={{opacity: '0.6'}}
          >
            {explanation}
          </Typography>
          <Box marginTop="10px">
            {children}
          </Box>
        </StyledModal>
      </Modal>
    </Box>
  );
}

export default CustomModal;
