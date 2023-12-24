import React, { useEffect, useState } from 'react';
import { Back, ZionBaseCard } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import LabelValue from '../../../../../core/components/label-value';
import { usersApi } from '../../core/service';
import { useLocation } from 'react-router-dom';
import moment from 'moment';
import { useMutation } from '@tanstack/react-query';
import Typography from '@mui/material/Typography';
import { colorStatus } from '@support/core/constant/color';

const Details = () => {
  const location = useLocation();
  const [dataUser, setDataUser] = useState<any>();
  const { mutate: getUser } = useMutation(usersApi.useUsersApiWithId);
  const id = location.pathname.split('/')[2];
  useEffect(() => {
    getUser(
      { id },
      {
        onSuccess: (response) => {
          setDataUser(response);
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
      <ZionBaseCard title="Details">
        <Box padding="20px">
          {Object.keys(title).map((key) => {
            let val = dataUser?.data[key];
            if (val === '') {
              val = '-';
            }
            if (title[key] === 'date joined') {
              val = moment(val).format('D MMM YYYY, hh:mma');
            }
            if (title[key] === 'active') {
              val = val ? 'Active' : 'Inactive';
            }
            if (title[key] === 'status') {
              val = val?.toLowerCase();
            }
            return <LabelValue key={key} label={title[key]} value={val} />;
          })}
        </Box>
      </ZionBaseCard>
    </Box>
  );
};

export default Details;
