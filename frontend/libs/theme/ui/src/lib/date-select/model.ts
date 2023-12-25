import React from 'react';

export type DateInputType = {
  applySelectDatePicker: () => void,
  resetSelectDatePicker: () => void,
  setDatePicker: React.Dispatch<React.SetStateAction<any>>,
  datePickerVal: string[]
};
