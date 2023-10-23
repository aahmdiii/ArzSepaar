import React, {FC} from 'react';
import {ZionModal} from '@new-zion/theme-ui';
import {IReferralModal} from '@merchant/src/app/modules/affiliate/pages/referral-link/core/model';

const ActionModal:FC<IReferralModal> = ({ setIsOpen, isOpen }) => {
  return (
    <ZionModal setIsOpen={setIsOpen} isOpen={isOpen}>
      <span>{0}</span>
      <div>
        <span>qwerty</span>
      </div>
    </ZionModal>
  )
}

export default ActionModal
