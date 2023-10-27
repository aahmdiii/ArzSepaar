import {FC, useState} from 'react';
import {ZionBaseCard} from '@new-zion/theme-ui';
import TableSubscriptions from '@merchant/src/app/modules/invoice/pages/subscribtion/components/TableSubscriptions';
import {useNavigate} from 'react-router-dom';
import ModalReadOnlySubscription from './components/ModalReadOnlySubscription';
import {useTranslation} from 'react-i18next';


const   Subscriptions:FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  return (
    <>
      <ZionBaseCard
        isLine={true}
        title="analytics.subscription.title"
        description="analytics.subscription.describe"
        moreDescription={t('analytics.subscription.moreDescribe')}
        callBack={() => navigate('/invoice-tools/subscriptions/create')}
        labelButton={t('global.create')}
      >
        <TableSubscriptions />
      </ZionBaseCard>
    </>
  )
}

export default Subscriptions;
