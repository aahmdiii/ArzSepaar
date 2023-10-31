import React, { FC, useContext, useEffect } from 'react';
import HeaderSection from '@merchant/app/modules/settings/pages/general/core/components/headerSection';
import DefaultCurrency from '@merchant/app/modules/settings/pages/general/core/components/DefaultCurrency';
import LastSection from '@merchant/app/modules/settings/pages/general/core/components/LastSection';
import { generalSetting } from '@merchant/app/modules/settings/pages/general/core/service';
import { Shop } from '@merchant/app/routing/PrivateRoutes';
import { useMutation } from '@tanstack/react-query';

const General: FC = () => {
  const shopInfo = useContext(Shop);
  const { mutate: getProfile, data: profile } = useMutation(
    generalSetting.useGetProfile
  );

  useEffect(() => {
    getProfile();
  }, []);

  return (
    <>
      <HeaderSection userName={profile?.data.results[0].first_name} />
      <DefaultCurrency />
      <LastSection
        apiKey={profile?.data.results[0].token}
        shopId={shopInfo?.id}
      />
    </>
  );
};

export default General;
