import React, { FC, useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import SummaryWidget from './components/SummaryWidget';
import Box from '@mui/material/Box';
import { ArzSepaarTab } from '@new-arzsepaar/theme-ui';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import { useTranslation } from 'react-i18next';
import { tabTableReferral } from './core/constant';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import StyledContainer from '@merchant/app/modules/affiliate/core/styled/top-main-container';

const Dashboard: FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [url, setUrl] = useState<string>('');
  const { t } = useTranslation();
  const changeTab = (newValue: string) => {
    setUrl(newValue);
    navigate(`/affiliate/${newValue}`);
  };

  useEffect(() => {
      if (location.pathname.split('/')[2]) setUrl(location.pathname.split('/')[2])
  }, []);

  return (
    <>
      <SummaryWidget />
      <StyledContainer>
        <Box>
          <Box padding={3} display="flex" flexDirection="column">
            <Typography variant="xLarge">
              {t('affiliate.dashboard.statistics')}
            </Typography>
            <Typography
              variant="smallMedium"
              color={(theme) =>
                (theme.palette.primary as ArzSepaarColor)['contrastText']
              }
            >
              {t('affiliate.dashboard.descriptionTable')}
              <Typography
                variant="smallSemiBold"
                color={(theme) => (theme.palette.success as ArzSepaarColor)['400']}
              >
                &nbsp;{t('affiliate.dashboard.reedMore')}
              </Typography>
            </Typography>
          </Box>
          <Box paddingLeft={1}>
            <ArzSepaarTab
              listTabsItem={tabTableReferral}
              callback={(event) => changeTab(event)}
              value={url}
            />
          </Box>
          <Divider />
        </Box>
      </StyledContainer>
      <Outlet />
    </>
  );
};

export default Dashboard;
