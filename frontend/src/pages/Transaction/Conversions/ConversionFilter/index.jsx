import React, { useState } from 'react';
import { Box, Grid } from '@mui/material';
import FilterContainer from '../../../../components/FilterContainer';
import {
  PAYMENTS_CURRENCY_FROM_OPTIONS,
  PAYMENTS_CURRENCY_TO_OPTIONS,
  PAYMENTS_STATUS_OPTIONS_WITHDRAW,
} from '../../../../configs/consts';
import CustomSelect from '../../../../components/CustomSelect';
import DateField from '../../../../components/DateField';
import DateRangePicker from '../../../../components/DateRangePicker';
import { shopsApi } from '../../../../services/_shops';

export default function ConversionsFilter({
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
  } = shopsApi.useGetConversions();
  const {
    mutate: getReferralPdf,
    isLoading: isLoadingPdf,
  } = shopsApi.useGetConversions();

  const downloadDataExcel = () => {
    getReferralExcel({
      params: {
        status: inputValues.status,
        currency__coin__code: inputValues.currency__coin__code,
        destination_currency__coin__code:
          inputValues.destination_currency__coin__code,
        limit: 9999,
        offset: null,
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
        status: inputValues.status,
        currency__coin__code: inputValues.currency__coin__code,
        destination_currency__coin__code: inputValues.destination_currency__coin__code,
        limit: 9999,
        offset: null,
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
      fileNme="conversion"
    >
      <Grid container spacing={2}>
        <CustomSelect
          options={PAYMENTS_STATUS_OPTIONS_WITHDRAW}
          value={inputValues.status}
          onChange={(value) => handleInputChange('status', value)}
        />
        <CustomSelect
          options={PAYMENTS_CURRENCY_FROM_OPTIONS}
          value={inputValues.currency__coin__code}
          onChange={(value) => handleInputChange(
            'currency__coin__code',
            value,
          )}
        />
        <CustomSelect
          options={PAYMENTS_CURRENCY_TO_OPTIONS}
          value={inputValues.destination_currency__coin__code}
          onChange={(value) => handleInputChange(
            'destination_currency__coin__code',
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
