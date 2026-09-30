import React, {FC, ReactNode, useState} from 'react';
import {
  DateSelect,
  FilterContainer, ArzSepaarSelect,
} from '@new-arzsepaar/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import moment from 'moment-timezone';
import Box from '@mui/material/Box';
import {useTranslation} from 'react-i18next';
import {useMutation} from '@tanstack/react-query';
import {affiliateService} from '@merchant/app/modules/affiliate/core/services';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import {status} from '@merchant/app/modules/affiliate/core/constant';
import {IFilterWithdrawalHistorySection} from '@merchant/app/modules/affiliate/core/model';
import useFormattedDate from '@merchant/core/hooks/useFormattedDate';

export interface IGridContainer {
  children: ReactNode;
}
export const GridContainer: FC<IGridContainer> = ({ children }) => {
  return (
    <Grid item xs={12} sm={12} lg={6} xl={4}>
      {children}
    </Grid>
  );
};

const FilterSection: FC<IFilterWithdrawalHistorySection> = ({
  setInputValues,
  inputValues,
  apply,
  isLoading,
  closeFilter,
  totalCount,
  datePickerState,
  excelColumns,
  setDatePickerState
}) => {
  const { currentShop, profile } = useShopContext();
  const { t } = useTranslation();
  const { mutate: getWithdrawalForExportExcel, isLoading: isLoadingExcel } =
    useMutation(affiliateService.useWithdrawalHistory);
  const { mutate: getWithdrawalForExportPdf, isLoading: isLoadingPdf } =
    useMutation(affiliateService.useWithdrawalHistory);

  const [excelData, setExcelData] = useState();
  const downloadExcel = () => {
    getWithdrawalForExportExcel(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          status: inputValues.status,
          address__icontains: inputValues.address__icontains,
          reference__icontains: inputValues.reference__icontains,
        },
      },
      {
        onSuccess: (data) => {
          const excelData = data.data.results.map((item:any) => {
            return ({
              ...item,
              created_at: moment(item.created_at).tz(profile.timezone).format('DD MMM YYYY, hh:mm a'),
              modified_at: moment(item.modified_at).tz(profile.timezone).format('DD MMM YYYY, hh:mm a'),
            })
          });
          setExcelData(excelData);
        },
      }
    );
  };
  const [dataDownloadPdf, setDataDownloadPdf] = useState();

  const downloadDataPdf = () => {
    getWithdrawalForExportPdf(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          status: inputValues.status,
          address__icontains: inputValues.address__icontains,
          reference__icontains: inputValues.reference__icontains,
        },
      },
      {
        onSuccess: (data) => {
          const pdfData = data.data.results.map((item:any) => {
            return ({
              ...item,
              created_at: useFormattedDate(item.created_at, 'DD MMM YYYY, hh:mm a'),
              modified_at: useFormattedDate(item.modified_at, 'DD MMM YYYY, hh:mm a'),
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
      fileName="Withdrawal historys"
      apply={apply}
      isLoading={isLoading}
      closeFilter={closeFilter}
      totalCount={totalCount}
      isLoadingPdf={isLoadingPdf}
      isLoadingExcel={isLoadingExcel}
      setDataForDownloadExcel={setExcelData}
      dataForDownloadExcel={excelData}
      columnsExcel={excelColumns}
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
              placeholder={t('tables.address')}
              value={inputValues.address__icontains}
              onChange={(e) =>
                handleInputChange('address__icontains', e.target.value)
              }
            />
          </GridContainer>
          <GridContainer>
            <ArzSepaarSelect
              options={status}
              value={inputValues.status}
              callback={(e) => handleInputChange('status', e)}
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
