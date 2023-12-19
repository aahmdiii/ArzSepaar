import { Outlet } from 'react-router-dom';
import React, { useContext } from 'react';
import { LoadingContext } from '@checkout/core/context/Loading';
import { MainContainerApp } from '@checkout/app/styled';
import LoadingProcess from '@checkout/core/components/LodingProccess';

const App = () => {
  const { loading } = useContext(LoadingContext);
  return (
    <MainContainerApp>
      <Outlet />
      {/*<LoadingProcess open={loading} />*/}
    </MainContainerApp>
  );
};

export default App;
