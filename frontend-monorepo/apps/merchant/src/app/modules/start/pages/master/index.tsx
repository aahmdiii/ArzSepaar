import Welcome from '@merchant/app/modules/start/pages/master/components/Welcome';
import Bound from '@merchant/app/modules/start/pages/master/components/Bound';
import AcceptPayment from '@merchant/app/modules/start/pages/master/components/AcceptPayment';
import ContactUs from '@merchant/app/modules/start/pages/master/components/ContactUs';
import Stack from '@mui/material/Stack';
import About from '@merchant/app/modules/start/pages/master/components/About';
import {StartContainer} from '@merchant/app/modules/start/core/style/master';

const MasterStart = () => {
  return (
    <StartContainer>
      <Stack padding={'30px'} gap={'20px'}>
        <Welcome />
        <Bound />
        <AcceptPayment />
        <ContactUs />
        <About />
      </Stack>
    </StartContainer>
  );
};

export default MasterStart;
