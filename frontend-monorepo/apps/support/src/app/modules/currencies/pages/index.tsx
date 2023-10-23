import {Outlet} from 'react-router-dom';
import Box from '@mui/material/Box';

const CurrenciesContainer = () => {

  return (
    <Box>
      <Outlet />
    </Box>
  )
}

export default CurrenciesContainer;
