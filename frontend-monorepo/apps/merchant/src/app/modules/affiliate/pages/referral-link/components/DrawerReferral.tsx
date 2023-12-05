import React, { FC, useCallback } from 'react';
import Box from '@mui/material/Box';
import { ZionDrawer } from '@new-zion/theme-ui';
import { fieldOrderReferral } from '@merchant/app/modules/affiliate/core/constant';
import Typography from '@mui/material/Typography';
import SvgIcon from '@mui/material/SvgIcon';
import CopyIcon from '@new-zion/assets/svg/copyMini.svg';
import { toast } from 'react-toastify';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import { IActionModal } from '@merchant/app/modules/affiliate/core/model';

const DrawerReferral: FC<IActionModal> = ({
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
    <ZionDrawer drawerPosition="bottom" open={isOpen} setOpen={setIsOpen}>
      <Box p={2}>
        <Typography variant="xLarge">Registration Page</Typography>
      </Box>
      <Box p={2} display="flex">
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
              sx={{ whiteSpace: 'nowrap' }}
              marginLeft="10px"
            >
              {item.label.toLowerCase() === 'link' ? (
                <Typography
                  sx={{ cursor: 'pointer' }}
                  display="flex"
                  align="center"
                  onClick={() =>
                    copyToClipboard(referralItem[item.value] as string)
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
      <Box paddingLeft="20px" pb={2}>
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
      </Box>
    </ZionDrawer>
  );
};

export default DrawerReferral;
