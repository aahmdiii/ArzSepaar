import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { requestApi } from '../../../../core/service';
import moment from 'moment/moment';
import Box from '@mui/material/Box';
import { Back, ZionBaseCard, ZionDrawer, ZionModal } from '@new-zion/theme-ui';
import LabelValue from '../../../../../../../core/components/label-value';
import Button from '@mui/material/Button';
import { toast } from 'react-toastify';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';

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
  const { mutate: getWithdrawal } = useMutation(requestApi.useWithdrawalWithId);

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [postData, setPostData] = useState<any>({
    address: '',
    private_key: '',
  });
  const id = location.pathname.split('/')[3];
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
            type: '',
            status: '',
            created_at: '',
          };
          data.created_at = moment(
            new Date(data.created_at).toISOString()
          ).format('D MMM YYYY, hh:mma');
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
    reference: 'Reference',
    amount: 'Amount',
    currency: 'Currency',
    fee: 'Fee',
    address: 'Address',
    commission: 'Commission',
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
      <ZionBaseCard title="Withdrawals" titleSize="largeBold">
        <Box padding="20px">
          {Object.keys(title).map((key) => {
            return (
              <LabelValue
                key={key}
                label={title[key]}
                value={dataWithdrawal[key as keyof typeof dataWithdrawal]}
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
      </ZionBaseCard>
      <ZionModal
        setIsOpen={setIsOpen}
        isOpen={isOpen}
        title="Approve withdrawal"
        minWidth="400px"
      >
        <Box mt="10px">
          <Box>
            <TextField
              placeholder="address"
              value={postData.address}
              onChange={(event) =>
                withdrawDataChange('address', event.target.value)
              }
            />
          </Box>
          <Box mt="10px">
            <TextField
              placeholder="private key"
              value={postData.private_key}
              onChange={(event) =>
                withdrawDataChange('private_key', event.target.value)
              }
            />
          </Box>
          <Button variant="contained" onClick={() => accept()}>
            submit
          </Button>
        </Box>
      </ZionModal>
      <ZionDrawer setOpen={setIsOpen} open={isOpen} drawerPosition="bottom">
        <Box mt="10px" padding="30px">
          <Box mb={1}>
            <Typography variant="xLarge">Approve withdrawal</Typography>
          </Box>
          <Box>
            <TextField
              placeholder="address"
              value={postData.address}
              onChange={(event) =>
                withdrawDataChange('address', event.target.value)
              }
            />
          </Box>
          <Box mt="10px">
            <TextField
              placeholder="private key"
              value={postData.private_key}
              onChange={(event) =>
                withdrawDataChange('private_key', event.target.value)
              }
            />
          </Box>
          <Button variant="contained" onClick={() => accept()}>
            submit
          </Button>
        </Box>
      </ZionDrawer>
    </Box>
  );
};

export default DetailsWithdrawal;
