import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Grid } from '@mui/material';
import FilterContainer from '../../../../../../components/FilterContainer';
import CustomInput from '../../../../../../components/CustomInput';
import { shopsApi } from '../../../../../../services/_shops';
import DateRangePicker from '../../../../../../components/DateRangePicker';
import DateField from '../../../../../../components/DateField';

export default function Income({
  setInputValues,
  inputValues,
  url,
  closeFilter,
  totalCount,
  loading,
  state,
  setState,
  getStartDate,
  getEndDate,
}) {
  const { t } = useTranslation();
  const handleInputChange = (inputName, value) => {
    setInputValues((prevInputValues) => ({
      ...prevInputValues,
      [inputName]: value,
    }));
  };
  const [dataDownloadExcel, setDataDownloadExcel] = useState();
  const [dataDownloadPdf, setDataDownloadPdf] = useState();

  const {
    mutate: getIncomeExcel,
    isLoading: isLoadingExcel,
  } = shopsApi.useGetAffiliateIncomes();
  const {
    mutate: getIncomePdf,
    isLoading: isLoadingPdf,
  } = shopsApi.useGetAffiliateIncomes();

  const downloadDataExcel = () => {
    getIncomeExcel({
      params: {
        reference__icontains: inputValues.reference,
        email__icontains: inputValues.email,
        limit: null,
        offset: null,
        since: getStartDate,
        until: getEndDate,
      },
    }, {
      onSuccess: (data) => {
        setDataDownloadExcel(data.data.results);
      },
    });
  };
  const downloadDataPdf = () => {
    getIncomePdf({
      params: {
        reference__icontains: inputValues.reference,
        email__icontains: inputValues.email,
        limit: null,
        offset: null,
        since: getStartDate,
        until: getEndDate,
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
      fileNme="Incomes"
      closeFilter={closeFilter}
      totalCount={totalCount}
      applyLoading={loading}
    >
      <Grid container spacing={2}>
        <CustomInput placeHolder={t('global.reference')} label="input test" value={inputValues.reference} onChange={(value) => handleInputChange('reference', value)} />
        <CustomInput placeHolder={t('global.email')} label="input test" value={inputValues.email} onChange={(value) => handleInputChange('email', value)} />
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
