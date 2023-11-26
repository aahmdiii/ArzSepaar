import { Outlet } from 'react-router-dom';
import React, { useContext } from 'react';
import { LoadingContext } from '@checkout/core/context/Loading';
import { MainContainerApp } from '@checkout/app/styled';
import LoadingPage from '@checkout/core/components/LoadingPage';

const App = () => {
  const { loading } = useContext(LoadingContext);
  return (
    <MainContainerApp>
      <Outlet />
      <LoadingPage open={loading} />
    </MainContainerApp>
  );
};

export default App;
