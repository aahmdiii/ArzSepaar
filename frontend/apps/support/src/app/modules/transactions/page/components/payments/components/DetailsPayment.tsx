import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { requestApi } from '../../../../core/service';
import moment from 'moment';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import { Back, ZionBaseCard, Separator, ZionSelect, ZionModal } from '@new-zion/theme-ui';
import LabelValue from '../../../../../../../core/components/label-value';
import Button from '@mui/material/Button';
import { toast } from 'react-toastify';
import { CircularProgress } from '@mui/material';
import Typography from '@mui/material/Typography';
import {IPaymentData, ITime} from '@support/core/components/label-value/model';
import ProssessStepper from '@support/app/modules/transactions/page/components/payments/components/Stepper';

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
  const [times, setTimes] = useState<ITime[]>([]);
  const [currencies, setCurrencies] = useState([]);
  const location = useLocation();
  const { mutate: getPayment,data, isLoading: paymentLoading } = useMutation(requestApi.usePaymentWithId);
  const { mutate: getCurrencies,data: dataCurrencies, isLoading: loadingGetCurrencies  } = useMutation(requestApi.useGetCurrency);
  const { mutate: postTroubleshoot, isLoading } = useMutation(requestApi.useTroubleshoot);
  const { mutate: changeCurrencies, isLoading: isLoadingChangeCurrencies } = useMutation(requestApi.useChangeCurrency);
  const id = location.pathname.split('/')[3];
  const troubleshoot = () => {
    postTroubleshoot({id},{
      onSuccess: ({data}) => {
        toast.success('Troubleshoot request has sent')
      }
    });
  }

  const [selectOption, setSelectOption] = useState<object[]>([]);
  const [isOpenModalOfCurrencyChange, setIsOpenModalOfCurrencyChange] = useState(false);
  const [coinSelect, setCoinSelect] = useState('');

  useEffect(() => {
    setCoinSelect(dataCurrencies?.data.results[0].name);
    dataCurrencies?.data.results.map((item:any) => {
      setSelectOption(prevState => [
        ...prevState,
        {
          label: item.name,
          value: item.name
        }
      ])
    })
  }, [dataCurrencies])

  const getPaymentList = () => {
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

          const listTime = [];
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
          listPayment.created_at = moment(
            new Date(data.created_at).toISOString()
          ).format('D MMM YYYY, hh:mma');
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
          listTime.push({ label: 'Created', value: data.created_at });
          listTime.push({ label: 'Confirmed', value: data.confirmed_at });
          listTime.push({ label: 'Rejected', value: data.rejected_at });
          listTime.push({ label: 'Overpaid', value: data.overpaid_at });
          listTime.push({ label: 'Underpaid', value: data.underpaid_at });
          listTime.push({ label: 'Multiple', value: data.multiple_at });
          listTime.push({ label: 'Delayed', value: data.delayed_at });
          listTime.push({ label: 'Resolved', value: data.resolved_at });
          listTime.push({ label: 'Manual collected', value: data.manual_collected_at });
          listTime.push({ label: 'Reclaimed', value: data.reclaimed_at });
          listTime.push({ label: 'Collected', value: data.collected_at });
          listTime.push({ label: 'Delegated', value: data.delegated_at });
          listTime.push({ label: 'Deposited', value: data.deposited_at });
          setTimes(listTime);
        },
      }
    );
  }

  const changeCurrency = () => {
    changeCurrencies({id, body: {
        currency: coinSelect
      }},{
      onSuccess: ({data}) => {
        toast.success('Change request has sent');
        getPaymentList();
        setIsOpenModalOfCurrencyChange(false);
      }
    });
  }

  useEffect(() => {
    getPaymentList();
    getCurrencies()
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
          <Box display={'flex'} gap={1}>
            <Button sx={{marginTop: 0}} onClick={()=>troubleshoot()} variant="contained">
              {
                isLoading ? (
                  <CircularProgress color="inherit" size={25} />
                ) : <Typography variant="xxSmallMedium"> Troubleshoot </Typography>
              }
            </Button>
            <Button sx={{marginTop: 0}} onClick={()=>setIsOpenModalOfCurrencyChange(!isOpenModalOfCurrencyChange)} variant="contained">
              <Typography variant="xxSmallMedium"> Currency change </Typography>
            </Button>
            <ZionModal setIsOpen={setIsOpenModalOfCurrencyChange} isOpen={isOpenModalOfCurrencyChange}>
            <Box mt={2}>
              <ZionSelect options={selectOption} callback={(event) => setCoinSelect(event as string)} value={coinSelect} />
            </Box>
              <Button onClick={changeCurrency} variant={'contained'} disabled={isLoadingChangeCurrencies}>
                {isLoadingChangeCurrencies && <Box mr={2}>
                  <CircularProgress color="inherit" size={15} />
                </Box>}
                Change
              </Button>
            </ZionModal>
          </Box>
          <Box marginTop="60px" marginBottom="10px">
            {
              paymentLoading ? <Skeleton />
                : <ProssessStepper listTime={times} />
            }
          </Box>
        </Box>
      </ZionBaseCard>
    </Box>
  );
};

export default DetailsPayment;
