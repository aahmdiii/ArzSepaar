import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { requestApi } from '../../../../core/service';
import moment from 'moment/moment';
import Box from '@mui/material/Box';
import {Back, Separator, ArzSepaarBaseCard, ArzSepaarModal} from '@new-arzsepaar/theme-ui';
import LabelValue from '../../../../../../../core/components/label-value';
import Button from '@mui/material/Button';
import { toast } from 'react-toastify';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { getFormattedCurrencyLabel } from 'libs/utils';

const DetailsWithdrawal = () => {
  const [dataWithdrawal, setDataWithdrawal] = useState({
    reference: '',
    amount: '',
    currency: '',
    fee: '',
    commission: '',
    network_explorer_url: '',
    address: '',
    type: '',
    status: '',
    created_at: '',
    owner_email: '',
    shop_name: '',
    shop: '',
    currency_id: '',
    transaction_hash: ''
  });
  const location = useLocation();
  const { mutate: getWithdrawal, isLoading } = useMutation(requestApi.useWithdrawalWithId);
  const id = location.pathname.split('/')[3];

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [postData, setPostData] = useState<any>({
    address: '',
    private_key: '',
  });
  const { mutate: getHotWallet, data: hotWalletData } = useMutation(requestApi.useGetHotWallet);

  const navigate = useNavigate();
  useEffect(() => {
    getWithdrawal(
      { id },
      {
        onSuccess: ({ data }) => {
          const listWithdrawal = {
            reference: '',
            amount: '',
            currency: '',
            fee: '',
            commission: '',
            address: '',
            network_explorer_url: '',
            type: '',
            status: '',
            created_at: '',
            owner_email: '',
            currency_id:'',
            shop_name: '',
            shop: '',
            transaction_hash: ''
          };
          data.created_at = moment(
            new Date(data.created_at).toISOString()
          ).format('D MMM YYYY, hh:mma');
          listWithdrawal.reference = data.reference;
          listWithdrawal.amount = Separator(data.amount);
          listWithdrawal.currency = getFormattedCurrencyLabel(data);
          listWithdrawal.fee = Separator(data.fee);
          listWithdrawal.commission = Separator(data.commission);
          listWithdrawal.address = data.address;
          listWithdrawal.currency_id = data.currency_id;
          listWithdrawal.type = data.type;
          listWithdrawal.status = data.status;
          listWithdrawal.created_at = data.created_at;
          listWithdrawal.shop_name = data.shop_name;
          listWithdrawal.owner_email = data.owner_email;
          listWithdrawal.shop = data.shop;
          listWithdrawal.network_explorer_url = data.network_explorer_url;
          listWithdrawal.transaction_hash = data.transaction_hash;
          setDataWithdrawal(listWithdrawal);
          getHotWallet({ id: data.currency_id });
        },
      }
    );
  }, []);

  useEffect(() => {
    console.log(hotWalletData?.data.hotwallet_balance, 'hotWalletData');
  }, [hotWalletData]);

  const title: Record<string, string> = {
    reference: 'Reference',
    amount: 'Amount',
    currency: 'Currency',
    fee: 'Network fee',
    shop_name: 'Shop name',
    owner_email: 'Owner email',
    shop: 'Shop id',
    address: 'Address',
    transaction_hash: 'Transaction hash',
    commission: 'ArzSepaar commission',
    type: 'Type',
    status: 'Status',
    created_at: 'Created at',
  };

  const { mutate: postAccept } = useMutation(requestApi.useAcceptWithdrawal);
  const { mutate: postDisapprove } = useMutation(
    requestApi.useDisapproveWithdrawal
  );

  const accept = () => {
    postAccept(
      { id: id, body: postData },
      {
        onSuccess: ({ data }) => {
          toast.success('Approve withdrawal successfully');
          getWithdrawal(
            { id },
            {
              onSuccess: ({ data }) => {
                setDataWithdrawal(data?.results);
              },
            }
          );
          navigate('/transactions/withdrawals');
        },
      }
    );
  };

  const disapprove = () => {
    postDisapprove(
      { id: id },
      {
        onSuccess: ({ data }) => {
          toast.success('Disapprove withdrawal successfully');
          getWithdrawal(
            { id },
            {
              onSuccess: ({ data }) => {
                setDataWithdrawal(data?.results);
              },
            }
          );
          navigate('/transactions/withdrawals');
        },
      }
    );
  };
  const withdrawDataChange = (name: string, value: string | number) => {
    setPostData((prevData: any) => ({
      ...prevData,
      [name]: value,
    }));
  };
  return (
    <Box>
      <Back link={-1} />
      <ArzSepaarBaseCard title="Withdrawals" titleSize="largeBold">
        <Box padding="20px">
          {Object.keys(title).map((key) => {
            return (
              <LabelValue
                key={key}
                label={title[key]}
                value={dataWithdrawal[key as keyof typeof dataWithdrawal]}
                isLoading={isLoading}
                network_explorer_url={dataWithdrawal.network_explorer_url}
              />
            );
          })}
          <Box display="flex" alignItems="center">
            <Button
              variant="contained"
              size="small"
              onClick={() => setIsOpen(true)}
              sx={{ margin: 0 }}
            >
              Approve
            </Button>
            <Button
              variant="outlined"
              color="error"
              onClick={() => disapprove()}
              sx={{ marginLeft: '10px', marginTop: 0 }}
            >
              <Typography
                variant="smallMedium"
                color={(theme) => theme.palette.error.main}
              >
                Disapprove
              </Typography>
            </Button>
          </Box>
        </Box>
      </ArzSepaarBaseCard>
      <ArzSepaarModal
        setIsOpen={setIsOpen}
        isOpen={isOpen}
        title="Approve withdrawal"
        minWidth="500px"
      >
        <Box mt="10px">
          <Box>
            <Typography variant={'large'}>
              Hot wallet balance
            </Typography>
            <br/>
            <Typography variant={'large'}>
              &nbsp;
              Currency: {hotWalletData?.data.hotwallet_balance} {dataWithdrawal.currency}
            </Typography>
            <br/>
            <Typography variant={'large'}>
              &nbsp;
              Native coin: {hotWalletData?.data.hotwallet_nativecoin_balance}
            </Typography>
          </Box>
          <Button variant="contained" onClick={() => accept()}>
            Submit
          </Button>
        </Box>
      </ArzSepaarModal>
    </Box>
  );
};

export default DetailsWithdrawal;
