import { Outlet } from 'react-router-dom';
import Container from '@mui/material/Container';
import { ZionMain } from '@support/core/style';
import Box from '@mui/material/Box';
import { Sidebar } from '@new-zion/theme-ui';
import { sidebarTop } from '@support/core/constant/Sidebar';
import {useState} from 'react';


const App = () => {
  const [isMiniSidebar, setIsMiniSidebar] = useState(false);

  return (
    <>
      <Sidebar
        sidebarTop={sidebarTop}
        onChangeSize={()=>setIsMiniSidebar(!isMiniSidebar)}
        logoutUrl={`${import.meta.env.VITE_AUTH}logout/`}
      />
      <ZionMain marginX={'auto'} isMiniSidebar={isMiniSidebar}>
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
