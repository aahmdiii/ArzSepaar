import React, {FC, useState} from 'react';
import {ZionBaseCard} from '@new-zion/theme-ui';
import {useTranslation} from 'react-i18next';
import ActionModal from './components/ActionModal';
import CreateModal from './components/CreateModal';
import TableReferral from '@merchant/src/app/modules/affiliate/pages/referral-link/components/TableReferral';
import {referralTable} from '@merchant/src/app/modules/affiliate/pages/referral-link/core/constant';

const ReferralLink:FC = () => {
  const { t } = useTranslation();
  const [isOpen , setIsOpen] = useState<boolean>(false);
  const [createModal, setCreateModal] = useState<boolean>(false);
  const [pageType, setPageType] = useState<string>('1');
  return (
    <>
      <ZionBaseCard
        isImage={true}
        title='affiliate.referralLink.title'
        description='affiliate.referralLink.description'
        moreDescription={t('affiliate.referralLink.moreDescription')}
        labelButton={t('global.create')}
        callBack={() => setCreateModal(true)}
      >
        <TableReferral setOpenAction={setIsOpen} tableList={referralTable} />
      </ZionBaseCard>
      <ActionModal setIsOpen={setIsOpen} isOpen={isOpen} />
      <CreateModal selectBoxVal={pageType} setSelectBox={setPageType} setIsOpen={setCreateModal} isOpen={createModal} />
    </>
  )
}

export default ReferralLink
