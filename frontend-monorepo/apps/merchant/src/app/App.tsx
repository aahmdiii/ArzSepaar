import {Outlet} from 'react-router-dom';
import Container from '@mui/material/Container';
import {Footer, Sidebar} from '@new-zion/theme-ui';
import {ZionMain} from './styled';
import Box from '@mui/material/Box';
import {sidebarBottom, sidebarTop} from '@merchant/src/core/constant/sidebar';
function App () {
  return (
    <>
      <Sidebar sidebarBottom={sidebarBottom} sidebarTop={sidebarTop}/>
      <ZionMain marginX={'auto'}>
        <Container sx={{maxWidth: 'unset !important'}}>
          <Box  display="flex" flexDirection="column" gap={4} sx={{ margin: { md: '0', xs: '90px 0 0 0' } }}>
            <Outlet/>
          </Box>
        </Container>
        <Footer/>
      </ZionMain>
    </>
  );
}

export default App;
