import Welcome from '@merchant/app/modules/start/pages/master/components/Welcome';
import Bound from '@merchant/app/modules/start/pages/master/components/Bound';
import AcceptPayment from '@merchant/app/modules/start/pages/master/components/AcceptPayment';
import ContactUs from '@merchant/core/components/contact-us/ContactUs';
import Stack from '@mui/material/Stack';
import About from '@merchant/app/modules/start/pages/master/components/About';
import Box from '@mui/material/Box';
import {useTranslation} from 'react-i18next';
import {useMutation} from '@tanstack/react-query';
import {contactUs} from '@merchant/app/modules/start/core/service';
import { useEffect, useState } from 'react';
import {toast} from 'react-toastify';
import apiService from '@merchant/core/services';

const MasterStart = () => {
  const {mutate: postContactUs, isLoading} = useMutation(
    contactUs.useContactUs
  );
  const [inputValue, setInputValues] = useState<any>({
    name: '',
    phone: '',
  });
  const contact = () => {
    postContactUs(
      {inputValue},
      {
        onSuccess: ({data}) => {
          toast.success('Information was sent successfully');
          inputValue.name = '';
          inputValue.phone = '';
        },
      }
    );
  };
  const {t} = useTranslation();
  const getData = () => {
    apiService.get('https://dev-zion-api.devastation.ru/').then(response => console.log(response.data)).catch(e => console.log(e, 'error'))
  }
  useEffect(() => {
    getData();
  }, []);
  return (
    <Box width="100%">
      <Stack padding={'30px'} gap={'20px'}>
        <Welcome />
        <Bound />
        <AcceptPayment />
        <Box>
          <ContactUs
            title={t('start.contactUs')}
            description={t('start.doYouNeedHelp')}
            inputValue={inputValue}
            setInputValues={setInputValues} callback={contact}
            isLoading={isLoading}
          />
        </Box>
        <About />
      </Stack>
    </Box>
  );
};

export default MasterStart;
