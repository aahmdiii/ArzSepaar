import Box from '@mui/material/Box';
import Shop from './components/Shop';
import PaymentsSetting from './components/PaymentsSetting';
import Commission from './components/Commission';
import AutoConvert from './components/AutoConvert';
import Divider from '@mui/material/Divider';
import {Back} from '@new-zion/theme-ui';
const Details = () => {
  return (
    <Box>
      <Back link="/shops" />
      <Divider sx={{ marginBottom: '20px' }} />
      <Shop />
      <Box marginTop="20px">
        <PaymentsSetting />
      </Box>
      <Box marginTop="20px">
        <Commission />
      </Box>
      <Box marginTop="20px" marginBottom="40px">
        <AutoConvert />
      </Box>
    </Box>
  );
}

export default Details;
