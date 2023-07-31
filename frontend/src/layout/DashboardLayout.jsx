import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Outlet } from 'react-router-dom';
import { styled } from '@mui/material/styles';
import Header from './header';
import Nav from './nav';
import Footer from '../components/MainFooter';
import ActivityIndicator from '../components/LoadingPage';
import { shopsApi } from '../services/_shops';
import { setDefault, setShops } from '../redux/app.slice';

const StyledRoot = styled('div')({
  display: 'flex',
  minHeight: '100%',
  overflow: 'hidden',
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

export default function DashboardLayout() {
  const [open, setOpen] = useState(false);
  const dispatch = useDispatch();
  const { mutate: getShops, data: shops } = shopsApi.useGetShops();

  useEffect(() => {
    getShops();
  }, []);

  useEffect(() => {
    if (shops) {
      dispatch(setShops(shops.data.results));
      const defShop = shops.data.results.filter((i) => i.default === true)?.at(0);
      dispatch(setDefault(defShop));
    }
  }, [shops]);

  if (!shops) {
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
