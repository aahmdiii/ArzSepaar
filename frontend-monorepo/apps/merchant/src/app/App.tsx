import {Outlet} from 'react-router-dom';

import Container from '@mui/material/Container';
import {Footer} from '@new-zion/theme-ui';
import {Sidebar} from '@new-zion/theme-ui';
import {ZionMain} from './styled';

function App() {
  return (
    <>
      <Sidebar/>
      <ZionMain marginX={'auto'}>
        <Container sx={{maxWidth: 'unset !important'}}>
          <Outlet/>
        </Container>
        <Footer/>
      </ZionMain>
    </>
  );
}

export default App;
