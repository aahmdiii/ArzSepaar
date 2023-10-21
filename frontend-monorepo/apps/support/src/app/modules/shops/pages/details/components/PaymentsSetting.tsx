import {ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import LabeledValue from '@support/src/app/modules/shops/pages/details/components/LabelValue';

const PaymentsSetting = () => {
  return (
    <Box>
      <ZionBaseCard isImage={false} title="Payments settings" titleSize="largeBold">
        <Box padding="20px 20px 5px 20px">
          <LabeledValue label="Network fee optimization" value="Yes"/>
          <LabeledValue label="Payment markup" value="00%"/>
          <LabeledValue label="Payment covering" value="00%"/>
        </Box>
      </ZionBaseCard>
    </Box>
  );
}

export default PaymentsSetting;
