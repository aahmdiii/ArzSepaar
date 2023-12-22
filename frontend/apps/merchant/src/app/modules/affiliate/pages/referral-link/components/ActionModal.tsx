import React, { FC, useCallback, useState } from 'react';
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
import {useTranslation} from 'react-i18next';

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
  const [open, setOpen] = useState(false);
  const {t} = useTranslation();
  return (
    <Box>
      <ZionModal setIsOpen={setIsOpen} isOpen={isOpen} minWidth="500px">
        <Typography variant="xLarge">{t('affiliate.referralLink.registrationPage')}</Typography>
        <Box display="flex" justifyContent="center" my={2}>
          <Box>
            {fieldOrderReferral.map((item) => (
              <Box textAlign="right" mb={2}>
                <Typography color="grey">
                  {t(item.label)}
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
                {item.label.toLowerCase() === 'donation.link' ? (
                  <Typography
                    sx={{ cursor: 'pointer' }}
                    display="flex"
                    align="center"
                    variant="xxSmallSemiBold"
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
                  <Typography variant="xxSmallSemiBold">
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
          onClick={() => {
            setOpen(true);
            setIsOpen(false);
          }}
        >
          <span>{t('affiliate.referralLink.deleteThisLink')}</span>
        </Button>
      </ZionModal>
      <ZionModal
        setIsOpen={setOpen}
        isOpen={open}
        minWidth="400px"
        maxWidth="400px"
        title={t('affiliate.referralLink.attention')}
        description={t('affiliate.referralLink.youAreGoingToRemove')}
      >
        <Box display="flex" gap={2}>
          <Button variant="contained" onClick={() => setOpen(false)}>
            {t('affiliate.referralLink.dontRemove')}
          </Button>
          <Button
            variant="text"
            color="error"
            onClick={() => {
              onDeleteAction(referralItem.id);
              setOpen(false);
            }}
          >
            {t('affiliate.referralLink.removeTheLink')}
          </Button>
        </Box>
      </ZionModal>
    </Box>
  );
};

export default ActionModal;
