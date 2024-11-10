import React, {FC, useEffect, useState} from 'react';
import { DateSelect, FilterContainer, ZionSelect, } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import {conversionsTransactionStatus} from '@merchant/app/modules/transactions/core/constant';
import {useMutation} from '@tanstack/react-query';
import {transactions} from '@merchant/app/modules/transactions/core/services';
import {ICurrenciesItem, IOptionItemSelectBox, ITableConversions,} from '@merchant/app/modules/transactions/core/model';
import TableConversions from '@merchant/app/modules/transactions/pages/conversions/components/TableConversions';
import Pagination from '@mui/material/Pagination';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import Typography from '@mui/material/Typography';
import {ZionColor} from '@mui/material/styles/createPalette';
import {useTranslation} from 'react-i18next';
import {IGridSection} from '@merchant/app/modules/payment-tools/core/model';
import moment from 'moment-timezone';
import StyledContainer from '@merchant/app/modules/transactions/core/styled/bottom-components';
import createColumnExcel from '@merchant/core/helper/createColumnExcel';
import { changeCoinCode } from '@new-zion/helper';
import useFormattedDate from '@merchant/core/hooks/useFormattedDate';

export const GridSection: FC<IGridSection> = ({ children }) => {
  return (
    <Grid item xs={12} xl={3.5}>
      {children}
    </Grid>
  );
};

const Conversions: FC = () => {
  const { currentShop, profile } = useShopContext();
  const [isShowDatePickerAllTime, setShowDatePickerAllTime] = useState(true);
  const [columnExcel, setColumnExcel] = useState<object[]>([]);
  const { createColumn } = createColumnExcel({ setColumnExcel } );
  const [fieldInput, setFieldInput] = useState({
    status: '',
    currency__name: '',
    destination_currency__name: '',
    created_at__gt: '',
    created_at__lt: '',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const { mutate: getCurrencies } = useMutation(
    transactions.useGetCurrenciesShop
  );
  const {
    mutate: getConversions,
    isLoading: isLoadingData,
    data,
  } = useMutation(transactions.useGetConversions);
  const [conversionsList, setConversionsList] = useState<ITableConversions[]>(
    []
  );
  const [currencyList, setCurrencyList] = useState<IOptionItemSelectBox[]>([]);
  const [currencyTo, setCurrencyTo] = useState<IOptionItemSelectBox[]>([]);
  const [countPage, setCountPage] = useState(0);
  const getConversionsTransactions = (filterParams: object | undefined) => {
    getConversions(
      { id: currentShop?.id, params: filterParams },
      {
        onSuccess: ({ data }) => {
          setColumnExcel([]);
          if (data.count > 0) {
            createColumn(data.results[0]);
          }
          setConversionsList(data.results);
          setCountPage(data.count);
        },
      }
    );
  };
  const { t } = useTranslation();

  const clearFilter = () => {
    setShowDatePickerAllTime(true);
    setFieldInput({
      status: '',
      destination_currency__name: '',
      currency__name: '',
      created_at__gt: '',
      created_at__lt: '',
    });
    setCurrentPage(1);
    getConversionsTransactions(undefined);
  };

  const applyFilter = () => {
    setFieldInput((prevFilterField) => {
      const newFilterField = {
        ...prevFilterField,
        offset: 0,
        limit: 10,
      };
      getConversionsTransactions(newFilterField);
      return newFilterField;
    });
    setCurrentPage(1);
  };

  useEffect(() => {
    getConversionsTransactions(undefined);
    getCurrencies(
      { id: currentShop?.id },
      {
        onSuccess: ({ data }) => {
          const listItemCurrencyFrom: IOptionItemSelectBox[] = [];
          const listItemCurrencyTo: IOptionItemSelectBox[] = [];
          listItemCurrencyFrom.push({
            label: 'Currency From',
            value: '',
          });
          listItemCurrencyTo.push({
            label: 'Currency To',
            value: '',
          });
          data.results.map((item: ICurrenciesItem) => {
            listItemCurrencyFrom.push({
              label: changeCoinCode(item.coin_code) + `${item.network_token_standard ? ` (${item.network_token_standard})` : ''}`,
              value: item.name,
            });
            listItemCurrencyTo.push({
              label: changeCoinCode(item.coin_code) + `${item.network_token_standard ? ` (${item.network_token_standard})` : ''}`,
              value: item.name,
            });
          });
          setCurrencyList(listItemCurrencyFrom);
          setCurrencyTo(listItemCurrencyTo);
        },
      }
    );
  }, [currentShop]);

  const { mutate: getConversionForExportExcel, isLoading: isLoadingExcel } =
    useMutation(transactions.useGetConversions);
  const { mutate: getConversionForExportPdf, isLoading: isLoadingPdf } =
    useMutation(transactions.useGetConversions);

  const [excelData, setExcelData] = useState();
  const downloadExcel = () => {
    getConversionForExportExcel(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          status: fieldInput.status,
          currency__coin__name: fieldInput.currency__name,
          destination_currency__coin__name:
            fieldInput.destination_currency__name,
          created_at__gt: fieldInput.created_at__gt,
          created_at__lt: fieldInput.created_at__lt,
        },
      },
      {
        onSuccess: (data) => {
          setExcelData(data.data.results);
        },
      }
    );
  };
  const [dataDownloadPdf, setDataDownloadPdf] = useState();

  const downloadDataPdf = () => {
    getConversionForExportPdf(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          status: fieldInput.status,
          currency__coin__name: fieldInput.currency__name,
          destination_currency__coin__name:
            fieldInput.destination_currency__name,
          created_at__gt: fieldInput.created_at__gt,
          created_at__lt: fieldInput.created_at__lt,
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
          setDataDownloadPdf(excelData);
        },
      }
    );
  };

  const [datePickerState, setDatePickerState] = useState<string[]>([]);

  const acceptedDatePicker = () => {
    if (datePickerState.length > 0) {
      setShowDatePickerAllTime(false);
      setFieldInput((prevState) => ({
        ...prevState,
        created_at__gt: moment(datePickerState[0]?.toString())
          .startOf('day')
          .format(),
        created_at__lt: moment(datePickerState[1]?.toString()).endOf('day').format(),
      }));
    }
  };

  const resetDatePicker = () => {
    setDatePickerState([]);
    setFieldInput(prevState => ({
      ...prevState,
      created_at__gt: '',
      created_at__lt: ''
    }))
  }

  return (
    <Box>
      <StyledContainer>
        <FilterContainer
          fileName="PaymentsReport"
          closeFilter={() => clearFilter()}
          totalCount={countPage}
          apply={() => applyFilter()}
          isLoading={isLoadingData}
          isLoadingPdf={isLoadingPdf}
          isLoadingExcel={isLoadingExcel}
          dataForDownloadExcel={excelData}
          setDataForDownloadExcel={setExcelData}
          columnsExcel={columnExcel}
          dataForDownloadPdf={dataDownloadPdf}
          dataExportExcel={downloadExcel}
          dataExportPdf={() => downloadDataPdf()}
          applyPdf={() => downloadDataPdf()}
        >
          <Grid container gap={1}>
            <GridSection>
              <ZionSelect
                options={conversionsTransactionStatus}
                value={fieldInput.status}
                callback={(e) =>
                  setFieldInput({
                    ...fieldInput,
                    status: e as string,
                  })
                }
              />
            </GridSection>
            <GridSection>
              <ZionSelect
                options={currencyList}
                value={fieldInput.currency__name}
                callback={(e) =>
                  setFieldInput({
                    ...fieldInput,
                    currency__name: e as string,
                  })
                }
              />
            </GridSection>
            <GridSection>
              <ZionSelect
                options={currencyTo}
                value={fieldInput.destination_currency__name}
                callback={(e) =>
                  setFieldInput({
                    ...fieldInput,
                    destination_currency__name: e as string,
                  })
                }
              />
            </GridSection>
            <Grid item xs={12} lg={5} xl={3.5}>
              <DateSelect
                applySelectDatePicker={acceptedDatePicker}
                resetSelectDatePicker={resetDatePicker}
                setDatePicker={setDatePickerState}
                datePickerVal={datePickerState}
              />
            </Grid>
          </Grid>
        </FilterContainer>
        <TableConversions
          conversionsList={conversionsList}
          isLoading={isLoadingData}
        />
        {data?.data.count === 0 && !isLoadingData && (
          <Box textAlign="left" padding="0 0 20px 20px">
            <Typography
              variant="xMedium"
              color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
            >
              {t('global.NoDataYet')}
            </Typography>
          </Box>
        )}
      </StyledContainer>
      {countPage > 0 && (
        <Pagination
          shape="rounded"
          count={Math.ceil(countPage / 10)}
          sx={{ my: 2 }}
          disabled={isLoadingData}
          page={currentPage}
          onChange={(event, page) => {
            setFieldInput((prevFilterField) => {
              const newFilterField = {
                ...prevFilterField,
                offset: (page - 1) * 10,
              };
              getConversionsTransactions(newFilterField);
              return newFilterField;
            });
            setCurrentPage(page);
          }}
        />
      )}
    </Box>
  );
};

export default Conversions;
