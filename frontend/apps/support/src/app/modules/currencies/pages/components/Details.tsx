import { Back, Separator, ArzSepaarBaseCard } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import LabelValue from '../../../../../core/components/label-value';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { currencyApi } from '../../core/service';
import { ArzSepaarSwitch } from '@new-arzsepaar/theme-ui';
import moment from 'moment';
import { getFormattedCurrencyLabel } from 'libs/utils';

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
    convertable: false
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
            convertable: false,
          };
          data.created_at = moment(
            new Date(data.created_at).toISOString()
          ).format('D MMM YYYY, hh:mma');
          listCurrencies.id = data.id;
          listCurrencies.name = getFormattedCurrencyLabel(data);
          listCurrencies.coin = data.coin;
          listCurrencies.network = data.network;
          listCurrencies.fee = Separator(data.fee);
          listCurrencies.disable = data.active ? 'Enabled' : 'Disabled';
          listCurrencies.price = Separator(data.price);
          listCurrencies.created_at = data.created_at;
          listCurrencies.convertable = data.convertable;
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
    convertable: 'Convertible',
  };
  return (
    <Box>
      <Back link={-1} />
      <Divider sx={{ marginBottom: '20px' }} />
      <ArzSepaarBaseCard title="Details" titleSize="largeBold">
        <Box padding="20px">
          {Object.keys(title).map((key) => {
            if (key === 'convertable') {
              return (
                <LabelValue
                  key={key}
                  label={title[key]}
                  value={
                    <ArzSepaarSwitch
                      label={dataCurrencies.convertable ? 'True' : 'False'}
                      isChecked={dataCurrencies.convertable}
                      isDisabled ={loading}
                      callback={(newStatus) => {
                        setDataCurrencies((prev) => ({
                          ...prev,
                          convertable: newStatus,
                        }));
                        currencyApi.patchCurrencyConvertibility({ id, convertible: newStatus });
                      }}
                    />
                  }
                  isLoading={loading}
                />
              );
            }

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
      </ArzSepaarBaseCard>
    </Box>
  );
};

export default Details;
