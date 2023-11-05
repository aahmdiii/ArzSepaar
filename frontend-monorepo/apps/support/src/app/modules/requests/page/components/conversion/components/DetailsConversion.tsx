import {useEffect, useState} from 'react';
import {useLocation} from 'react-router-dom';
import {useMutation} from '@tanstack/react-query';
import moment from 'moment';
import Box from '@mui/material/Box';
import {Back, ZionBaseCard} from '@new-zion/theme-ui';
import {requestApi} from '../../../../core/service';
import LabelValue from '../../../../../../../core/components/label-value';

const DetailsConversion = () => {
  const [dataConversion, setDataConversion] = useState({
    reference: '',
    amount: '',
    currency: '',
    converted_amount: '',
    destination_currency: '',
    commission: '',
    type: '',
    status: '',
    created_at: '',
  });
  const location = useLocation();
  const {mutate: getConversion} = useMutation(requestApi.useConversionWithId);

  const id = location.pathname.split('/')[4];
  useEffect(() => {
    getConversion(
      {id},
      {
        onSuccess: ({data}) => {
          const listConversion = {
            reference: '',
            amount: '',
            currency: '',
            converted_amount: '',
            destination_currency: '',
            commission: '',
            type: '',
            status: '',
            created_at: '',
          };
          data.created_at = moment
            .utc(new Date(data.created_at).toISOString())
            .format('D MMM YYYY, hh:mma');
          listConversion.reference = data.reference;
          listConversion.amount = data.amount;
          listConversion.currency = data.currency;
          listConversion.converted_amount = data.converted_amount;
          listConversion.destination_currency = data.active;
          listConversion.destination_currency = data.destination_currency;
          listConversion.commission = data.commission;
          listConversion.type = data.type;
          listConversion.status = data.status;
          listConversion.created_at = data.created_at;
          setDataConversion(listConversion);
        },
      }
    );
  }, []);

  const title: Record<string, string> = {
    'reference': 'reference',
    'amount': 'amount',
    'currency': 'currency',
    'converted_amount': 'converted amount',
    'destination_currency': 'destination currency',
    'commission': 'commission',
    'type': 'type',
    'status': 'status',
    'created_at': 'created at',
  }
  return (
    <Box>
      <Back link='/requests/conversions'/>
      <ZionBaseCard title="Conversions" titleSize="largeBold">
        <Box padding="20px">
          {Object.keys(title).map((key) => {
            return (
              <LabelValue key={key} label={title[key]} value={dataConversion[key as keyof typeof dataConversion]}/>
            )
          }
          )}
        </Box>
      </ZionBaseCard>
    </Box>
  );
};

export default DetailsConversion;
