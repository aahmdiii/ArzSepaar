import React from 'react';

type StateType = {
  color?: string;
  startDate: Date;
  key: string;
  endDate: Date;
};

export type DateInputType = {
  state: StateType[];
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  hasLeftMargin?: string;
  isAllTime?: boolean;
};
