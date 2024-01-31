import {Outlet} from 'react-router-dom';
import React from 'react';
import {MainContainerApp} from '@embeds/app/styled';

const App = () => {
  return (
    <MainContainerApp>
      <Outlet />
    </MainContainerApp>
  );
};

export default App;
