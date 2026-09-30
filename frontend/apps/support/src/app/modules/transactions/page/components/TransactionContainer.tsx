import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { listTabsItem } from '../../core/constant';
import Divider from '@mui/material/Divider';
import React, {useEffect, useState} from 'react';
import TabHeader from '../../core/component/TabHeader';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import StyledContainer from '../../core/styled/top-main-container';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

const TransactionContainer = () => {
  const location = useLocation();
  const [url, setUrl] = useState<string>(location.pathname.split('/')[2]);
  const navigate = useNavigate();
  const changeTab = (newValue: string) => {
    setUrl(newValue);
    navigate(`/transactions/${newValue}`);
  };

  useEffect(() => {
    setUrl(location.pathname.split('/')[2])
    if (location.pathname.split('/')[2])
      setUrl(location.pathname.split('/')[2])
    else setUrl('')
  }, [location.pathname]);  return (
    <Box>
      <StyledContainer>
        <Box padding="20px">
          <Typography
            variant="xLarge"
            color={(theme) =>
              (theme.palette.primary as ArzSepaarColor)['contrastText']
            }
          >
            Transactions
          </Typography>
        </Box>
        <TabHeader
          listItemTab={listTabsItem}
          val={url}
          callback={(event) => changeTab(event)}
        />
        <Divider />
      </StyledContainer>
      <Outlet />
    </Box>
  );
};

export default TransactionContainer;
