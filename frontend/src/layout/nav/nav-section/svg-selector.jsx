import React from 'react';
import { ReactComponent as CashOutlineSvg } from '../../../media/svg/BankNotes.svg';
import { ReactComponent as CogOutlineSvg } from '../../../media/svg/cog-outline.svg';
import { ReactComponent as QueueListSvg } from '../../../media/svg/QueueList.svg';
import { ReactComponent as BriefcaseSvg } from '../../../media/svg/Briefcase.svg';
import { ReactComponent as ChartBarSvg } from '../../../media/svg/chartBar.svg';
import { ReactComponent as Account } from '../../../media/svg/user-circle-outline.svg';

const SvgSelector = (img) => {
  const svgImages = {
    wallet: <CashOutlineSvg />,
    invoice: <BriefcaseSvg />,
    transaction: <QueueListSvg />,
    analytics: <ChartBarSvg />,
    setting: <CogOutlineSvg />,
    account: <Account />,
  };
  return svgImages[img];
};

export default SvgSelector;
