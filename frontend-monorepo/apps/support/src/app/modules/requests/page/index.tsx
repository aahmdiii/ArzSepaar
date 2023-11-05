import {Outlet} from 'react-router-dom';
import Box from '@mui/material/Box';

const MainContainer = () => {

  return (
    <Box>
      <Outlet/>
    </Box>
  )
}

export default MainContainer;
