import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { styled } from '@mui/material/styles';
import Header from './header';
import Nav from './nav';
import Footer from '../components/MainFooter';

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
