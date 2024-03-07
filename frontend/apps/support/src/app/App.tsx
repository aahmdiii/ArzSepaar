import { Outlet } from 'react-router-dom';
import Container from '@mui/material/Container';
import { ZionMain } from '@support/core/style';
import Box from '@mui/material/Box';
import { Footer, Sidebar } from '@new-zion/theme-ui';
import { sidebarBottom, sidebarTop } from '@support/core/constant/Sidebar';
import { useState } from 'react';
import { footerText } from '@support/core/constant/footer';

const App = () => {
  const [isMiniSidebar, setIsMiniSidebar] = useState(false);
  return (
    <>
      <Sidebar
        sidebarTop={sidebarTop}
        sidebarBottom={sidebarBottom}
        onChangeSize={() => setIsMiniSidebar(!isMiniSidebar)}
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
        <Footer footerText={footerText} />
      </ZionMain>
    </>
  );
};

export default App;
