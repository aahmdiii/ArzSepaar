import {FC} from 'react';
import SecurityTopSection from '@merchant/app/modules/account/pages/security/components/SecurityTopSection';
import SecurityBottomSection from '@merchant/app/modules/account/pages/security/components/SecurityBottomSection';

export interface ISecurity {

}

const Security:FC = () => {
  return (
    <>
      <SecurityTopSection/>
      <SecurityBottomSection />
    </>
  )
}

export default Security;
