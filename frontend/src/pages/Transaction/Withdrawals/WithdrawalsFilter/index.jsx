import React, { useState } from 'react';
import { Box, Grid } from '@mui/material';
import CustomInput from '../../../../components/CustomInput';
import FilterContainer from '../../../../components/FilterContainer';
import { PAYMENTS_STATUS_OPTIONS_WITHDRAW } from '../../../../configs/consts';
import CustomSelect from '../../../../components/CustomSelect';
import DateField from '../../../../components/DateField';
import DateRangePicker from '../../../../components/DateRangePicker';
import { shopsApi } from '../../../../services/_shops';

export default function WithdrawalsFilter({
  totalCount,
  setInputValues,
  inputValues,
  url,
  closeFilter,
  loading,
  state,
  setState,
  getStartDate,
  getEndDate,
}) {
  const [
    datePickerModalShow,
    setDatePickerModalShow,
  ] = useState(false);
  const handleInputChange = (inputName, value) => {
    setInputValues((prevInputValues) => ({
      ...prevInputValues,
      [inputName]: value,
    }));
  };
  const [dataDownloadExcel, setDataDownloadExcel] = useState();
  const [dataDownloadPdf, setDataDownloadPdf] = useState();

  const {
    mutate: getReferralExcel,
    isLoading: isLoadingExcel,
  } = shopsApi.useGetWithdraw();
  const {
    mutate: getReferralPdf,
    isLoading: isLoadingPdf,
  } = shopsApi.useGetWithdraw();

  const downloadDataExcel = () => {
    getReferralExcel({
      params: {
        limit: 9999,
        offset: null,
        status: inputValues.status,
        reference: inputValues.reference,
        created_at__gt: getStartDate,
        created_at__lt: getEndDate,
      },
    }, {
      onSuccess: (data) => {
        setDataDownloadExcel(data.data.results);
      },
    });
  };
  const datePickerOnAcceptHandler = () => {
    setDatePickerModalShow(false);
  };
  const downloadDataPdf = () => {
    getReferralPdf({
      params: {
        limit: 9999,
        offset: null,
        status: inputValues.status,
        reference: inputValues.reference,
        created_at__gt: getStartDate,
        created_at__lt: getEndDate,
      },
    }, {
      onSuccess: (data) => {
        setDataDownloadPdf(data.data.results);
      },
    });
  };
  return (
    <FilterContainer
      dataExportExcel={() => downloadDataExcel()}
      dataExportPdf={() => downloadDataPdf()}
      isLoadingExcel={isLoadingExcel}
      dataForDownload={dataDownloadExcel}
      dataForDownloadPdf={dataDownloadPdf}
      isLoadingPdf={isLoadingPdf}
      totalCount={totalCount}
      url={url}
      closeFilter={closeFilter}
      applyLoading={loading}
      fileNme="withdrawal"
    >
      <Grid container spacing={2}>
        <CustomSelect
          options={PAYMENTS_STATUS_OPTIONS_WITHDRAW}
          value={inputValues.status}
          onChange={(value) => handleInputChange('status', value)}
        />
        <CustomInput
          placeHolder="Reference"
          label="input test"
          value={inputValues.reference}
          onChange={(value) => handleInputChange(
            'reference',
            value,
          )}
        />
        <Box padding="16px 0 0 16px">
          <DateField
            setShow={setDatePickerModalShow}
            state={state}
          />
        </Box>
      </Grid>
      <DateRangePicker
        open={datePickerModalShow}
        setModalOpen={setDatePickerModalShow}
        state={state}
        setState={setState}
        onAccept={datePickerOnAcceptHandler}
        hasDatePicker
        hasDateRange
        handleCloseModal={() => setDatePickerModalShow(false)}
      />
    </FilterContainer>
  );
}
