import moment from 'moment/moment';

const AcceptedDatePicker = (setInputValues:any, datePickerState: any, inputValues: any) => {
  setInputValues({
    ...inputValues,
    created_at__gt: moment(datePickerState[0]?.toString())
      .startOf('day')
      .format(),
    created_at__lt: moment(datePickerState[1]?.toString()).endOf('day').format(),
  });
};

export default AcceptedDatePicker;
