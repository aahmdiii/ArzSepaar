import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Grid } from '@mui/material';
import FilterContainer from '../../../../../../components/FilterContainer';
import CustomInput from '../../../../../../components/CustomInput';
import CustomSelect from '../../../../../../components/CustomSelect';
import { LEVEL } from '../../../../../../configs/consts';
import { shopsApi } from '../../../../../../services/_shops';

export default function Referrals({
  setInputValues,
  inputValues,
  url,
  closeFilter,
  totalCount,
  loading,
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
    mutate: getReferralExcel,
    isLoading: isLoadingExcel,
  } = shopsApi.useGetAffiliateReferrals();
  const {
    mutate: getReferralPdf,
    isLoading: isLoadingPdf,
  } = shopsApi.useGetAffiliateReferrals();

  const downloadDataExcel = () => {
    getReferralExcel({
      params: {
        level: inputValues.level,
        email__icontains: inputValues.email,
        limit: 9999,
        offset: null,
      },
    }, {
      onSuccess: (data) => {
        setDataDownloadExcel(data.data.results);
      },
    });
  };
  const downloadDataPdf = () => {
    getReferralPdf({
      params: {
        level: inputValues.level,
        email__icontains: inputValues.email,
        limit: 9999,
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
      fileNme="Referrals"
      closeFilter={closeFilter}
      totalCount={totalCount}
      applyLoading={loading}
    >
      <Grid container spacing={2}>
        <CustomSelect
          options={LEVEL}
          value={inputValues.level}
          onChange={(value) => handleInputChange('level', value)}
        />
        <CustomInput placeHolder={t('global.email')} label="input test" value={inputValues.referralsEmail} onChange={(value) => handleInputChange('referralsEmail', value)} />
      </Grid>
    </FilterContainer>
  );
}
