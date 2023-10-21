import {FC} from 'react';
import {ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import InformationCard from '@merchant/src/app/modules/account/pages/general/components/InformationCard';
import {useTranslation} from 'react-i18next';

const Security:FC = () => {
  const { t } = useTranslation();
  return (
    <>
      <ZionBaseCard title="Profile" isImage={false} description={t('account.general.description')} >
        <Box padding={3} paddingTop={0}>
          <InformationCard title={t('global.yourName')} informationText="Test Test"/>
          <InformationCard title={t('global.company')}/>
          <InformationCard title={t('global.email')} informationText="Email@demo.com"/>
          <InformationCard title={t('global.phoneNumber')} informationText="2546132"/>
        </Box>
      </ZionBaseCard>
    </>
  )
}

export default Security;
