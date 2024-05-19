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
import {IPaymentData} from '@support/core/components/label-value/model';

const DetailsPayment = () => {
  const [dataPayment, setDataPayment] = useState<IPaymentData>({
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
    deposit_kyt_score: '',
    network_explorer_url: '',
    outcome_equivalent_amount: ''
  });
  const location = useLocation();
  const { mutate: getPayment, isLoading: paymentLoading } = useMutation(requestApi.usePaymentWithId);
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
            deposit_kyt_score: '',
            network_explorer_url: '',
            outcome_equivalent_amount: '',
          };
          data.created_at = moment(
            new Date(data.created_at).toISOString()
          ).format('D MMM YYYY, hh:mma');
          listPayment.reference = data.reference;
          listPayment.amount = `${Separator(data.amount)} ${data.currency}`;
          listPayment.order_id = data.order_id ? data.order_id : '-';
          listPayment.order_description = data.order_description
            ? data.order_description
            : '-';
          listPayment.shop_name = data.shop_name ? data.shop_name : '-';
          listPayment.owner_email = data.owner_email ? data.owner_email : '-';
          listPayment.type = data.type;
          listPayment.status = data.status;
          listPayment.shop = data.shop;
          listPayment.address = data.address && (
            <a style={{color: 'inherit'}} href={`${data.network_explorer_url}/${data.address}/`} target="_blank">{data.address}</a>);
          listPayment.received_amount = data.received_amount
            ? `${Separator(data.received_amount)} ${data.currency}`
            : '-';
          listPayment.outcome_amount = `${Separator(data.outcome_amount)} ${data.currency}`;
          listPayment.fixed_rate = data.fixed_rate ? 'Enable' : 'disable';
          listPayment.fee_paid_by_user = data.fee_paid_by_user
            ? 'Enable'
            : 'disable';
          listPayment.commission = data.commission ? `${Separator(data.commission)} ${data.currency}` : '-';
          listPayment.commission_paid_by_user = data.commission_paid_by_user
            ? 'Enable'
            : 'disable';
          listPayment.rate = data.rate ? Separator(data.rate) : '-';
          listPayment.created_at = data.created_at;
          listPayment.invoice_reference = data.invoice_reference
            ? data.invoice_reference
            : '-';
          listPayment.invoice_amount = data.invoice_amount
            ? `${Separator(data.invoice_amount)} ${data.invoice_currency}`
            : '-';
          listPayment.outcome_equivalent_amount = data.outcome_equivalent_amount
            ? `${Separator(data.outcome_equivalent_amount)} ${data.invoice_currency}`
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
    invoice_reference: 'Invoice reference',
    invoice_amount: 'Invoice amount',
    outcome_equivalent_amount: 'Outcome equivalent amount',
    amount: 'Amount',
    received_amount: 'Received amount',
    outcome_amount: 'Outcome amount',
    commission: 'Commission',
    rate: 'Rate',
    fee_paid_by_user: 'Fee paid by user',
    commission_paid_by_user: 'Commission paid by user',
    fixed_rate: 'Fixed rate',
    order_id: 'Order id',
    order_description: 'Order description',
    shop_name: 'Shop name',
    shop: 'Shop id',
    owner_email: 'Owner email',
    type: 'Type',
    status: 'Status',
    address: 'Address',
    deposit_hash: 'Deposit hash',
    created_at: 'Created at',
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
                isLoading={paymentLoading}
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
