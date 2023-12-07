import { FC, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Modal from '@mui/material/Modal';
import { IModal } from './model';
import { ZionColor } from '@mui/material/styles/createPalette';
import { StyledModal } from './styled';
// @ts-ignore
import CloseIcon from '@new-zion/assets/svg/close-menu.svg';
import SvgIcon from '@mui/material/SvgIcon';
import IconButton from '@mui/material/IconButton';

const ZionModal: FC<IModal> = ({
  setIsOpen,
  isOpen,
  title,
  description,
  children,
  maxWidth,
  minWidth,
  onClose,
}) => {
  const handleClose = () => {
    setIsOpen(false);
    if (onClose) {
      onClose();
    }
  };
  return (
    <Box>
      <Modal
        open={isOpen}
        onClose={handleClose}
        disableRestoreFocus
        disableAutoFocus
        sx={{ display: { md: 'block', xs: 'none' } }}
      >
        <StyledModal sx={{ maxWidth, minWidth }}>
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            width="100%"
          >
            <Typography
              color={(theme) => (theme.palette.primary as ZionColor)['dark']}
              variant="xLarge"
            >
              {title}
            </Typography>
            <IconButton
              disableRipple
              onClick={handleClose}
              sx={{ textAlign: 'right', padding: 0 }}
            >
              <SvgIcon sx={{ width: 12, height: 12 }}>
                <CloseIcon />
              </SvgIcon>
            </IconButton>
          </Box>
          <Typography
            variant="smallMedium"
            color={(theme) =>
              (theme.palette.primary as ZionColor)['contrastText']
            }
            sx={{ opacity: '0.6' }}
          >
            {description}
          </Typography>
          <Box>{children}</Box>
        </StyledModal>
      </Modal>
    </Box>
  );
};

ZionModal.displayName = 'ZionModal';
export default ZionModal;
