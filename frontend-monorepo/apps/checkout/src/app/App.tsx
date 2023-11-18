import { Outlet } from 'react-router-dom';
import React, { useContext } from 'react';
import Box from '@mui/material/Box';
import { LoadingContext } from '@checkout/core/context/Loading';
import LoadingProcess from '@checkout/core/components/LodingProccess';
import { MainContainerApp } from '@checkout/app/styled';

const App = () => {
  const { loading } = useContext(LoadingContext);
  return (
    <MainContainerApp>
      <Outlet />
      <LoadingProcess open={loading} />
    </MainContainerApp>
  );
};

export default App;
