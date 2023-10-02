import React from 'react';
import { ReactComponent as User } from '../../../media/svg/group.svg';
import { ReactComponent as Dashboard } from '../../../media/svg/dashboard.svg';
import { ReactComponent as Withdrawal } from '../../../media/svg/BankNotes.svg';

const SvgSelector = (img) => {
  const svgImages = {
    dashboard: <Dashboard />,
    user: <User />,
    withdrawal: <Withdrawal />,
  };
  return svgImages[img];
};

export default SvgSelector;
