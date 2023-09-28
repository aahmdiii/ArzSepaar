import React from 'react';
import { ReactComponent as User } from '../../../media/svg/group.svg';

const SvgSelector = (img) => {
  const svgImages = {
    user: <User />,
  };
  return svgImages[img];
};

export default SvgSelector;
