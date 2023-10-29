import {Back, ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import LabelValue from '../../../../../core/components/label-value';
import {useEffect, useState} from 'react';
import {useLocation} from 'react-router-dom';
import {useMutation} from '@tanstack/react-query';
import {currencyApi} from '../../core/service';

const Details = () => {
  const [dataCurrencies, setDataCurrencies] = useState({
    name: '',
    disable: '',
    coin_code: '',
    network: '',
    fee: '',
    id: '',
  });
  const location = useLocation();
  const {mutate: getCurrencies} = useMutation(currencyApi.useCurrenciesWithIDApi);

  const id = location.pathname.split('/')[3];
  useEffect(() => {
    getCurrencies(
      {id},
      {
        onSuccess: ({data}) => {
          const listCurrencies = {
            name: '',
            disable: '',
            coin_code: '',
            network: '',
            fee: '',
            id: '',
          };
          listCurrencies.id = data.id;
          listCurrencies.name = data.name;
          listCurrencies.coin_code = data.coin_code;
          listCurrencies.network = data.network;
          listCurrencies.fee = data.fee;
          listCurrencies.disable = data.active ? 'Enabled' : 'Disabled';
          setDataCurrencies(listCurrencies);
        },
      }
    );
  }, []);

  const title: Record<string, string> = {
    'name': 'name',
    'id': 'id',
    'coin_code': 'coin code',
    'network': 'network',
    'fee': 'fee',
    'disable': 'disable',
  }
  return (
    <Box>
      <Back link='/currencies'/>
      <Divider sx={{marginBottom: '20px'}}/>
      <ZionBaseCard title="Details" titleSize="largeBold">
        <Box padding="20px">
          {Object.keys(title).map((key) => {
            return (
              <LabelValue key={key} label={title[key]} value={dataCurrencies[key as keyof typeof dataCurrencies]}/>
            )
          }
          )}
        </Box>
      </ZionBaseCard>
    </Box>
  );
}

export default Details;
