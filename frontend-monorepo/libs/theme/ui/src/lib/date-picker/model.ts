import React, { ReactNode } from 'react';

export type StateType = {
  color?: string;
  startDate: Date;
  key: string;
  endDate: Date;
};

export interface IDatePicker {
  isOpen: boolean;
  setModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onCloseModal?: () => void;
  maxWidth?: string;
  minWidth?: string;
  state: StateType[];
  setState: React.Dispatch<React.SetStateAction<StateType[]>>;
  onAccept?: () => void;
  hasDateRange: boolean;
  hasDatePicker: boolean;
  setDatePickerMode?: React.Dispatch<React.SetStateAction<boolean>>;
}
