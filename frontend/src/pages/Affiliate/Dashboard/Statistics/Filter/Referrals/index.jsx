import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box } from '@mui/material';
import FilterContainer from '../../../../../../components/FilterContainer';
import CustomInput from '../../../../../../components/CustomInput';
import CustomSelect from '../../../../../../components/CustomSelect';
import { LEVEL } from '../../../../../../configs/consts';
import { getAffiliateReferrals } from '../../../../../../apis';
import { shopsApi } from '../../../../../../services/_shops';

export default function Referrals({
  setInputValues, inputValues, url, closeFilter, totalCount,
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
    getReferralPdf({
      params: {
        level: inputValues.level,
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
      fileNme="Referrals"
      dataExport={() => getAffiliateReferrals(inputValues.level, inputValues.referralsEmail)}
      closeFilter={closeFilter}
      totalCount={totalCount}
    >
      <Box display="flex" width="100%">
        <Box width="30%">
          <CustomSelect
            options={LEVEL}
            value={inputValues.level}
            onChange={(value) => handleInputChange('level', value)}
          />
        </Box>
        <Box width="30%" marginLeft="20px">
          <CustomInput placeHolder={t('global.email')} label="input test" value={inputValues.referralsEmail} onChange={(value) => handleInputChange('referralsEmail', value)} />
        </Box>
      </Box>
    </FilterContainer>
  );
}
