import React, {FC, useEffect} from 'react';
import HeaderSection from '@merchant/app/modules/settings/pages/general/core/components/headerSection';
import DefaultCurrency from '@merchant/app/modules/settings/pages/general/core/components/DefaultCurrency';
import LastSection from '@merchant/app/modules/settings/pages/general/core/components/LastSection';
import {generalSetting} from '@merchant/app/modules/settings/pages/general/core/service';
import {useMutation} from '@tanstack/react-query';
import {useShopContext} from '@merchant/core/context/ShopProvider';

const General: FC = () => {
  const { currentShop } = useShopContext();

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
        shopId={currentShop?.id}
      />
    </>
  );
};

export default General;
