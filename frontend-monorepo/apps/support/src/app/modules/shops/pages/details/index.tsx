import Box from '@mui/material/Box';
import Shop from './components/Shop';
import PaymentsSetting from './components/PaymentsSetting';
import Commission from './components/Commission';
import AutoConvert from './components/AutoConvert';
import Divider from '@mui/material/Divider';
import {Back} from '@new-zion/theme-ui';
import {useLocation} from 'react-router-dom';
import {shopsApi} from '../../core/service';
import {useEffect, useState} from 'react';
import moment from 'moment/moment';
import {useMutation} from '@tanstack/react-query';

const Details = () => {
  const [dataShops, setDataShops] = useState({
    id: '',
    name: '',
    owner_email: '',
    created_at: '',
    active: '',
  });
  const [dataPayment, setDataPayment] = useState({
    underpaid_threshold: '',
    overpaid_threshold: '',
  });
  const location = useLocation();
  const {mutate: getShop} = useMutation(shopsApi.useShopsApiWithId);

  const id = location.pathname.split('/')[3];
  useEffect(() => {
    getShop(
      {id},
      {
        onSuccess: ({data}) => {
          const listShop = {
            id: '',
            name: '',
            created_at: '',
            active: '',
            owner_email: '',
          };
          const listPayment = {
            underpaid_threshold: '',
            overpaid_threshold: '',
          };
          data.created_at = moment
            .utc(new Date(data.created_at).toISOString())
            .format('D MMM YYYY, hh:mma');
          listShop.id = data.id;
          listShop.name = data.name;
          listShop.owner_email = data.owner_email;
          listShop.created_at = data.created_at;
          listShop.active = data.active ? 'Active' : 'Inactive';
          setDataShops(listShop);
          listPayment.underpaid_threshold = data.underpaid_threshold;
          listPayment.overpaid_threshold = data.overpaid_threshold;
          setDataPayment(listPayment);
        },
      }
    );
  }, []);
  return (
    <Box>
      <Back link="/shops"/>
      <Divider sx={{marginBottom: '20px'}}/>
      <Shop dataShop={dataShops}/>
      <Box marginTop="20px">
        <PaymentsSetting dataPayment={dataPayment}/>
      </Box>
      <Box marginTop="20px">
        <Commission/>
      </Box>
      <Box marginTop="20px" marginBottom="40px">
        <AutoConvert/>
      </Box>
    </Box>
  );
};

export default Details;
