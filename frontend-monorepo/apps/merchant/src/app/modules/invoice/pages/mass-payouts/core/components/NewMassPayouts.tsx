import React, {FC} from 'react';
import Box from '@mui/material/Box';
import SvgIcon from '@mui/material/SvgIcon';
import ArrowLeft from '@new-zion/assets/svg/arrow-left.svg';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import {ZionBaseCard, ZionCheckbox, ZionSelect} from '@new-zion/theme-ui';
import TextField from '@mui/material/TextField';
import {payCurrency} from '@merchant/src/app/modules/invoice/pages/subscribtion/core/constant';
import Button from '@mui/material/Button';
import {useNavigate} from 'react-router-dom';
import WarningContainer from '../../../../../../../../../../libs/theme/ui/src/lib/warning-container';
import {ZionColor} from '@mui/material/styles/createPalette';
import {useTranslation} from 'react-i18next';


const NewMassPayouts:FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  return (
    <Box mt={3} mb={5}>
      <Box display="flex" pb={2} sx={{ cursor: 'pointer' }} onClick={() => navigate('/invoice-tools/mass-payouts')}>
        <SvgIcon>
          <ArrowLeft />
        </SvgIcon>
        <Typography variant="largeBold">
          {t('analytics.massPayouts.title')}
        </Typography>
      </Box>
      <Divider />
      <Box mt={2}>
        <ZionBaseCard
          title="analytics.massPayouts.newMass"
          description="analytics.massPayouts.newMassDescribe"
          moreDescription={t('analytics.massPayouts.newMassMoreDescription')}
          isLine={false}
        >
          <Box p={3}>
            <WarningContainer>
              <Box display="flex" flexDirection="column">
                <Typography variant="xLarge">
                  {t('global.important')}
                </Typography>
                <Typography
                  variant="medium"
                >
                  {t('analytics.massPayouts.importantDescribe')}
                  <Typography
                    variant="smallSemiBold"
                    color={(theme) => (theme.palette.success as ZionColor)['400']}
                  >
                    &nbsp;
                    support@zion.ae
                  </Typography>
                </Typography>
              </Box>
            </WarningContainer>
            <Box mt={2} display="flex" flexDirection="column">
              <Typography variant="smallSemiBold">
                {t('analytics.massPayouts.noticeDescription')}
              </Typography>
              <Box>
                <Button variant="outlined" size="small">
                  {t('analytics.massPayouts.downloadTemplate')}
                </Button>
              </Box>
            </Box>
            <Box mt={2} display="flex" flexDirection="column">
              <Typography variant="xLarge">
                {t('analytics.massPayouts.uploadCv')}
              </Typography>
              <Box>
                <Button variant="outlined">
                  {t('analytics.massPayouts.upload')}
                </Button>
              </Box>
            </Box>
            <Box display="flex" gap={2} mt={4}>
              <Button variant="contained" disabled>
                {t('analytics.massPayouts.process')}
              </Button>
              <Button variant="text" onClick={() => navigate('/invoice-tools/mass-payouts')}>
                {t('global.cancel')}
              </Button>
            </Box>
          </Box>
        </ZionBaseCard>
      </Box>
    </Box>
  )
}

export default NewMassPayouts;
