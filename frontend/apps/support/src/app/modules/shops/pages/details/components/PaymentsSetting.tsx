import {FC} from 'react';
import {ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import LabelValue from '../../../../../../core/components/label-value';
import {IPaymentList} from '../../../core/model';

type PaymentProps = {
  dataPayment: IPaymentList;
}
const PaymentsSetting: FC<PaymentProps> = ({dataPayment}) => {
  const title: Record<string, string> = {
    'underpaid_threshold': 'Payment covering',
    'overpaid_threshold': 'Payment markup',
  }
  return (
    <ZionBaseCard title="Payments settings" titleSize="largeBold">
      <Box padding="20px">
        {Object.keys(title).map((key) => {
          return (
            <LabelValue key={key} label={title[key]} value={dataPayment[key as keyof typeof dataPayment]}/>
          )
        }
        )}
      </Box>
    </ZionBaseCard>
  )
}

export default PaymentsSetting;
