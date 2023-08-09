import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box } from '@mui/material';
import FilterContainer from '../../../../../../components/FilterContainer';
import CustomInput from '../../../../../../components/CustomInput';
import { getAffiliateIncomes } from '../../../../../../apis';
import { shopsApi } from '../../../../../../services/_shops';

export default function Income({
  setInputValues,
  inputValues,
  url,
  closeFilter,
  totalCount,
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
      url={url}
      fileNme="Incomes"
      dataExport={() => getAffiliateIncomes(inputValues.reference, inputValues.email)}
      closeFilter={closeFilter}
      totalCount={totalCount}
    >
      <Box display="flex" width="100%">
        <Box width="30%">
          <CustomInput placeHolder={t('global.reference')} label="input test" value={inputValues.reference} onChange={(value) => handleInputChange('reference', value)} />
        </Box>
        <Box width="30%" marginLeft="20px">
          <CustomInput placeHolder={t('global.email')} label="input test" value={inputValues.email} onChange={(value) => handleInputChange('email', value)} />
        </Box>
      </Box>
    </FilterContainer>
  );
}
