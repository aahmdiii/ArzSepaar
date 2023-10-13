import {Outlet} from 'react-router-dom';

import Container from '@mui/material/Container';
import {Footer} from '@new-zion/theme-ui';
import {Sidebar} from '@new-zion/theme-ui';

function App () {
  return (
    <>
      <Sidebar/>
      <Container>
        <Outlet/>
        <Footer/>
      </Container>
    </>
  );
}

export default App;
