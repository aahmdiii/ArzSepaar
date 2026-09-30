import { FC } from 'react';
import { ArzSepaarBaseCard } from '@new-arzsepaar/theme-ui';
import MemberTeamTable from './MemberTeamTable';
import { IMemberShipSection } from '@merchant/app/modules/account/core/model';
import {useTranslation} from 'react-i18next';

const MemberShipSection: FC<IMemberShipSection> = ({
  memberList,
  isLoadingGetMemberList,
  count,
  onActionCreateMember,
  openEditModal,
  setId,
}) => {
  const {t} = useTranslation();
  return (
    <ArzSepaarBaseCard
      title={t('account.general.myTeam')}
      labelButton={t('account.general.addNewMember')}
      description={t('account.general.addHereTeam')}
      callBack={onActionCreateMember}
      isLine={true}
      opacity="0.6"
    >
      <MemberTeamTable
        count={count}
        memberShipList={memberList}
        isLoading={isLoadingGetMemberList}
        openEditModal={openEditModal}
        setId={setId}
      />
    </ArzSepaarBaseCard>
  );
};

export default MemberShipSection;
