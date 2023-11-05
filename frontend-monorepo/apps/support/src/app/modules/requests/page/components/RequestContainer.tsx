import {Outlet, useLocation, useNavigate} from 'react-router-dom';
import {listTabsItem} from '../../core/constant';
import Divider from '@mui/material/Divider';
import React, {useState} from 'react';
import TabHeader from '../../core/component/TabHeader';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import StyledContainer from '../../core/styled/top-main-container';

const RequestContainer = () => {
  const location = useLocation();
  const [url, setUrl] = useState<string>(location.pathname.split('/')[2]);
  const navigate = useNavigate();
  const changeTab = (event: React.SyntheticEvent, newValue: string) => {
    setUrl(newValue);
    navigate(`/requests/${newValue}`);
  };
  return (
    <Box>
      <StyledContainer>
        <Box padding="20px">
          <Typography
            variant="xLarge"
            // @ts-ignore
            color={(theme) => (theme.palette.primary as ZionColor)['contrastText']}
          >
            Requests
          </Typography>
        </Box>
        <TabHeader listItemTab={listTabsItem} val={url} callback={changeTab}/>
        <Divider/>
      </StyledContainer>
      <Outlet/>
    </Box>
  );
}

export default RequestContainer;
