import Box from '@mui/material/Box';
import Shop from './components/Shop';
import PaymentsSetting from './components/PaymentsSetting';
import Currencies from './components/Currencies';
import Divider from '@mui/material/Divider';
import { Back } from '@new-arzsepaar/theme-ui';
import { useLocation } from 'react-router-dom';
import { shopsApi } from '../../core/service';
import { useEffect, useState } from 'react';
import moment from 'moment/moment';
import { useMutation } from '@tanstack/react-query';
import { ICurrenciesData } from '../../core/model';

const Details = () => {
  const [dataShops, setDataShops] = useState({
    id: '',
    name: '',
    owner_email: '',
    created_at: '',
    active: '',
    webhook_url: '',
    commission_rate: '',
    balance: ''
  });
  const [dataPayment, setDataPayment] = useState({
    underpaid_threshold: '',
    overpaid_threshold: '',
  });
  const location = useLocation();
  const { mutate: getShop, isLoading: shopLoading } = useMutation(shopsApi.useShopsApiWithId);

  const id = location.pathname.split('/')[2];
  const shopData = () => {
    getShop(
      { id },
      {
        onSuccess: ({ data }) => {
          const listShop = {
            id: '',
            name: '',
            created_at: '',
            active: '',
            owner_email: '',
            webhook_url: '',
            commission_rate: '',
            balance: ''
          };
          const listPayment = {
            underpaid_threshold: '',
            overpaid_threshold: '',
          };
          data.created_at = moment(
            new Date(data.created_at).toISOString()
          ).format('D MMM YYYY, hh:mma');
          listShop.id = data.id;
          listShop.name = data.name;
          listShop.owner_email = data.owner_email;
          listShop.created_at = data.created_at;
          listShop.webhook_url = data.webhook_url ? data.webhook_url : '-';
          listShop.commission_rate = data.commission_rate;
          listShop.balance = data.balance;
          listShop.active = data.active ? 'active' : 'inactive';
          setDataShops(listShop);
          listPayment.underpaid_threshold = data.underpaid_threshold;
          listPayment.overpaid_threshold = data.overpaid_threshold;
          setDataPayment(listPayment);
        },
      }
    );
  }
  useEffect(() => {
    shopData();
  }, []);

  const [dataCurrencies, setDataCurrencies] = useState<
    ICurrenciesData[] | undefined
  >();
  const { mutate: getCurrencies } = useMutation(shopsApi.useCurrencies);

  useEffect(() => {
    getCurrencies(
      { id },
      {
        onSuccess: ({ data }) => {
          const listCommission: ICurrenciesData[] = data?.results.map(
            (item: any) => ({
              currency_name: item.currency_name,
              fee_paid_by_user: item.fee_paid_by_user,
              commission_paid_by_user: item.commission_paid_by_user,
              auto_convert: item.auto_convert,
              id: item.id,
              balance: item.balance,
            })
          );
          setDataCurrencies(listCommission);
        },
      }
    );
  }, []);
  return (
    <Box>
      <Back link={-1} />
      <Divider sx={{ marginBottom: '20px' }} />
      <Shop dataShop={dataShops} id={id} shopData={shopData} shopLoading={shopLoading} />
      <Box marginTop="20px">
        <PaymentsSetting shopLoading={shopLoading} dataPayment={dataPayment} shopData={shopData} id={id} />
      </Box>
      <Box marginTop="20px">
        <Currencies dataCurrencies={dataCurrencies} />
      </Box>
    </Box>
  );
};

export default Details;
