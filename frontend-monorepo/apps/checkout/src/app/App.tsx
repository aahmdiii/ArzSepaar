import { Outlet } from 'react-router-dom';
import React, { useContext } from 'react';
import Box from '@mui/material/Box';
import { LoadingContext } from '@checkout/core/context/Loading';
import Loading from '@checkout/core/components/loading';

const App = () => {
  const { loading } = useContext(LoadingContext);
  return (
    <Box width={'100%'}>
      <Outlet />
      <Loading open={loading} />
    </Box>
  );
};

export default App;
