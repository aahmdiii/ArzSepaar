import React from 'react';

export type DateInputType = {
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  applySelectDatePicker: () => void,
  resetSelectDatePicker: () => void,
  setDatePicker: React.Dispatch<React.SetStateAction<any>>,
  datePickerVal: string[]
};
