import React, { useEffect, useState } from 'react';
import { Back, ZionBaseCard } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import LabelValue from '../../../../../core/components/label-value';
import { usersApi } from '../../core/service';
import { useLocation } from 'react-router-dom';
import moment from 'moment';
import { useMutation } from '@tanstack/react-query';
import {toast} from 'react-toastify';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';

const Details = () => {
  const location = useLocation();
  const [dataUser, setDataUser] = useState({
    id: '',
    first_name: '',
    last_name: '',
    email: '',
    is_active: '',
    status: '',
    date_joined: '',
    phone: '',
    invitee: '',
    language: '',
    country: ''
  });
  const { mutate: getUser, isLoading } = useMutation(usersApi.useUsersApiWithId);
  const { mutate: postApprove, isLoading: approveLoading } = useMutation(usersApi.usePostApprove);
  const { mutate: postDisapprove, isLoading: disapproveLoading } = useMutation(usersApi.usePostDisapprove);
  const { mutate: updateKyc, isLoading: updateLoading } = useMutation(usersApi.useUpdateKyc);
  const id = location.pathname.split('/')[2];
  useEffect(() => {
    getUser(
      { id },
      {
        onSuccess: ({data}) => {
          const listUser = {
            id: '',
            first_name: '',
            last_name: '',
            email: '',
            is_active: '',
            status: '',
            date_joined: '',
            phone: '',
            invitee: '',
            language: '',
            country: ''
          };
          data.date_joined = moment(
            new Date(data.date_joined).toISOString()
          ).format('D MMM YYYY, hh:mma');
          listUser.id = data.id;
          listUser.first_name = data.first_name ? data.first_name : '-';
          listUser.last_name = data.last_name ? data.last_name : '-';
          listUser.email = data.email;
          listUser.is_active = data.is_active ? 'Active' : 'Inactive';
          listUser.status = data.status;
          listUser.phone = data.phone ? data.phone : '-';
          listUser.invitee = data.invitee ? data.invitee : '-';
          listUser.language = data.language ? data.language : '-';
          listUser.country = data.country ? data.country : '-';
          listUser.date_joined = data.date_joined;
          setDataUser(listUser);
        },
      }
    );
  }, []);

  const title: Record<string, string> = {
    id: 'Id',
    first_name: 'First name',
    last_name: 'Last name',
    phone: 'Phone',
    language: 'Language',
    country: 'Country',
    email: 'Email',
    is_active: 'Active',
    status: 'Status',
    date_joined: 'Date joined',
    invitee: 'Invitee',
  };

  const approve = () => {
    postApprove({id}, {
      onSuccess: ({data}) => {
        toast.success('User KYC has been successfully approved')
      }
    });
  }
  const Disapprove = () => {
    postDisapprove({id}, {
      onSuccess: ({data}) => {
        toast.success('User KYC has been successfully disapproved')
      }
    });
  }
  const update = () => {
    updateKyc({id}, {
      onSuccess: ({data}) => {
        toast.success('User KYC has been successfully updated')
      }
    });
  }

  return (
    <Box>
      <Back link={-1} />
      <ZionBaseCard title="Details" titleSize="largeBold">
        <Box padding="20px">
          {Object.keys(title).map((key) => {
            return (
              <LabelValue
                key={key}
                label={title[key]}
                value={dataUser[key as keyof typeof dataUser]}
                isLoading={isLoading}
              />
            );
          })}
        </Box>
        <Box padding="0 20px 20px 20px" display='flex' gap={2}>
          <Button onClick={() => approve()} variant="contained">
            {
              approveLoading ? (
                <CircularProgress color="inherit" size={25} />
              ) : <Typography variant="xxSmallMedium"> Approve KYC </Typography>
            }
          </Button>
          <Button variant="contained" color="error" onClick={() => Disapprove()}>
            {
              disapproveLoading ? (
                <CircularProgress color="inherit" size={25} />
              ) : <Typography variant="xxSmallMedium"> Disapprove KYC </Typography>
            }
          </Button>
          <Button variant="contained" onClick={() => update()}>
            {
              updateLoading ? (
                <CircularProgress color="inherit" size={25} />
              ) : <Typography variant="xxSmallMedium"> Update KYC </Typography>
            }
          </Button>
        </Box>
      </ZionBaseCard>
    </Box>
  );
};

export default Details;
