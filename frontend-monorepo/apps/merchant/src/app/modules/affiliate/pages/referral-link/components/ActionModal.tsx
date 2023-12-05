import React, { FC, useCallback } from 'react';
import { ZionModal } from '@new-zion/theme-ui';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { fieldOrderReferral } from '@merchant/app/modules/affiliate/core/constant';
import Button from '@mui/material/Button';
import CopyIcon from '@new-zion/assets/svg/copyMini.svg';
import SvgIcon from '@mui/material/SvgIcon';
import { toast } from 'react-toastify';
import CircularProgress from '@mui/material/CircularProgress';
import { IActionModal } from '@merchant/app/modules/affiliate/core/model';

const ActionModal: FC<IActionModal> = ({
  setIsOpen,
  isOpen,
  referralItem,
  onDeleteAction,
  isLoading,
}) => {
  const copyToClipboard = useCallback((text: string) => {
    toast.success('Copy to clipboard');
    navigator.clipboard.writeText(text);
  }, []);

  return (
    <ZionModal setIsOpen={setIsOpen} isOpen={isOpen} minWidth="500px">
      <Typography variant="xLarge">Registration Page</Typography>
      <Box display="flex" justifyContent="center" my={2}>
        <Box>
          {fieldOrderReferral.map((item) => (
            <Box textAlign="right" mb={2}>
              <Typography color="grey">
                {item.label}
                &nbsp; : &nbsp;
              </Typography>
            </Box>
          ))}
        </Box>
        <Box>
          {fieldOrderReferral.map((item) => (
            <Box
              textAlign="left"
              mb={2}
              marginLeft="10px"
              sx={{ whiteSpace: 'nowrap' }}
            >
              {item.label.toLowerCase() === 'link' ? (
                <Typography
                  sx={{ cursor: 'pointer' }}
                  display="flex"
                  align="center"
                  onClick={() =>
                    copyToClipboard(`${referralItem[item.value]}/` as string)
                  }
                >
                  {`${referralItem[item.value]}/`.substr(0, 45)}
                  ...
                  <SvgIcon
                    sx={{ width: '18px', height: '18px', opacity: '0.6' }}
                  >
                    <CopyIcon />
                  </SvgIcon>
                </Typography>
              ) : (
                <Typography>
                  {referralItem[item.value]}
                  &nbsp;
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      </Box>
      <Button
        disabled={isLoading}
        variant="outlined"
        color="error"
        onClick={() => onDeleteAction(referralItem.id)}
      >
        {isLoading ? (
          <CircularProgress color="error" size={20} />
        ) : (
          <span>Delete This Link</span>
        )}
      </Button>
    </ZionModal>
  );
};

export default ActionModal;
