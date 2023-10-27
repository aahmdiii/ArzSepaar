import React, { FC } from 'react';
import { BoxFilterDate } from '@merchant/src/app/modules/analytics/core/style';

export interface IFilterDateCard {
  activeButton: boolean,
  callback: (value: string) => void,
  label: string,
  value: string
}

const FilterDateCard: FC<IFilterDateCard> = ({ activeButton, callback, label, value }) => {
  const handleClick = () => {
    callback(value);
  };

  return (
    <BoxFilterDate paddingY={1} paddingX={4} active={activeButton} onClick={handleClick}>
      {label}
    </BoxFilterDate>
  );
}

export default FilterDateCard;
