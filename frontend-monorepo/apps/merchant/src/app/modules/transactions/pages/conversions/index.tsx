import React, { FC, useEffect, useState } from 'react';
import {
  DateInput,
  DatePicker,
  FilterContainer,
  ZionSelect,
} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import { conversionsTransactionStatus } from '@merchant/app/modules/transactions/core/constant';
import { useMutation } from '@tanstack/react-query';
import { transactions } from '@merchant/app/modules/transactions/core/services';
import {
  ICurrenciesItem,
  IOptionItemSelectBox,
  ITableConversions,
} from '@merchant/app/modules/transactions/core/model';
import TableConversions from '@merchant/app/modules/transactions/pages/conversions/components/TableConversions';
import Pagination from '@mui/material/Pagination';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';
import { useTranslation } from 'react-i18next';
import { IGridSection } from '@merchant/app/modules/invoice/core/model';
import moment from 'moment/moment';
import StyledContainer from '@merchant/app/modules/transactions/core/styled/bottom-components';

export const GridSection: FC<IGridSection> = ({ children }) => {
  return (
    <Grid item xs={12} xl={3.5}>
      {children}
    </Grid>
  );
};

const Conversions: FC = () => {
  const { currentShop } = useShopContext();
  const [isShowDatePickerAllTime, setShowDatePickerAllTime] = useState(true);
  const [fieldInput, setFieldInput] = useState({
    status: '',
    currency__coin__name: '',
    destination_currency__coin__name: '',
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
      destination_currency__coin__name: '',
      currency__coin__name: '',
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
              label: item.name,
              value: item.name,
            });
            listItemCurrencyTo.push({
              label: item.name,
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
          currency__coin__name: fieldInput.currency__coin__name,
          destination_currency__coin__name:
            fieldInput.destination_currency__coin__name,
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
          currency__coin__name: fieldInput.currency__coin__name,
          destination_currency__coin__name:
            fieldInput.destination_currency__coin__name,
          created_at__gt: fieldInput.created_at__gt,
          created_at__lt: fieldInput.created_at__lt,
        },
      },
      {
        onSuccess: (data) => {
          setDataDownloadPdf(data.data.results);
        },
      }
    );
  };

  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [datePickerState, setDatePickerState] = useState([
    {
      startDate: new Date(moment().startOf('month').toLocaleString()),
      key: 'selection',
      endDate: new Date(),
    },
  ]);

  const acceptedDatePicker = () => {
    setShowDatePickerAllTime(false);
    setFieldInput((prevState) => ({
      ...prevState,
      created_at__gt: moment
        .utc(datePickerState[0].startDate)
        .startOf('day')
        .toISOString(),
      created_at__lt: moment
        .utc(datePickerState[0].endDate)
        .endOf('day')
        .toISOString(),
    }));
    setIsDatePickerOpen(false);
  };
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
          dataForDownload={excelData}
          dataForDownloadPdf={dataDownloadPdf}
          dataExportExcel={() => downloadExcel()}
          dataExportPdf={() => downloadDataPdf()}
          applyPdf={() => downloadDataPdf()}
          applyExcel={() => downloadExcel()}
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
                value={fieldInput.currency__coin__name}
                callback={(e) =>
                  setFieldInput({
                    ...fieldInput,
                    currency__coin__name: e as string,
                  })
                }
              />
            </GridSection>
            <GridSection>
              <ZionSelect
                options={currencyTo}
                value={fieldInput.destination_currency__coin__name}
                callback={(e) =>
                  setFieldInput({
                    ...fieldInput,
                    destination_currency__coin__name: e as string,
                  })
                }
              />
            </GridSection>
            <Grid item xs={3}>
              <DateInput
                state={datePickerState}
                isAllTime={isShowDatePickerAllTime}
                setShow={() => setIsDatePickerOpen(true)}
              />
              <DatePicker
                isOpen={isDatePickerOpen}
                setModalOpen={setIsDatePickerOpen}
                state={datePickerState}
                setState={setDatePickerState}
                hasDateRange={true}
                hasDatePicker={true}
                onAccept={acceptedDatePicker}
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
