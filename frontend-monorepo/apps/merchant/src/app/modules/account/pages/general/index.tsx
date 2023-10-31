import { FC, useEffect } from 'react';
import { ZionBaseCard } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import InformationCard from '@merchant/app/modules/account/pages/general/components/InformationCard';
import { useTranslation } from 'react-i18next';
import { accountService } from '@merchant/app/modules/account/core/service';
import { useMutation } from '@tanstack/react-query';

const Security: FC = () => {
  const { t } = useTranslation();
  const { mutate: getProfile, data: profileInformation } = useMutation(
    accountService.useGetProfile
  );
  useEffect(() => {
    getProfile();
  }, []);
  return (
    <ZionBaseCard
      title="Profile"
      description={t('account.general.description')}
    >
      <Box padding={3} paddingTop={0}>
        <InformationCard
          title={t('global.yourName')}
          informationText={
            profileInformation?.data.results[0].first_name +
              profileInformation?.data.results[0].last_name
          }
        />
        <InformationCard
          title={t('global.company')}
          informationText={profileInformation?.data.results[0].company}
        />
        <InformationCard
          title={t('global.email')}
          informationText={profileInformation?.data.results[0].email}
        />
        <InformationCard
          title={t('global.phoneNumber')}
          informationText={profileInformation?.data.results[0].phone}
        />
      </Box>
    </ZionBaseCard>
  );
};

export default Security;
