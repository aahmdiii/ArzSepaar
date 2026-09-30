import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { requestApi } from '../../../../core/service';
import moment from 'moment';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import { TextField } from '@mui/material';
import {
  Back,
  ArzSepaarBaseCard,
  Separator,
  ArzSepaarSelect,
  ArzSepaarModal,
} from '@new-arzsepaar/theme-ui';
import LabelValue from '../../../../../../../core/components/label-value';
import Button from '@mui/material/Button';
import { toast } from 'react-toastify';
import { CircularProgress } from '@mui/material';
import Typography from '@mui/material/Typography';
import {
  IPaymentData,
  ITime,
} from '@support/core/components/label-value/model';
import ProssessStepper from '@support/app/modules/transactions/page/components/payments/components/Stepper';
import { getFormattedCurrencyLabel } from 'libs/utils';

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
    currency_network: '',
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
    outcome_equivalent_amount: '',
    real_fee: '',
    profit: '',
    fee_difference: '',
  });
  const [times, setTimes] = useState<ITime[]>([]);
  const location = useLocation();
  const {
    mutate: getPayment,
    data,
    isLoading: paymentLoading,
  } = useMutation(requestApi.usePaymentWithId);
  const {
    mutate: getCurrencies,
    data: dataCurrencies,
    isLoading: loadingGetCurrencies,
  } = useMutation(requestApi.useGetCurrency);
  const { mutate: postTroubleshoot, isLoading } = useMutation(
    requestApi.useTroubleshoot
  );
  const { mutate: postTriggerHook, isLoading: isLoadingTriggerHook } =
    useMutation(requestApi.useTriggerHook);
  const { mutate: changeCurrencies, isLoading: isLoadingChangeCurrencies } =
    useMutation(requestApi.useChangeCurrency);
  const { mutate: postManualCollect, isLoading: isManualCollectLoading } =
    useMutation(requestApi.useManualCollect);
  const [isOpenModalOfManualCollect, setIsOpenModalOfManualCollect] =
    useState(false);
  const [manualCollectFee, setManualCollectFee] = useState('');
  const [manualCollectHash, setManualCollectHash] = useState('');
  const id = location.pathname.split('/')[3];
  const troubleshoot = () => {
    postTroubleshoot(
      { id },
      {
        onSuccess: ({ data }) => {
          toast.success('Troubleshoot request has sent');
        },
      }
    );
  };
  const triggerHook = () => {
    postTriggerHook(
      { id },
      {
        onSuccess: ({ data }) => {
          toast.success('trigger hook request has sent');
        },
      }
    );
  };
  const handleManualCollect = () => {
    if (!manualCollectFee || isNaN(Number(manualCollectFee))) {
      toast.error('Invalid fee. Please enter a valid floating-point number.');
      return;
    }
    if (!manualCollectHash) {
      toast.error('Transaction hash is required.');
      return;
    }
    postManualCollect(
      {
        id,
        body: {
          tx_hash: manualCollectHash,
          extra_fee: parseFloat(manualCollectFee),
        },
      },
      {
        onSuccess: () => {
          toast.success('Manual collect request has been sent');
          setIsOpenModalOfManualCollect(false);
          getPaymentList();
        },
        onError: (error) => {
          toast.error('Manual collect failed');
        },
      }
    );
  };

  const [selectOption, setSelectOption] = useState<object[]>([]);
  const [isOpenModalOfCurrencyChange, setIsOpenModalOfCurrencyChange] =
    useState(false);
  const [coinSelect, setCoinSelect] = useState('');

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
            currency_network: '',
            received_amount: '',
            outcome_amount: '',
            fixed_rate: '',
            fee: '',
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
            real_fee: '',
            profit: '',
            fee_difference: '',
          };

          const listTime = [];
          listPayment.reference = data.reference;
          console.log(data);
          listPayment.amount = `${Separator(
            data.amount
          )} ${getFormattedCurrencyLabel(data)}`;
          listPayment.order_id = data.order_id ? data.order_id : '-';
          listPayment.fee = data.fee;
          listPayment.order_description = data.order_description
            ? data.order_description
            : '-';
          listPayment.shop_name = data.shop_name ? data.shop_name : '-';
          listPayment.owner_email = data.owner_email ? data.owner_email : '-';
          listPayment.type = data.type;
          listPayment.status = data.status;
          listPayment.shop = data.shop;
          listPayment.address = data.address && (
            <a
              style={{ color: 'inherit' }}
              href={`${data.network_explorer_url}/${data.address}/`}
              target="_blank"
            >
              {data.address}
            </a>
          );
          listPayment.received_amount = data.received_amount
            ? `${Separator(data.received_amount)} ${getFormattedCurrencyLabel(
                data
              )}`
            : '-';
          listPayment.outcome_amount = `${Separator(
            data.outcome_amount
          )} ${getFormattedCurrencyLabel(data)}`;
          listPayment.fixed_rate = data.fixed_rate ? 'True' : 'False';
          listPayment.currency = data.currency;
          listPayment.currency_network = data.currency_network;
          listPayment.real_fee = data.real_fee;
          listPayment.fee_difference = data.fee_difference;
          listPayment.profit = data.profit;
          listPayment.fee_paid_by_user = data.fee_paid_by_user
            ? 'True'
            : 'False';
          listPayment.commission = data.commission
            ? `${Separator(data.commission)} ${getFormattedCurrencyLabel(data)}`
            : '-';
          listPayment.commission_paid_by_user = data.commission_paid_by_user
            ? 'True'
            : 'False';
          listPayment.rate = data.rate ? Separator(data.rate) : '-';
          listPayment.created_at = moment(
            new Date(data.created_at).toISOString()
          ).format('D MMM YYYY, hh:mma');
          listPayment.invoice_reference = data.invoice_reference
            ? data.invoice_reference
            : '-';
          listPayment.invoice_amount = data.invoice_amount
            ? `${Separator(data.invoice_amount)} ${getFormattedCurrencyLabel(
                data
              )}`
            : '-';
          listPayment.outcome_equivalent_amount = data.outcome_equivalent_amount
            ? `${Separator(
                data.outcome_equivalent_amount
              )} ${getFormattedCurrencyLabel(data)}`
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
          listTime.push({ label: 'Expired', value: data.expired_at });
          data.txs.map((item: any) => {
            listTime.push({
              label: item.type,
              value: item.created_at,
            });
          });
          setTimes(listTime);
        },
      }
    );
  };

  const changeCurrency = () => {
    changeCurrencies(
      {
        id,
        body: {
          currency: coinSelect,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('Change request has sent');
          getPaymentList();
          setIsOpenModalOfCurrencyChange(false);
        },
      }
    );
  };

  useEffect(() => {
    const filterCurrencyByNetwork = dataCurrencies?.data?.results.filter(
      (item: { [key: string]: string }) => {
        if (
          (item.network === 'Binance Smart Chain' ||
            item.network === 'Ethereum') &&
          (dataPayment.currency_network === 'Binance Smart Chain' ||
            dataPayment.currency_network === 'Ethereum')
        ) {
          return item;
        } else {
          return dataPayment.currency_network === item.network;
        }
      }
    );
    filterCurrencyByNetwork?.map((item: { [key: string]: string }) => {
      setSelectOption((prevState) => [
        ...prevState,
        {
          label: item.name,
          value: item.name,
        },
      ]);
    });
    setCoinSelect(dataPayment.currency);
  }, [dataCurrencies, dataPayment]);

  useEffect(() => {
    getPaymentList();
    getCurrencies();
  }, []);

  const title: Record<string, string> = {
    reference: 'Reference',
    invoice_reference: 'Invoice reference',
    invoice_amount: 'Invoice amount',
    outcome_equivalent_amount: 'Outcome equivalent amount',
    fee: 'Network fee',
    real_fee: 'Real fee',
    fee_difference: 'Fee difference',
    profit: 'Profit',
    amount: 'Amount',
    received_amount: 'Received amount',
    outcome_amount: 'Outcome amount',
    commission: 'ArzSepaar commission',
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
    deposit_kyt_score: 'KYT score',
  };
  return (
    <Box>
      <Back link={'/transactions'} />
      <ArzSepaarBaseCard title="Payments" titleSize="largeBold">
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
            <Button
              sx={{ marginTop: 0 }}
              onClick={() => troubleshoot()}
              variant="contained"
            >
              {isLoading ? (
                <CircularProgress color="inherit" size={25} />
              ) : (
                <Typography variant="xxSmallMedium"> Troubleshoot </Typography>
              )}
            </Button>
            <Button
              sx={{ marginTop: 0 }}
              onClick={() =>
                setIsOpenModalOfCurrencyChange(!isOpenModalOfCurrencyChange)
              }
              variant="contained"
            >
              <Typography variant="xxSmallMedium"> Currency change </Typography>
            </Button>
            <Button
              sx={{ marginTop: 0 }}
              onClick={() => triggerHook()}
              variant="contained"
            >
              {isLoadingTriggerHook ? (
                <CircularProgress color="inherit" size={25} />
              ) : (
                <Typography variant="xxSmallMedium"> Trigger hook </Typography>
              )}
            </Button>
            <Button
              sx={{ marginTop: 0 }}
              onClick={() =>
                setIsOpenModalOfManualCollect(!isOpenModalOfManualCollect)
              }
              variant="contained"
            >
              <Typography variant="xxSmallMedium"> Manual Collect </Typography>
            </Button>
            <ArzSepaarModal
              setIsOpen={setIsOpenModalOfCurrencyChange}
              isOpen={isOpenModalOfCurrencyChange}
            >
              <Box mt={2}>
                <ArzSepaarSelect
                  options={selectOption}
                  callback={(event) => setCoinSelect(event as string)}
                  value={coinSelect}
                />
              </Box>
              <Button
                onClick={changeCurrency}
                variant={'contained'}
                disabled={isLoadingChangeCurrencies}
              >
                {isLoadingChangeCurrencies && (
                  <Box mr={2}>
                    <CircularProgress color="inherit" size={15} />
                  </Box>
                )}
                Change
              </Button>
            </ArzSepaarModal>
            <ArzSepaarModal
              setIsOpen={setIsOpenModalOfManualCollect}
              isOpen={isOpenModalOfManualCollect}
            >
              <Box mt={2} padding="20px">
                <Typography variant="smallBold" gutterBottom>
                  Manual Collection
                </Typography>
                <TextField
                  fullWidth
                  label="Fee"
                  value={manualCollectFee}
                  onChange={(e) => setManualCollectFee(e.target.value)}
                  margin="normal"
                  type="number"
                />
                <TextField
                  fullWidth
                  label="Transaction Hash"
                  value={manualCollectHash}
                  onChange={(e) => setManualCollectHash(e.target.value)}
                  margin="normal"
                />
                <Box mt={2} display="flex" justifyContent="flex-end" gap={2}>
                  <Button
                    onClick={() => setIsOpenModalOfManualCollect(false)}
                    variant="outlined"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleManualCollect}
                    variant="contained"
                    disabled={isManualCollectLoading}
                  >
                    {isManualCollectLoading ? (
                      <CircularProgress color="inherit" size={15} />
                    ) : (
                      'Submit'
                    )}
                  </Button>
                </Box>
              </Box>
            </ArzSepaarModal>
          </Box>
          <Box marginTop="60px" marginBottom="10px">
            {paymentLoading ? (
              <Skeleton />
            ) : (
              <ProssessStepper listTime={times} />
            )}
          </Box>
        </Box>
      </ArzSepaarBaseCard>
    </Box>
  );
};

export default DetailsPayment;
