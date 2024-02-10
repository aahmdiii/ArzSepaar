import { Back, ZionBaseCard, Separator } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';
import { useMutation } from '@tanstack/react-query';
import { transactionApi } from '@support/app/modules/blockchain-transactions/core/service';
import { useEffect, useState, FC } from 'react';
import moment from 'moment';
import { useLocation } from 'react-router-dom';
import { IDataTransaction } from '../../core/model';
import Skeleton from '@mui/material/Skeleton';

type DataTransactionKeys = keyof IDataTransaction;

const listDetails: DataTransactionKeys[] = [
  'id',
  'payment',
  'created_at',
  'transaction_hash',
  'amount',
  'currency',
  'fee',
];
const Details: FC = () => {
  const [dataTransaction, setDataTransaction] = useState<IDataTransaction>({
    id: '',
    payment: '',
    created_at: '',
    transaction_hash: '',
    amount: '',
    currency: '',
    fee: '',
  });
  const { mutate: getTransaction, isLoading: loading } = useMutation(
    transactionApi.useTransactionsApiWithId
  );
  const location = useLocation();
  const id = location.pathname.split('/')[2];
  useEffect(() => {
    getTransaction(
      { id },
      {
        onSuccess: ({ data }) => {
          const listTransactions: IDataTransaction = {
            id: '',
            payment: '',
            created_at: '',
            transaction_hash: '',
            amount: '',
            currency: '',
            fee: '',
          };
          data.created_at = moment(
            new Date(data.created_at).toISOString()
          ).format('D MMM YYYY, hh:mma');
          listTransactions.id = data.id;
          listTransactions.payment = data.payment;
          listTransactions.created_at = data.created_at;
          listTransactions.transaction_hash = data.transaction_hash;
          listTransactions.amount = Separator(data.amount);
          listTransactions.currency = data.currency;
          listTransactions.fee = data.fee ? Separator(data.fee) : '-';
          setDataTransaction(listTransactions);
        },
      }
    );
  }, []);

  const title: Record<string, string> = {
    id: 'Id',
    payment: 'Payment',
    created_at: 'Created at',
    transaction_hash: 'Transaction hash',
    amount: 'Amount',
    currency: 'Currency',
    fee: 'Fee',
  };

  return (
    <Box>
      <Back link={-1} />
      <Divider sx={{ marginBottom: '20px' }} />
      <ZionBaseCard title="Details">
        <Box padding="20px">
          {listDetails.map((key) => {
            return (
              <Box
                display="flex"
                width={{ xs: '100%', lg: '60%' }}
                flexDirection={{ xs: 'column', md: 'row' }}
                justifyContent="space-between"
                marginTop="15px"
              >
                <Box>
                  <Typography
                    variant="xxSmallBold"
                    color={(theme) =>
                      (theme.palette.tertiary as ZionColor)['100']
                    }
                  >
                    {title[key]}
                  </Typography>
                </Box>
                <Box
                  display="flex"
                  justifyContent="start"
                  width="70%"
                  marginLeft={{ xs: 0, md: '15px' }}
                >
                  <Typography
                    variant="xxSmallMedium"
                    color={(theme) =>
                      (theme.palette.primary as ZionColor)['contrastText']
                    }
                    sx={{ lineBreak: 'anywhere' }}
                  >
                    {loading ? (
                      <Skeleton width="200px" />
                    ) : (
                      dataTransaction[key as keyof IDataTransaction]
                    )}
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Box>
      </ZionBaseCard>
    </Box>
  );
};

export default Details;
