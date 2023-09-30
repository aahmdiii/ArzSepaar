import React from 'react';
import { ReactComponent as User } from '../../../media/svg/group.svg';
import { ReactComponent as Dashboard } from '../../../media/svg/dashboard.svg';

const SvgSelector = (img) => {
  const svgImages = {
    dashboard: <Dashboard />,
    user: <User />,
  };
  return svgImages[img];
};

export default SvgSelector;
