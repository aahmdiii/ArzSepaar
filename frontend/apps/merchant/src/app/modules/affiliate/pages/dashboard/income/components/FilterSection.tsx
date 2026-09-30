import React, {FC, ReactNode, useState} from 'react';
import {
  DateSelect,
  FilterContainer,
} from '@new-arzsepaar/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import moment from 'moment-timezone';
import Box from '@mui/material/Box';
import {useTranslation} from 'react-i18next';
import {useMutation} from '@tanstack/react-query';
import {affiliateService} from '@merchant/app/modules/affiliate/core/services';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import {IFilterIncomesSection} from '@merchant/app/modules/affiliate/core/model';
import useFormattedDate from '@merchant/core/hooks/useFormattedDate';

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

const FilterSection: FC<IFilterIncomesSection> = ({
  setInputValues,
  inputValues,
  apply,
  isLoading,
  closeFilter,
  totalCount,
  datePickerState,
  columnExcel,
  setDatePickerState
}) => {
  const { currentShop, profile } = useShopContext();
  const { t } = useTranslation();
  const { mutate: getIncomeForExportExcel, isLoading: isLoadingExcel } =
    useMutation(affiliateService.useAffiliateIncome);
  const { mutate: getIncomeForExportPdf, isLoading: isLoadingPdf } =
    useMutation(affiliateService.useAffiliateIncome);

  const [excelData, setExcelData] = useState();
  const downloadExcel = () => {
    getIncomeForExportExcel(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          reference__icontains: inputValues.reference__icontains,
          email__icontains: inputValues.email__icontains,
          created_at__gt: inputValues.created_at__gt,
          created_at__lt: inputValues.created_at__lt,
        },
      },
      {
        onSuccess: (data) => {
          const excelData = data.data.results.map((item:any) => {
            return ({
              ...item,
              created_at: moment(item.created_at).tz(profile.timezone).format('DD MMM YYYY, hh:mm a'),
            })
          });
          setExcelData(excelData);
        },
      }
    );
  };
  const [dataDownloadPdf, setDataDownloadPdf] = useState();

  const downloadDataPdf = () => {
    getIncomeForExportPdf(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          reference__icontains: inputValues.reference__icontains,
          email__icontains: inputValues.email__icontains,
          created_at__gt: inputValues.created_at__gt,
          created_at__lt: inputValues.created_at__lt,
        },
      },
      {
        onSuccess: (data) => {
          const pdfData = data.data.results.map((item:any) => {
            return ({
              ...item,
              created_at: moment(item.created_at).tz(profile.timezone).format('DD MMM YYYY, hh:mm a'),
            })
          });
          setDataDownloadPdf(pdfData);
        },
      }
    );
  };

  const resetDatePicker = () => {
    setDatePickerState([]);
    setInputValues({
      ...inputValues,
      created_at__gt: '',
      created_at__lt: '',
    });
  };

  const acceptedDatePicker = () => {
    if (datePickerState.length > 0) {
      setInputValues({
        ...inputValues,
        created_at__gt: moment(datePickerState[0]?.toString())
          .startOf('day')
          .format(),
        created_at__lt: moment(datePickerState[1]?.toString()).endOf('day').format(),
      });
    }
  };

  const handleInputChange = (field: string, value: string | number) => {
    setInputValues({ ...inputValues, [field]: value });
  };

  return (
    <FilterContainer
      fileName="Incomes"
      apply={apply}
      isLoading={isLoading}
      closeFilter={closeFilter}
      totalCount={totalCount}
      isLoadingPdf={isLoadingPdf}
      isLoadingExcel={isLoadingExcel}
      dataForDownloadExcel={excelData}
      setDataForDownloadExcel={setExcelData}
      columnsExcel={columnExcel}
      dataForDownloadPdf={dataDownloadPdf}
      dataExportExcel={() => downloadExcel()}
      dataExportPdf={() => downloadDataPdf()}
      applyPdf={() => downloadDataPdf()}
    >
      <Box display="flex" gap={2} flexWrap="wrap">
        <Grid container spacing={2}>
          <GridContainer>
            <TextField
              placeholder={t('global.reference')}
              value={inputValues.reference__icontains}
              onChange={(e) =>
                handleInputChange('reference__icontains', e.target.value)
              }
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
          <Grid item xs={12} lg={5} xl={3.5}>
            <DateSelect
              applySelectDatePicker={acceptedDatePicker}
              resetSelectDatePicker={resetDatePicker}
              setDatePicker={setDatePickerState}
              datePickerVal={datePickerState}
            />
          </Grid>
        </Grid>
      </Box>
    </FilterContainer>
  );
};

export default FilterSection;
