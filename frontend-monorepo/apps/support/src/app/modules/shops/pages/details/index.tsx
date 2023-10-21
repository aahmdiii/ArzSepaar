import Box from '@mui/material/Box';
import Shop from '@support/src/app/modules/shops/pages/details/components/Shop';
import PaymentsSetting from '@support/src/app/modules/shops/pages/details/components/PaymentsSetting';
import Commission from '@support/src/app/modules/shops/pages/details/components/Commission';
import AutoConvert from '@support/src/app/modules/shops/pages/details/components/AutoConvert';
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
