import React, { FC, useState } from 'react';
import { ZionTab } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { listTabsItemTransactions } from '@merchant/app/modules/transactions/core/constant';
import Divider from '@mui/material/Divider';
import { useTranslation } from 'react-i18next';
import { ZionColor } from '@mui/material/styles/createPalette';
import StyledContainer from '@merchant/app/modules/transactions/core/styled/top-main-container';

const Transactions: FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [url, setUrl] = useState<string>(location.pathname.split('/')[2]);
  const changeTab = (event: React.SyntheticEvent, newValue: string) => {
    setUrl(newValue);
    navigate(`/transactions/${newValue}`);
  };
  return (
    <Box mt={2} mb={4}>
      <StyledContainer>
        <Box padding={3} display="flex" flexDirection="column" gap={1}>
          <Typography variant="xLarge">{t('transactions.title')}</Typography>
          <Typography
            variant="smallMedium"
            color={(theme) =>
              (theme.palette.primary as ZionColor)['contrastText']
            }
          >
            {t('transactions.description')}
            <Typography
              variant="smallSemiBold"
              color={(theme) => (theme.palette.success as ZionColor)['400']}
            >
              &nbsp;{t('transactions.moreDescription')}
            </Typography>
          </Typography>
        </Box>
        <Box paddingLeft={2}>
          <ZionTab
            listTabsItem={listTabsItemTransactions}
            callback={changeTab}
            value={url}
          />
        </Box>
        <Divider />
      </StyledContainer>
      <Outlet />
    </Box>
  );
};

export default Transactions;
