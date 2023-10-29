import {FC, useEffect} from 'react';
import SecurityTopSection from '@merchant/app/modules/account/pages/security/core/components/SecurityTopSection';
import SecurityBottomSection from '@merchant/app/modules/account/pages/security/core/components/SecurityBottomSection';
import {apiSecurity} from 'apps/merchant/src/app/modules/account/pages/security/core/service';

const Security:FC = () => {

  const {
    mutate: getLatestSessions,
    data: latestInformation = { data: { results: [] } }
  } = apiSecurity.useGetLatestSessions();

  useEffect(() => {
    getLatestSessions();
  }, []);

  return (
    <>
      <SecurityTopSection/>
      <SecurityBottomSection latestSessions={latestInformation?.data.results} />
    </>
  )
}

export default Security;
