import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { requestApi } from '../../../../core/service';
import moment from 'moment';
import Box from '@mui/material/Box';
import { Back, ZionBaseCard, Separator } from '@new-zion/theme-ui';
import LabelValue from '../../../../../../../core/components/label-value';
import Button from '@mui/material/Button';
import { toast } from 'react-toastify';
import { CircularProgress } from '@mui/material';
import Typography from '@mui/material/Typography';

const DetailsPayment = () => {
  const [dataPayment, setDataPayment] = useState({
    reference: '',
    amount: '',
    order_id: '',
    order_description: '',
    type: '',
    status: '',
    address: '',
    currency: '',
    received_amount: '',
    outcome_amount: '',
    fixed_rate: '',
    fee_paid_by_user: '',
    commission: '',
    commission_paid_by_user: '',
    rate: '',
    invoice_reference: '',
    invoice_currency: '',
    invoice_amount: '',
    deposit_hash: '',
    owner_email: '',
    shop_name: '',
    shop: '',
    deposit_kyt_score: ''
  });
  const location = useLocation();
  const { mutate: getPayment } = useMutation(requestApi.usePaymentWithId);
  const { mutate: postTroubleshoot, isLoading } = useMutation(requestApi.useTroubleshoot);
  const id = location.pathname.split('/')[3];
  const troubleshoot = () => {
    postTroubleshoot({id},{
      onSuccess: ({data}) => {
        toast.success('Troubleshoot request has sent')
      }
    });
  }

  useEffect(() => {
    getPayment(
      { id },
      {
        onSuccess: ({ data }) => {
          const listPayment = {
            reference: '',
            amount: '',
            order_id: '',
            order_description: '',
            type: '',
            status: '',
            address: '',
            currency: '',
            received_amount: '',
            outcome_amount: '',
            fixed_rate: '',
            fee_paid_by_user: '',
            commission: '',
            commission_paid_by_user: '',
            rate: '',
            invoice_reference: '',
            invoice_currency: '',
            invoice_amount: '',
            deposit_hash: '',
            created_at: '',
            owner_email: '',
            shop_name: '',
            shop: '',
            deposit_kyt_score: ''
          };
          data.created_at = moment(
            new Date(data.created_at).toISOString()
          ).format('D MMM YYYY, hh:mma');
          listPayment.reference = data.reference;
          listPayment.amount = Separator(data.amount);
          listPayment.currency = data.currency;
          listPayment.order_id = data.order_id ? data.order_id : '-';
          listPayment.order_description = data.order_description
            ? data.order_description
            : '-';
          listPayment.shop_name = data.shop_name ? data.shop_name : '-';
          listPayment.owner_email = data.owner_email ? data.owner_email : '-';
          listPayment.type = data.type;
          listPayment.status = data.status;
          listPayment.shop = data.shop;
          listPayment.address = data.address ? data.address : '-';
          listPayment.received_amount = data.received_amount
            ? Separator(data.received_amount)
            : '-';
          listPayment.outcome_amount = Separator(data.outcome_amount);
          listPayment.fixed_rate = data.fixed_rate ? 'Enable' : 'disable';
          listPayment.fee_paid_by_user = data.fee_paid_by_user
            ? 'Enable'
            : 'disable';
          listPayment.commission = data.commission ? 'Enable' : 'disable';
          listPayment.commission_paid_by_user = data.commission_paid_by_user
            ? 'Enable'
            : 'disable';
          listPayment.rate = data.rate ? Separator(data.rate) : '-';
          listPayment.created_at = data.created_at;
          listPayment.invoice_reference = data.invoice_reference
            ? data.invoice_reference
            : '-';
          listPayment.invoice_currency = data.invoice_currency
            ? data.invoice_currency
            : '-';
          listPayment.invoice_amount = data.invoice_amount
            ? data.invoice_amount
            : '-';
          listPayment.deposit_hash = data.deposit_hash
            ? data.deposit_hash
            : '-';
          listPayment.deposit_kyt_score = data.deposit_kyt_score
            ? data.deposit_kyt_score
            : '-';
          setDataPayment(listPayment);
        },
      }
    );
  }, []);

  const title: Record<string, string> = {
    reference: 'Reference',
    currency: 'Currency',
    amount: 'Amount',
    order_id: 'Order id',
    order_description: 'Order description',
    shop_name: 'Shop name',
    owner_email: 'Owner email',
    shop: 'Shop id',
    type: 'Type',
    status: 'Status',
    address: 'Address',
    created_at: 'Created at',
    received_amount: 'Received amount',
    outcome_amount: 'Outcome amount',
    fixed_rate: 'Fixed rate',
    fee_paid_by_user: 'Fee paid by user',
    commission: 'Commission',
    commission_paid_by_user: 'Commission paid by user',
    rate: 'Rate',
    invoice_reference: 'Invoice reference',
    invoice_currency: 'Invoice currency',
    invoice_amount: 'Invoice amount',
    deposit_hash: 'Deposit hash',
    deposit_kyt_score: 'KYT score'
  };
  return (
    <Box>
      <Back link={-1} />
      <ZionBaseCard title="Payments" titleSize="largeBold">
        <Box padding="20px">
          {Object.keys(title).map((key) => {
            return (
              <LabelValue
                key={key}
                label={title[key]}
                value={dataPayment[key as keyof typeof dataPayment]}
              />
            );
          })}
        </Box>
        <Box padding="0 20px 20px 20px">
          <Button sx={{marginTop: 0}} onClick={()=>troubleshoot()} variant="contained">
            {
              isLoading ? (
                <CircularProgress color="inherit" size={25} />
              ) : <Typography variant="xxSmallMedium"> Troubleshoot </Typography>
            }
          </Button>
        </Box>
      </ZionBaseCard>
    </Box>
  );
};

export default DetailsPayment;
