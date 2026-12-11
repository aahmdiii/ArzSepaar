import React, { FC } from 'react';
import { ArzSepaarBaseCard } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import { useTranslation } from 'react-i18next';
import {
  FilledInputCallBack,
  InputLabelCallBack,
} from '@merchant/app/modules/settings/pages/general/core/style';
import Skeleton from '@mui/material/Skeleton';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

export interface IHeaderSection {
  userName: string;
  editName: () => void;
  openModalCallbackUrl: () => void;
  callBackUrl: string;
  disableChange: boolean;
}

const HeaderSection: FC<IHeaderSection> = ({
  userName,
  editName,
  openModalCallbackUrl,
  callBackUrl,
  disableChange
}) => {
  const { t } = useTranslation();
  return (
    <ArzSepaarBaseCard
      title={t('settings.general.shopSetting')}
      description={t('settings.general.shopSettingDescription')}
      isLine
      opacity="0.6"
    >
      <Box padding={3} display="flex" flexDirection="column">
        <Box display="flex" flexDirection="column">
          <Typography variant="largeBold">{t('global.shopName')}</Typography>
          <Typography
            variant="smallMedium"
            color={(theme) =>
              (theme.palette.primary as ArzSepaarColor)['contrastText']
            }
            sx={{ opacity: '0.6' }}
          >
            {t('settings.general.shopNameDescription')}
          </Typography>
        </Box>
        <Box mt={2}>
          <Typography variant="xLarge" color="success.main">
            {userName != undefined ? userName : <Skeleton />}
          </Typography>
        </Box>
        <Box>
          <Button
            variant="text"
            disableRipple
            size="small"
            sx={{ display: 'block', textAlign: 'start' }}
            onClick={editName}
            disabled={disableChange}
          >
            {t('global.edit')}
          </Button>
        </Box>
        <Box mt={2} display="flex" flexDirection="column">
          <Typography variant="largeBold">
            {t('settings.general.callBackUrl')}
          </Typography>
          <Typography
            variant="smallMedium"
            color={(theme) =>
              (theme.palette.primary as ArzSepaarColor)['contrastText']
            }
            sx={{ opacity: '0.6' }}
          >
            {t('settings.general.callBackUrlDescription')}
          </Typography>
          <Box width={{ lg: '60%', xs: '100%' }} mt={2}>
            <FormControl fullWidth variant="filled">
              <InputLabelCallBack variant="filled" shrink={true}>
                {t('settings.general.callBackUrl')}
              </InputLabelCallBack>
              <FilledInputCallBack
                disabled
                disableUnderline={true}
                placeholder=""
                value={callBackUrl}
              />
            </FormControl>
          </Box>
          <Box mt={1}>
            <Button
              variant="text"
              disableRipple
              size="small"
              sx={{ display: 'block', textAlign: 'start' }}
              onClick={openModalCallbackUrl}
              disabled={disableChange}
            >
              {t('global.edit')}
            </Button>
          </Box>
        </Box>
      </Box>
    </ArzSepaarBaseCard>
  );
};
export default HeaderSection;
