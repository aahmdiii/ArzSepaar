import Box from '@mui/material/Box';
import Shop from './components/Shop';
import PaymentsSetting from './components/PaymentsSetting';
import Commission from './components/Commission';
import AutoConvert from './components/AutoConvert';
import Divider from '@mui/material/Divider';
import { Back } from '@new-zion/theme-ui';
import { useLocation } from 'react-router-dom';
import { shopsApi } from '../../core/service';
import { useEffect, useState } from 'react';
import moment from 'moment/moment';
import { useMutation } from '@tanstack/react-query';

const Details = () => {
  const [dataShops, setDataShops] = useState({
    name: '',
    created_at: '',
    active: '',
  });
  const location = useLocation();
  const { mutate: getShop } = useMutation(shopsApi.useShopsApiWithId);

  const id = location.pathname.split('/')[3];
  useEffect(() => {
    getShop(
      { id },
      {
        onSuccess: ({ data }) => {
          const listShop = {
            name: '',
            created_at: '',
            active: '',
          };
          data.created_at = moment
            .utc(new Date(data.created_at).toISOString())
            .format('D MMM YYYY, hh:mma');
          listShop.name = data.name;
          listShop.created_at = data.created_at;
          listShop.active = data.active ? 'Active' : 'Inactive';
          setDataShops(listShop);
        },
      }
    );
  }, []);
  return (
    <Box>
      <Back link="/shops" />
      <Divider sx={{ marginBottom: '20px' }} />
      <Shop dataShop={dataShops} />
      <Box marginTop="20px">
        <PaymentsSetting />
      </Box>
      <Box marginTop="20px">
        <Commission />
      </Box>
      <Box marginTop="20px" marginBottom="40px">
        <AutoConvert />
      </Box>
    </Box>
  );
};

export default Details;
