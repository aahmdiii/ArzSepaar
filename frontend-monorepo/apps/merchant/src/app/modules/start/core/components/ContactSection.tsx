import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import SvgIcon from '@mui/material/SvgIcon';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import {otherOptions} from '@merchant/src/core/constant/Start';
import {IconSocialBox} from '@merchant/src/app/modules/start/core/style';
import {ZionBaseCard} from '@new-zion/theme-ui';
import {FC} from 'react';
import {useTranslation} from 'react-i18next';


export const ContactSection:FC = () => {
  const { t } = useTranslation();
  return (
    <>
      <ZionBaseCard title="start.contactUs" description="start.contactUsDescription" isImage={false}>
        <Box display="flex" gap={3} sx={{ flexDirection: { lg: 'row', xs: 'column' } }}>
          <Box sx={{ width: { lg: '60%', xs: '100%' } }}>
            <Box mb={2}>
              <Typography variant="xMedium">
                {t('start.sendRequest')}
              </Typography>
            </Box>
            <Box display="flex" flexDirection="column" gap={2}>
              <TextField placeholder={t('global.yourName')}/>
              <TextField placeholder={t('global.phoneNumber')}/>
            </Box>
            <Box>
              <Button variant="contained" disabled size="large">{t('global.send')}</Button>
            </Box>
          </Box>
          <Divider orientation="vertical" variant="middle" flexItem sx={{ display: { lg: 'block', xs: 'none' } }}/>
          <Divider  sx={{ display: { lg: 'none', xs: 'block' } }}/>
          <Box>
            <Box mb={2}>
              <Typography variant="xMedium">
                {t('start.otherOptions')}
              </Typography>
            </Box>
            <Box display="flex" flexDirection="column" gap={1}>
              {otherOptions.map((item) => (
                <Box display="flex" alignItems="center" gap={1}>
                  <IconSocialBox>
                    <SvgIcon sx={{
                      width: '20px',
                      height: '20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {item.icon}
                    </SvgIcon>
                  </IconSocialBox>
                  <Box>
                    <Typography variant="smallMediumSemiBold">
                      {item.title}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      </ZionBaseCard>
    </>
  )
}
