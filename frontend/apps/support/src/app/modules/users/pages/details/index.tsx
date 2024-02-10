import React, { useEffect, useState } from 'react';
import { Back, ZionBaseCard } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import LabelValue from '../../../../../core/components/label-value';
import { usersApi } from '../../core/service';
import { useLocation } from 'react-router-dom';
import moment from 'moment';
import { useMutation } from '@tanstack/react-query';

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
  });
  const { mutate: getUser } = useMutation(usersApi.useUsersApiWithId);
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
          listUser.date_joined = data.date_joined;
          setDataUser(listUser);
        },
      }
    );
  }, []);

  const title: Record<string, string> = {
    id: 'id',
    first_name: 'first name',
    last_name: 'last name',
    email: 'email',
    is_active: 'active',
    status: 'status',
    date_joined: 'date joined',
  };

  return (
    <Box>
      <Back link={-1} />
      <ZionBaseCard title="Payments" titleSize="largeBold">
        <Box padding="20px">
          {Object.keys(title).map((key) => {
            return (
              <LabelValue
                key={key}
                label={title[key]}
                value={dataUser[key as keyof typeof dataUser]}
              />
            );
          })}
        </Box>
      </ZionBaseCard>
    </Box>
  );
};

export default Details;
