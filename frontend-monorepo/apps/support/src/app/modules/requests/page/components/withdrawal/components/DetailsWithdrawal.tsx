import {useEffect, useState} from 'react';
import {useLocation} from 'react-router-dom';
import {useMutation} from '@tanstack/react-query';
import {requestApi} from '../../../../core/service';
import moment from 'moment/moment';
import Box from '@mui/material/Box';
import {Back, ZionBaseCard} from '@new-zion/theme-ui';
import LabelValue from '../../../../../../../core/components/label-value';
import Button from '@mui/material/Button';
import {toast} from 'react-toastify';

const DetailsWithdrawal = () => {
  const [dataWithdrawal, setDataWithdrawal] = useState({
    reference: '',
    amount: '',
    currency: '',
    fee: '',
    commission: '',
    address: '',
    type: '',
    status: '',
    created_at: '',
  });
  const location = useLocation();
  const {mutate: getWithdrawal} = useMutation(requestApi.useWithdrawalWithId);

  const id = location.pathname.split('/')[3];
  useEffect(() => {
    getWithdrawal(
      {id},
      {
        onSuccess: ({data}) => {
          const listWithdrawal = {
            reference: '',
            amount: '',
            currency: '',
            fee: '',
            commission: '',
            address: '',
            type: '',
            status: '',
            created_at: '',
          };
          data.created_at = moment
            .utc(new Date(data.created_at).toISOString())
            .format('D MMM YYYY, hh:mma');
          listWithdrawal.reference = data.reference;
          listWithdrawal.amount = data.amount;
          listWithdrawal.currency = data.currency;
          listWithdrawal.fee = data.fee;
          listWithdrawal.commission = data.commission;
          listWithdrawal.address = data.address;
          listWithdrawal.type = data.type;
          listWithdrawal.status = data.status;
          listWithdrawal.created_at = data.created_at;
          setDataWithdrawal(listWithdrawal);
        },
      }
    );
  }, []);

  const title: Record<string, string> = {
    'reference': 'reference',
    'amount': 'amount',
    'currency': 'currency',
    'fee': 'fee',
    'address': 'address',
    'commission': 'commission',
    'type': 'type',
    'status': 'status',
    'created_at': 'created at',
  }

  const {mutate: postAccept} = useMutation(requestApi.useAcceptWithdrawal);

  const accept = () => {
    postAccept({id}, {
      onSuccess: ({data}) => {
        toast.success('Accept withdrawal successfully');
        getWithdrawal({id}, {
          onSuccess: ({data}) => {
            setDataWithdrawal(data?.results)
          }
        })
      }
    })
  }
  return (
    <Box>
      <Back link='/requests/withdrawals'/>
      <ZionBaseCard title="Withdrawals" titleSize="largeBold">
        <Box padding="20px">
          {Object.keys(title).map((key) => {
            return (
              <LabelValue key={key} label={title[key]} value={dataWithdrawal[key as keyof typeof dataWithdrawal]}/>
            )
          }
          )}
          <Button variant="contained" size="small" onClick={() => accept()}>
            Accept
          </Button>
        </Box>
      </ZionBaseCard>
    </Box>
  );
};

export default DetailsWithdrawal;
