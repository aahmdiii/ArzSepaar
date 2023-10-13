import {Outlet} from 'react-router-dom';

import Container from '@mui/material/Container';
import {Sidebar} from '@new-zion/theme-ui';

function App () {
  return (
    <>
      <Sidebar/>
      <Container>
        <Outlet/>
      </Container>
    </>
  );
}

export default App;
