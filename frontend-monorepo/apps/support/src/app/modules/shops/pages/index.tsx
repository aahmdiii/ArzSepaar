import {FC} from 'react';
import {Outlet} from 'react-router-dom';
import Box from '@mui/material/Box';

const ShopContainer:FC<any> = () => {

  return (
    <>
      <Box>
        <Outlet />
      </Box>
    </>
  )
}

export default ShopContainer;
