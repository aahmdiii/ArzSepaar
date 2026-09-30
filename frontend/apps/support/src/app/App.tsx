import { Outlet } from 'react-router-dom';
import Container from '@mui/material/Container';
import { ArzSepaarMain } from '@support/core/style';
import Box from '@mui/material/Box';
import { Footer, Sidebar } from '@new-arzsepaar/theme-ui';
import { sidebarBottom, sidebarTop } from '@support/core/constant/Sidebar';
import { useState, useEffect } from 'react';
import { footerText } from '@support/core/constant/footer';
import { useProfileContext } from '@support/core/context/ProfileProvider';
import { INavItem } from '@support/core/models';

const App = () => {
  const [isMiniSidebar, setIsMiniSidebar] = useState(false);
  const [sidebarTopItems, setSidebarTopItems] = useState<INavItem[]>([]);

  const { profile } = useProfileContext();
  useEffect(() => {
    let updatedSidebarTop = [...sidebarTop];
    if (profile) {
      const listPermissions = Object.keys(profile.permissions);
      listPermissions.map((item) => {
        if (profile.permissions[item] === 'DISABLED') {
          updatedSidebarTop = updatedSidebarTop.filter(list => list.permissionField !== item)
        }
      })
    }
    setSidebarTopItems(updatedSidebarTop)
  }, [profile]);
  return (
    <>
      <Sidebar
        sidebarTop={sidebarTopItems}
        sidebarBottom={sidebarBottom}
        onChangeSize={() => setIsMiniSidebar(!isMiniSidebar)}
        logoutUrl={`${import.meta.env.VITE_AUTH}logout/`}
      />
      <ArzSepaarMain marginX={'auto'} isMiniSidebar={isMiniSidebar}>
        <Container sx={{ maxWidth: 'unset !important' }}>
          <Box
            display="flex"
            flexDirection="column"
            gap={4}
            sx={{ margin: { md: '30px 0', xs: '90px 0 0 0' } }}
          >
            <Outlet/>
          </Box>
        </Container>
        <Footer footerText={footerText}/>
      </ArzSepaarMain>
    </>
  );
};

export default App;
