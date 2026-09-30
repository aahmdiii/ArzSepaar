import Box from '@mui/material/Box';
import ArzSepaarHero from '@merchant/app/modules/affiliate/pages/start/components/ArzSepaarHero';
import OurPrograms from '@merchant/app/modules/affiliate/pages/start/components/OurPrograms';
import ContactUs from '@merchant/core/components/contact-us/ContactUs';
import {useMutation} from '@tanstack/react-query';
import {contactUs} from '@merchant/app/modules/affiliate/core/services';
import {useState} from 'react';
import {toast} from 'react-toastify';
import {useTranslation} from 'react-i18next';

const Start = () => {
  const {t} = useTranslation();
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
  return (
    <Box>
      <ArzSepaarHero/>
      <Box marginTop="20px">
        <OurPrograms/>
      </Box>
      <Box marginTop="20px">
        <ContactUs
          title={t('affiliate.start.notSureWhichAffiliate')}
          description={t('affiliate.start.ifYouStillHaveQuestions')}
          inputValue={inputValue}
          setInputValues={setInputValues} callback={contact}
          isLoading={isLoading}
        />
      </Box>
    </Box>
  );
};

export default Start;
