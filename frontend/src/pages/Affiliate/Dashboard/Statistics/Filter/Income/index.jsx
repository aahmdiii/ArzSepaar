import React from 'react';
import { useTranslation } from 'react-i18next';
import { Box } from '@mui/material';
import FilterContainer from '../../../../../../components/FilterContainer';
import CustomInput from '../../../../../../components/CustomInput';
import { getAffiliateIncomes } from '../../../../../../apis';

export default function Income({
  setInputValues, inputValues, url, closeFilter, totalCount,
}) {
  const { t } = useTranslation();
  const handleInputChange = (inputName, value) => {
    setInputValues((prevInputValues) => ({
      ...prevInputValues,
      [inputName]: value,
    }));
  };
  return (
    <FilterContainer url={url} fileNme="Incomes" dataExport={() => getAffiliateIncomes(inputValues.reference, inputValues.email)} closeFilter={closeFilter} totalCount={totalCount}>
      <Box display="flex" width="100%">
        <Box width="30%">
          <CustomInput placeHolder="ID" label="input test" value={inputValues.reference} onChange={(value) => handleInputChange('reference', value)} />
        </Box>
        <Box width="30%" marginLeft="20px">
          <CustomInput placeHolder={t('global.email')} label="input test" value={inputValues.email} onChange={(value) => handleInputChange('email', value)} />
        </Box>
      </Box>
    </FilterContainer>
  );
}
