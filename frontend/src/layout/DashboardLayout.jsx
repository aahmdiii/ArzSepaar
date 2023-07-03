import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
// @mui
import { styled } from '@mui/material/styles';
//
import { useDispatch } from 'react-redux';
import Header from './header';
import Nav from './nav';
import Footer from '../components/MainFooter';
import { getShops } from '../apis';
import { setDefault, setShops } from '../redux/app.slice';
import ActivityIndicator from '../components/LoadingPage';

// ----------------------------------------------------------------------
// const APP_BAR_MOBILE = 64;
// const APP_BAR_DESKTOP = 92;

const StyledRoot = styled('div')({
  display: 'flex',
  minHeight: '100%',
  overflow: 'hidden',
  fontFamily: 'Montserrat, -apple-system, BlinkMacSystemFont, \'Segoe UI\', \'Roboto\', \'Oxygen\', \'Ubuntu\', \'Cantarell\', \'Fira Sans\', \'Droid Sans\', \'Helvetica Neue\', sans-serif;',
});

const Main = styled('div')(() => ({
  flexGrow: 2,
  overflow: 'auto',
  minHeight: '100vh',
  backgroundColor: '#fafaf9',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
}));

const SpaceMain = styled('div')(({ theme }) => ({
  padding: theme.spacing(4),
  paddingTop: theme.spacing(10),
  [theme.breakpoints.up('lg')]: {
    paddingLeft: theme.spacing(6),
    paddingRight: theme.spacing(6),
    paddingTop: theme.spacing(3),
  },
}));

// ----------------------------------------------------------------------

export default function DashboardLayout() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  const getAllShops = () => {
    getShops().then((res) => {
      dispatch(setShops(res.data.results));
      const defShop = res.data.results.filter((i) => i.default === true)?.at(0);
      dispatch(setDefault(defShop));
      setLoading(false);
    });
  };

  useEffect(() => {
    getAllShops();
  });

  if (loading) {
    return <ActivityIndicator />;
  }

  return (
    <StyledRoot>
      <Header onOpenNav={() => setOpen(true)} />

      <Nav openNav={open} onCloseNav={() => setOpen(false)} />

      <Main>
        <SpaceMain>
          <Outlet />
        </SpaceMain>
        <Footer />
      </Main>
    </StyledRoot>
  );
}
