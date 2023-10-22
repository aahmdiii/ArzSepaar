import {Outlet} from 'react-router-dom';
import Box from '@mui/material/Box';

const TransactionContainer = () => {

  return (
    <Box>
      <Outlet />
    </Box>
  )
}

export default TransactionContainer;
