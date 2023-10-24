import React, {FC} from 'react';
import HeaderSection from '@merchant/src/app/modules/settings/pages/general/core/components/headerSection';
import DefaultCurrency from '@merchant/src/app/modules/settings/pages/general/core/components/DefaultCurrency';
import LastSection from '@merchant/src/app/modules/settings/pages/general/core/components/LastSection';


const General:FC = () => {
  return (
    <>
      <HeaderSection/>
      <DefaultCurrency />
      <LastSection />
    </>
  )
}

export default General;
