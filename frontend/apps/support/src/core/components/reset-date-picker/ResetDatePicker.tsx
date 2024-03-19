const ResetDatePicker = (setDatePickerState: any, setInputValues: any, inputValues:any) => {
  setDatePickerState([]);
  setInputValues({
    ...inputValues,
    created_at__gt: '',
    created_at__lt: '',
  });
};

export default ResetDatePicker;
