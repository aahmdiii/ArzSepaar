import React from 'react';
import { Box } from '@mui/material';
import FilterContainer from '../../../../../../components/FilterContainer';
import CustomInput from '../../../../../../components/CustomInput';
import { getAffiliateIncomes } from '../../../../../../apis';

export default function Income({ setInputValues, inputValues, url }) {
  const handleInputChange = (inputName, value) => {
    setInputValues((prevInputValues) => ({
      ...prevInputValues,
      [inputName]: value,
    }));
  };
  return (
    <FilterContainer url={url} fileNme="Incomes" dataExport={() => getAffiliateIncomes(inputValues.reference, inputValues.email)}>
      <Box display="flex" width="100%">
        <Box width="30%">
          <CustomInput placeHolder="ID" label="input test" value={inputValues.invoiceReference} onChange={(value) => handleInputChange('reference', value)} />
        </Box>
        <Box width="30%" marginLeft="20px">
          <CustomInput placeHolder="Email" label="input test" value={inputValues.email} onChange={(value) => handleInputChange('email', value)} />
        </Box>
      </Box>
    </FilterContainer>
  );
}
