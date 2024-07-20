import {Back, Separator, ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import LabelValue from '../../../../../core/components/label-value';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { currencyApi } from '../../core/service';
import moment from 'moment';

const Details = () => {
  const [dataCurrencies, setDataCurrencies] = useState({
    name: '',
    disable: '',
    coin: '',
    network: '',
    fee: '',
    id: '',
    price: '',
    created_at: '',
  });
  const location = useLocation();
  const { mutate: getCurrencies, isLoading: loading } = useMutation(
    currencyApi.useCurrenciesWithIDApi
  );

  const id = location.pathname.split('/')[2];
  useEffect(() => {
    getCurrencies(
      { id },
      {
        onSuccess: ({ data }) => {
          const listCurrencies = {
            name: '',
            disable: '',
            coin: '',
            network: '',
            fee: '',
            id: '',
            price: '',
            created_at: '',
          };
          data.created_at = moment(
            new Date(data.created_at).toISOString()
          ).format('D MMM YYYY, hh:mma');
          listCurrencies.id = data.id;
          listCurrencies.name = data.name;
          listCurrencies.coin = data.coin;
          listCurrencies.network = data.network;
          listCurrencies.fee = Separator(data.fee);
          listCurrencies.disable = data.active ? 'Enabled' : 'Disabled';
          listCurrencies.price = Separator(data.price);
          listCurrencies.created_at = data.created_at;
          setDataCurrencies(listCurrencies);
        },
      }
    );
  }, []);

  const title: Record<string, string> = {
    name: 'Name',
    id: 'Id',
    coin: 'Coin',
    network: 'Network',
    fee: 'Network fee',
    disable: 'Disable',
    price: 'Price',
    created_at: 'Created at',
  };
  return (
    <Box>
      <Back link={-1} />
      <Divider sx={{ marginBottom: '20px' }} />
      <ZionBaseCard title="Details" titleSize="largeBold">
        <Box padding="20px">
          {Object.keys(title).map((key) => {
            return (
              <LabelValue
                key={key}
                label={title[key]}
                value={dataCurrencies[key as keyof typeof dataCurrencies]}
                isLoading={loading}
              />
            );
          })}
        </Box>
      </ZionBaseCard>
    </Box>
  );
};

export default Details;
