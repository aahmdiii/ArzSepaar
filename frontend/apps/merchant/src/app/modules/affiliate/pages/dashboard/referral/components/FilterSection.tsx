import React, {FC, ReactNode, useState} from 'react';
import {
  FilterContainer, ZionSelect,
} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import {useTranslation} from 'react-i18next';
import {useMutation} from '@tanstack/react-query';
import {affiliateService} from '@merchant/app/modules/affiliate/core/services';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import {level} from '@merchant/app/modules/affiliate/core/constant';
import {IFilterReferralsSection} from '@merchant/app/modules/affiliate/core/model';
import moment from 'moment';

export interface IGridContainer {
  children: ReactNode;
}
export const GridContainer: FC<IGridContainer> = ({ children }) => {
  return (
    <Grid item xs={12} xl={4}>
      {children}
    </Grid>
  );
};

const FilterSection: FC<IFilterReferralsSection> = ({
  setInputValues,
  inputValues,
  apply,
  isLoading,
  closeFilter,
  totalCount,
  columnExcel
}) => {
  const { currentShop } = useShopContext();
  const { t } = useTranslation();
  const { mutate: getReferralForExportExcel, isLoading: isLoadingExcel } =
    useMutation(affiliateService.useAffiliateReferral);
  const { mutate: getReferralForExportPdf, isLoading: isLoadingPdf } =
    useMutation(affiliateService.useAffiliateReferral);

  const [excelData, setExcelData] = useState();
  const downloadExcel = () => {
    getReferralForExportExcel(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          level: inputValues.level,
          email__icontains: inputValues.email__icontains,
        },
      },
      {
        onSuccess: (data) => {
          setExcelData(excelData);
        },
      }
    );
  };
  const [dataDownloadPdf, setDataDownloadPdf] = useState();

  const downloadDataPdf = () => {
    getReferralForExportPdf(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          level: inputValues.level,
          email__icontains: inputValues.email__icontains,
        },
      },
      {
        onSuccess: (data) => {
          setDataDownloadPdf(data.data.results);
        },
      }
    );
  };

  const handleInputChange = (field: string, value: string | number) => {
    setInputValues({ ...inputValues, [field]: value });
  };

  return (
    <FilterContainer
      fileName="Referrals"
      apply={apply}
      closeFilter={closeFilter}
      totalCount={totalCount}
      isLoading={isLoading}
      isLoadingPdf={isLoadingPdf}
      isLoadingExcel={isLoadingExcel}
      columnsExcel={columnExcel}
      dataForDownloadExcel={excelData}
      setDataForDownloadExcel={setExcelData}
      dataForDownloadPdf={dataDownloadPdf}
      dataExportExcel={() => downloadExcel()}
      dataExportPdf={() => downloadDataPdf()}
      applyPdf={() => downloadDataPdf()}
    >
      <Box display="flex" gap={2} flexWrap="wrap">
        <Grid container spacing={2}>
          <GridContainer>
            <ZionSelect
              options={level}
              value={inputValues.level}
              callback={(e) => handleInputChange('level', e)}
            />
          </GridContainer>
          <GridContainer>
            <TextField
              placeholder={t('global.email')}
              value={inputValues.email__icontains}
              onChange={(e) =>
                handleInputChange('email__icontains', e.target.value)
              }
            />
          </GridContainer>
        </Grid>
      </Box>
    </FilterContainer>
  );
};

export default FilterSection;
