import {FC} from 'react';
import Box from '@mui/material/Box';
import {WidgetCard} from '@new-zion/theme-ui';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import SvgIcon from '@mui/material/SvgIcon';
import ArrowRight from '@new-zion/assets/svg/arrow-right.svg';
import {useNavigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';


const TopSummary:FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  return (
    <>
      <Box display="flex" gap={4} mt={3} flexDirection={{lg: 'row', xs: 'column'}}>
        <Box width={{ lg: 1 / 2, xs: '100%' }}>
          <WidgetCard title={t('affiliate.dashboard.availableWithdrawal')}>
            <Box display="flex" flexDirection="column">
              <Typography variant="xLarge">
                0$
              </Typography>
              <Box>
                <Button size="small" variant="outlined" onClick={() => navigate('/affiliate/withdrawal')}>
                  {t('global.withdrawal')}
                  <SvgIcon sx={{ width: '15px', height: '18px', ml: '4px' }}>
                    <ArrowRight />
                  </SvgIcon>
                </Button>
              </Box>
            </Box>
          </WidgetCard>
        </Box>
        <Box width={{ lg: 1 / 2, xs: '100%' }}>
          <WidgetCard title="Referral link">
            <Box display="flex" flexDirection="column">
              <Typography variant="large" color="GrayText">
                {t('affiliate.dashboard.linkNotFound')}
              </Typography>
              <Box mt={1}>
                <Button size="small" variant="outlined">
                  {t('affiliate.dashboard.tools')}
                  <SvgIcon sx={{ width: '15px', height: '18px', ml: '4px' }}>
                    <ArrowRight />
                  </SvgIcon>
                </Button>
              </Box>
            </Box>
          </WidgetCard>
        </Box>
      </Box>
    </>
  )
}

export default TopSummary;
