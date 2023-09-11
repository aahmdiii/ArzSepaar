import React, { useState } from 'react';
import { Box, Grid } from '@mui/material';
import FilterContainer from '../../../../../../components/FilterContainer';
import CustomInput from '../../../../../../components/CustomInput';
import DateField from '../../../../../../components/DateField';
import DateRangePicker from '../../../../../../components/DateRangePicker';
import { PAYMENTS_STATUS_OPTIONS_WITHDRAW } from '../../../../../../configs/consts';
import CustomSelect from '../../../../../../components/CustomSelect';
import { shopsApi } from '../../../../../../services/_shops';

export default function WithdrawalHistory({
  inputValuesWithdrawal,
  setInputValuesWithdrawal,
  url,
  closeFilter,
  totalCount,
  loading,
  state,
  setState,
  getStartDate,
  getEndDate,
}) {
  const {
    mutate: getWithdrawalExcel,
    isLoading: isLoadingExcel,
  } = shopsApi.useGetAffiliateWithdrawal();
  const {
    mutate: getWithdrawalPdf,
    isLoading: isLoadingPdf,
  } = shopsApi.useGetAffiliateWithdrawal();
  const [dataDownloadExcel, setDataDownloadExcel] = useState();
  const [dataDownloadPdf, setDataDownloadPdf] = useState();
  const handleInputChange = (inputName, value) => {
    setInputValuesWithdrawal((prevInputValues) => ({
      ...prevInputValues,
      [inputName]: value,
    }));
  };
  const downloadDataExcel = () => {
    getWithdrawalExcel({
      params: {
        limit: 9999,
        offset: null,
        reference: inputValuesWithdrawal.reference,
        address: inputValuesWithdrawal.address,
        status: inputValuesWithdrawal.status,
        created_at__gt: getStartDate,
        created_at__lt: getEndDate,
      },
    }, {
      onSuccess: (data) => {
        setDataDownloadExcel(data.data.results);
      },
    });
  };
  const downloadDataPdf = () => {
    getWithdrawalPdf({
      params: {
        limit: 9999,
        offset: null,
        reference: inputValuesWithdrawal.reference,
        address: inputValuesWithdrawal.address,
        status: inputValuesWithdrawal.status,
        created_at__gt: getStartDate,
        created_at__lt: getEndDate,
      },
    }, {
      onSuccess: (data) => {
        setDataDownloadPdf(data.data.results);
      },
    });
  };
  const [
    datePickerModalShow,
    setDatePickerModalShow,
  ] = useState(false);
  const datePickerOnAcceptHandler = () => {
    setDatePickerModalShow(false);
  };
  return (
    <FilterContainer
      dataExportExcel={() => downloadDataExcel()}
      dataExportPdf={() => downloadDataPdf()}
      isLoadingExcel={isLoadingExcel}
      dataForDownload={dataDownloadExcel}
      dataForDownloadPdf={dataDownloadPdf}
      isLoadingPdf={isLoadingPdf}
      url={url}
      fileNme="Affiliate withdrawal"
      closeFilter={closeFilter}
      totalCount={totalCount}
      applyLoading={loading}
    >
      <Grid container spacing={2}>
        <CustomInput
          placeHolder="Reference"
          label="input test"
          value={inputValuesWithdrawal.reference}
          onChange={(value) => handleInputChange(
            'reference',
            value,
          )}
        />
        <CustomInput
          placeHolder="Address"
          label="input test"
          value={inputValuesWithdrawal.address}
          onChange={(value) => handleInputChange(
            'address',
            value,
          )}
        />
        <CustomSelect
          options={PAYMENTS_STATUS_OPTIONS_WITHDRAW}
          value={inputValuesWithdrawal.status}
          onChange={(value) => handleInputChange('status', value)}
        />
        <Box marginLeft="20px" marginTop="16px">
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
