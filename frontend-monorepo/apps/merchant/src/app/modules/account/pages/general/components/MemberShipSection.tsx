import { FC } from 'react';
import { ZionBaseCard } from '@new-zion/theme-ui';
import MemberTeamTable from './MemberTeamTable';
import { IMemberShipSection } from '@merchant/app/modules/account/core/model';

const MemberShipSection: FC<IMemberShipSection> = ({
  memberList,
  isLoadingGetMemberList,
  count,
  onActionCreateMember,
  openEditModal,
  setId,
}) => {
  return (
    <ZionBaseCard
      title="My Team"
      labelButton="Add new member"
      description="Add here team members and assign roles of them"
      callBack={onActionCreateMember}
      isLine={true}
    >
      <MemberTeamTable
        count={count}
        memberShipList={memberList}
        isLoading={isLoadingGetMemberList}
        openEditModal={openEditModal}
        setId={setId}
      />
    </ZionBaseCard>
  );
};

export default MemberShipSection;
