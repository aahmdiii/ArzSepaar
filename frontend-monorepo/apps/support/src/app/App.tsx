import { Outlet } from 'react-router-dom';
import Container from '@mui/material/Container';
import { ZionMain } from '@support/core/style';
import Box from '@mui/material/Box';
import { Sidebar } from '@new-zion/theme-ui';
import { sidebarTop } from '@support/core/constant/Sidebar';


const App = () => {
  return (
    <>
      <Sidebar  sidebarTop={sidebarTop} />
      <ZionMain marginX={'auto'}>
        <Container sx={{ maxWidth: 'unset !important' }}>
          <Box
            display="flex"
            flexDirection="column"
            gap={4}
            sx={{ margin: { md: '30px 0', xs: '90px 0 0 0' } }}
          >
            <Outlet />
          </Box>
        </Container>
      </ZionMain>
    </>
  );
};

export default App;
