import React, {FC, useEffect, useState} from 'react';
import { ArzSepaarTab } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { listTabsItemTransactions } from '@merchant/app/modules/transactions/core/constant';
import Divider from '@mui/material/Divider';
import { useTranslation } from 'react-i18next';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import StyledContainer from '@merchant/app/modules/transactions/core/styled/top-main-container';

const Transactions: FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [url, setUrl] = useState<string>(location.pathname.split('/')[2]);
  const changeTab = (newValue: string) => {
    setUrl(newValue);
    navigate(`/transactions/${newValue}`);
  };
  useEffect(() => {
    if (location.pathname.split('/')[2])
      setUrl(location.pathname.split('/')[2])
    else setUrl('')
  }, [location.pathname]);
  return (
    <Box mt={2} mb={4}>
      <StyledContainer>
        <Box padding={3} display="flex" flexDirection="column" gap={1}>
          <Typography variant="xLarge">{t('global.Transactions')}</Typography>
          <Typography
            variant="smallMedium"
            color={(theme) =>
              (theme.palette.primary as ArzSepaarColor)['contrastText']
            }
          >
            {t('transactions.description')}
            <Typography
              variant="smallSemiBold"
              color={(theme) => (theme.palette.success as ArzSepaarColor)['400']}
            >
              &nbsp;{t('transactions.moreDescription')}
            </Typography>
          </Typography>
        </Box>
        <Box paddingLeft={2}>
          <ArzSepaarTab
            listTabsItem={listTabsItemTransactions}
            callback={(event) => changeTab(event) }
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
