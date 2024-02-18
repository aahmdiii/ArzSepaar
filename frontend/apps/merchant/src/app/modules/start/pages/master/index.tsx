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
import ReactGA from 'react-ga';

const MasterStart = () => {
  const {mutate: postContactUs, isLoading} = useMutation(
    contactUs.useContactUs
  );
  const [inputValue, setInputValues] = useState<any>({
    name: '',
    phone: '',
  });

  useEffect(() => {
    ReactGA.initialize('GTM-WF6Z9BG4');
  }, []);

  const contact = () => {
    postContactUs(
      {inputValue},
      {
        onSuccess: ({data}) => {
          toast.success('Information was sent successfully');
          ReactGA.event({
            category: 'event',
            action: 'lk_contact_us_FORM_SENT_ZP'
          });
          inputValue.name = '';
          inputValue.phone = '';

          // @ts-ignore
          dataLayer.push({'event':'lk_contact_us_FORM_SENT_ZP'})
        },
      }
    );
  };
  const actionConnectWallet = () => {
    ReactGA.event({
      category: 'event',
      action: 'lk_create_BTN_CLICK_ZP'
    });

    // @ts-ignore
    dataLayer.push({'event':'lk_create_BTN_CLICK_ZP'})
  }
  const {t} = useTranslation();
  return (
    <Box width="100%">
      <Stack padding={'30px'} gap={'20px'}>
        <Welcome />
        <Bound />
        <AcceptPayment action={actionConnectWallet} />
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
