import React, { FC, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import HeaderSection from './components/HeaderSection';
import SummaryWidget from './components/SummaryWidget';
import FooterDashboard from './components/FooterDashboard';
import Box from '@mui/material/Box';
import { MainContainer, ZionTab } from '@new-zion/theme-ui';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import { useTranslation } from 'react-i18next';
import { tabTableReferral } from './core/constant';
import { ZionColor } from '@mui/material/styles/createPalette';
import StyledContainer from '@merchant/app/modules/affiliate/core/styled/top-main-container';

const Dashboard: FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [url, setUrl] = useState<string>(location.pathname.split('/')[3]);
  const { t } = useTranslation();
  const changeTab = (event: React.SyntheticEvent, newValue: string) => {
    setUrl(newValue);
    navigate(`/affiliate/dashboard/${newValue}`);
  };

  return (
    <>
      <HeaderSection />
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
                (theme.palette.primary as ZionColor)['contrastText']
              }
            >
              {t('affiliate.dashboard.descriptionTable')}
              <Typography
                variant="smallSemiBold"
                color={(theme) => (theme.palette.success as ZionColor)['400']}
              >
                {t('affiliate.dashboard.moreDescription')}
              </Typography>
            </Typography>
          </Box>
          <Box paddingLeft={1}>
            <ZionTab
              listTabsItem={tabTableReferral}
              callback={changeTab}
              value={url}
            />
          </Box>
          <Divider />
        </Box>
      </StyledContainer>
      <Outlet />
      <FooterDashboard />
    </>
  );
};

export default Dashboard;
