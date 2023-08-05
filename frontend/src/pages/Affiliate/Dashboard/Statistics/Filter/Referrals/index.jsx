import React from 'react';
import { Box } from '@mui/material';
import FilterContainer from '../../../../../../components/FilterContainer';
import CustomInput from '../../../../../../components/CustomInput';
import CustomSelect from '../../../../../../components/CustomSelect';
import { LEVEL } from '../../../../../../configs/consts';
import { getAffiliateReferrals } from '../../../../../../apis';

export default function Referrals({
  setInputValues, inputValues, url, closeFilter, totalCount,
}) {
  const handleInputChange = (inputName, value) => {
    setInputValues((prevInputValues) => ({
      ...prevInputValues,
      [inputName]: value,
    }));
  };
  return (
    <FilterContainer url={url} fileNme="Referrals" dataExport={() => getAffiliateReferrals(inputValues.level, inputValues.referralsEmail)} closeFilter={closeFilter} totalCount={totalCount}>
      <Box display="flex" width="100%">
        <Box width="30%">
          <CustomSelect
            options={LEVEL}
            value={inputValues.level}
            onChange={(value) => handleInputChange('level', value)}
          />
        </Box>
        <Box width="30%" marginLeft="20px">
          <CustomInput placeHolder="Email" label="input test" value={inputValues.referralsEmail} onChange={(value) => handleInputChange('referralsEmail', value)} />
        </Box>
      </Box>
    </FilterContainer>
  );
}
