import React, { FC } from 'react';
import { BoxFilterDate } from '@merchant/app/modules/analytics/core/style';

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
    <BoxFilterDate paddingY={1} paddingX={4} active={activeButton.toString()} onClick={handleClick}>
      {label}
    </BoxFilterDate>
  );
}

export default FilterDateCard;
