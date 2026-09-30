import React, {FC, useEffect, useState} from 'react';
import TableWithdrawals from '@merchant/app/modules/transactions/pages/withdrawals/components/TableWithdrawals';
import { DateSelect, FilterContainer, ArzSepaarSelect, } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import {conversionsTransactionStatus} from '@merchant/app/modules/transactions/core/constant';
import TextField from '@mui/material/TextField';
import {useMutation} from '@tanstack/react-query';
import {transactions} from '@merchant/app/modules/transactions/core/services';
import {IWithdrawals} from '@merchant/app/modules/transactions/core/model';
import Pagination from '@mui/material/Pagination';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import Typography from '@mui/material/Typography';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';
import {useTranslation} from 'react-i18next';
import moment from 'moment-timezone';
import {IGridSection} from '@merchant/app/modules/payment-tools/core/model';
import StyledContainer from '@merchant/app/modules/transactions/core/styled/bottom-components';
import createColumnExcel from '@merchant/core/helper/createColumnExcel';
import useFormattedDate from '@merchant/core/hooks/useFormattedDate';

export const GridSection: FC<IGridSection> = ({ children }) => {
  return (
    <Grid item xs={12} xl={4}>
      {children}
    </Grid>
  );
};

const Withdrawals: FC = () => {
  const { currentShop, profile } = useShopContext();
  const [columnExcel, setColumnExcel] = useState<object[]>([]);
  const { createColumn } = createColumnExcel({ setColumnExcel } );
  const [fieldInput, setFieldInput] = useState({
    status: '',
    reference__icontains: '',
    limit: 10,
    offset: 0,
    created_at__gt: '',
    created_at__lt: '',
  });
  const [countPage, setCountPage] = useState(0);
  const [withdrawalsList, setWithdrawalsList] = useState<IWithdrawals[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const {
    mutate: getTransactions,
    isLoading: isLoadingGetData,
    data,
  } = useMutation(transactions.useGetWithdrawals);

  const getWithdrawalTransactions = (filterParams: object | undefined) => {
    getTransactions(
      { id: currentShop?.id, params: filterParams },
      {
        onSuccess: ({ data }) => {
          if (data.count > 0) {
            createColumn(data.results[0]);
          }
          setWithdrawalsList(data.results);
          setCountPage(data.count);
        },
      }
    );
  };

  const applyFilter = () => {
    setFieldInput((prevFilterField) => {
      const newFilterField = {
        ...prevFilterField,
        offset: 0,
        limit: 10,
      };
      getWithdrawalTransactions(newFilterField);
      return newFilterField;
    });
    setCurrentPage(1);
  };

  const clearFilter = () => {
    setDatePickerState([]);
    setFieldInput({
      status: '',
      reference__icontains: '',
      limit: 10,
      offset: 0,
      created_at__gt: '',
      created_at__lt: '',
    });
    setCurrentPage(1);
    getWithdrawalTransactions(undefined);
  };

  useEffect(() => {
    getWithdrawalTransactions(undefined);
  }, [currentShop]);
  const { t } = useTranslation();

  const { mutate: getWithdrawalForExportExcel, isLoading: isLoadingExcel } =
    useMutation(transactions.useGetWithdrawals);
  const { mutate: getWithdrawalForExportPdf, isLoading: isLoadingPdf } =
    useMutation(transactions.useGetWithdrawals);

  const [excelData, setExcelData] = useState();
  const downloadExcel = () => {
    getWithdrawalForExportExcel(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          status: fieldInput.status,
          reference__icontains: fieldInput.reference__icontains,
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
          status: fieldInput.status,
          reference__icontains: fieldInput.reference__icontains,
          created_at__gt: fieldInput.created_at__gt,
          created_at__lt: fieldInput.created_at__lt,
        },
      },
      {
        onSuccess: (data) => {
          const pafData = data.data.results.map((item:any) => {
            return ({
              ...item,
              created_at: useFormattedDate(item.created_at,'DD MMM YYYY, hh:mm a'),
              modified_at: useFormattedDate(item.modified_at,'DD MMM YYYY, hh:mm a'),
            })
          });
          setDataDownloadPdf(pafData);
        },
      }
    );
  };

  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [datePickerState, setDatePickerState] = useState<string[]>([]);

  const acceptedDatePicker = () => {
    if (datePickerState.length > 0) {
      setFieldInput((prevState) => ({
        ...prevState,
        created_at__gt: moment
        (datePickerState[0]?.toString())
          .startOf('day')
          .format(),
        created_at__lt: moment
        (datePickerState[1]?.toString())
          .endOf('day')
          .format(),
      }));

    }
    setIsDatePickerOpen(false);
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
          fileName="PaymentsRepost"
          apply={applyFilter}
          closeFilter={clearFilter}
          totalCount={countPage}
          isLoading={isLoadingGetData}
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
          <Grid container gap={1}>
            <GridSection>
              <ArzSepaarSelect
                options={conversionsTransactionStatus}
                value={fieldInput.status}
                callback={(e) => {
                  setFieldInput({
                    ...fieldInput,
                    status: e as string,
                  });
                }}
              />
            </GridSection>
            <GridSection>
              <TextField
                placeholder={t('global.reference')}
                value={fieldInput.reference__icontains}
                onChange={(event) =>
                  setFieldInput({
                    ...fieldInput,
                    reference__icontains: event.target.value,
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
        <TableWithdrawals
          withdrawals={withdrawalsList}
          isLoading={isLoadingGetData}
        />
        {data?.data.count === 0 && !isLoadingGetData && (
          <Box textAlign="left" padding="0 0 20px 20px">
            <Typography
              variant="xMedium"
              color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['100']}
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
          disabled={isLoadingGetData}
          sx={{ my: 2 }}
          page={currentPage}
          onChange={(event, page) => {
            setFieldInput((prevFilterField) => {
              const newFilterField = {
                ...prevFilterField,
                offset: (page - 1) * 10,
              };
              getWithdrawalTransactions(newFilterField);
              return newFilterField;
            });
            setCurrentPage(page);
          }}
        />
      )}
    </Box>
  );
};

export default Withdrawals;
