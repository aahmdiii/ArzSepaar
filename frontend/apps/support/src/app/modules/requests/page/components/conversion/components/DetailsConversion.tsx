import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import moment from 'moment';
import Box from '@mui/material/Box';
import { Back, ZionBaseCard, ZionDrawer, ZionModal } from '@new-zion/theme-ui';
import { requestApi } from '../../../../core/service';
import LabelValue from '../../../../../../../core/components/label-value';
import Button from '@mui/material/Button';
import { toast } from 'react-toastify';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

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
  const { mutate: getConversion } = useMutation(requestApi.useConversionWithId);

  const id = location.pathname.split('/')[3];
  const navigate = useNavigate();
  useEffect(() => {
    getConversion(
      { id },
      {
        onSuccess: ({ data }) => {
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
          data.created_at = moment(
            new Date(data.created_at).toISOString()
          ).format('D MMM YYYY, hh:mma');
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
    reference: 'Reference',
    amount: 'Amount',
    currency: 'Currency',
    converted_amount: 'Converted amount',
    destination_currency: 'Destination currency',
    commission: 'Commission',
    type: 'Type',
    status: 'Status',
    created_at: 'Created at',
  };

  const { mutate: postAccept } = useMutation(requestApi.useAcceptConversion);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [postData, setPostData] = useState<any>({
    address: '',
    private_key: '',
  });
  const { mutate: postDisapprove } = useMutation(
    requestApi.useDisapproveConversion
  );
  const accept = () => {
    postAccept(
      { id: id, body: postData },
      {
        onSuccess: ({ data }) => {
          toast.success('Accept conversion successfully');
          getConversion(
            { id },
            {
              onSuccess: ({ data }) => {
                setDataConversion(data?.results);
              },
            }
          );
          navigate('/transactions/conversions');
        },
      }
    );
  };

  const disapprove = () => {
    postDisapprove(
      { id: id },
      {
        onSuccess: ({ data }) => {
          toast.success('Disapprove conversion successfully');
          getConversion(
            { id },
            {
              onSuccess: ({ data }) => {
                setDataConversion(data?.results);
              },
            }
          );
          navigate('/transactions/conversions');
        },
      }
    );
  };

  const conversionDataChange = (name: string, value: string | number) => {
    setPostData((prevData: any) => ({
      ...prevData,
      [name]: value,
    }));
  };
  return (
    <Box>
      <Back link={-1} />
      <ZionBaseCard title="Conversions" titleSize="largeBold">
        <Box padding="20px">
          {Object.keys(title).map((key) => {
            return (
              <LabelValue
                key={key}
                label={title[key]}
                value={dataConversion[key as keyof typeof dataConversion]}
              />
            );
          })}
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
      </ZionBaseCard>
      <ZionModal
        setIsOpen={setIsOpen}
        isOpen={isOpen}
        title="Approve conversion"
        minWidth="400px"
      >
        <Box mt="10px">
          <Box>
            <TextField
              placeholder="address"
              value={postData.address}
              onChange={(event) =>
                conversionDataChange('address', event.target.value)
              }
            />
          </Box>
          <Box mt="10px">
            <TextField
              placeholder="private key"
              value={postData.private_key}
              onChange={(event) =>
                conversionDataChange('private_key', event.target.value)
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
                conversionDataChange('address', event.target.value)
              }
            />
          </Box>
          <Box mt="10px">
            <TextField
              placeholder="private key"
              value={postData.private_key}
              onChange={(event) =>
                conversionDataChange('private_key', event.target.value)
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

export default DetailsConversion;
