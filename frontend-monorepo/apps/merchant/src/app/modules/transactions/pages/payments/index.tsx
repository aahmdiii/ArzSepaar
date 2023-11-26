import React, { FC, ReactNode, useEffect, useState } from 'react';
import {
  DateInput,
  DatePicker,
  FilterContainer,
  ZionSelect,
} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import { useTranslation } from 'react-i18next';
import {
  feePaidByUser,
  paymentsTransactionsFixedRate,
  paymentsTransactionsStatus,
} from '@merchant/app/modules/transactions/core/constant';
import TablePayments from '@merchant/app/modules/transactions/pages/payments/components/TablePayments';
import {
  ICurrenciesItem,
  IFieldInput,
  IOptionItemSelectBox,
  IPaymentTable,
} from '@merchant/app/modules/transactions/core/model';
import { useMutation } from '@tanstack/react-query';
import { transactions } from '@merchant/app/modules/transactions/core/services';
import Pagination from '@mui/material/Pagination';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';
import { IGridSection } from '@merchant/app/modules/invoice/core/model';
import moment from 'moment';
import StyledContainer from '@merchant/app/modules/transactions/core/styled/bottom-components';

export interface IGridContainer {
  children: ReactNode;
}

export const GridSection: FC<IGridSection> = ({ children }) => {
  return (
    <Grid item xs={12} xl={3.5}>
      {children}
    </Grid>
  );
};
const Payments: FC = () => {
  const { t } = useTranslation();
  const { currentShop } = useShopContext();
  const [paymentList, setPaymentList] = useState<IPaymentTable[]>([]);
  const [fieldInput, setFieldInput] = useState<IFieldInput>({
    reference__icontains: '',
    transactions__transaction_hash__icontains: '',
    wallet__address__icontains: '',
    status: '',
    fixed_rate: '',
    currency__name: '',
    fee_paid_by_user: '',
    limit: 10,
    offset: 0,
    created_at__gt: '',
    created_at__lt: '',
  });
  const [countPage, setCountPage] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isShowAllTime, setIsShowAllTime] = useState(true);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [datePickerState, setDatePickerState] = useState([
    {
      startDate: new Date(moment().startOf('month').toLocaleString()),
      key: 'selection',
      endDate: new Date(),
    },
  ]);
  const {
    mutate: getTransactions,
    isLoading: loadingData,
    data,
  } = useMutation(transactions.useGetPayments);
  const { mutate: getCurrencies } = useMutation(
    transactions.useGetCurrenciesShop
  );
  const [currencyList, setCurrencyList] = useState<IOptionItemSelectBox[]>([]);
  const getPaymentsTransactions = (filterParams: object | undefined) => {
    getTransactions(
      { id: currentShop?.id, params: filterParams },
      {
        onSuccess: ({ data }) => {
          setPaymentList(data.results);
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
      };
      getPaymentsTransactions(newFilterField);
      return newFilterField;
    });
    setCurrentPage(1);
  };

  const clearFilter = () => {
    setIsShowAllTime(true)
    setIsShowAllTime(true)
    setFieldInput({
      reference__icontains: '',
      transactions__transaction_hash__icontains: '',
      wallet__address__icontains: '',
      status: '',
      fixed_rate: '',
      currency__name: '',
      fee_paid_by_user: '',
      offset: 0,
      limit: 10,
      created_at__gt: '',
      created_at__lt: '',
    });
    setCurrentPage(1);
    getPaymentsTransactions(undefined);
  };

  useEffect(() => {
    getPaymentsTransactions(undefined);
    getCurrencies(
      { id: currentShop?.id },
      {
        onSuccess: ({ data }) => {
          const listItem: IOptionItemSelectBox[] = [];
          listItem.push({
            label: 'All currencies',
            value: '',
          });
          data.results.map((item: ICurrenciesItem) =>
            listItem.push({
              label: item.name,
              value: item.name,
            })
          );
          setCurrencyList(listItem);
        },
      }
    );
  }, [currentShop, currentShop?.id]);

  const { mutate: getPaymentForExportExcel, isLoading: isLoadingExcel } =
    useMutation(transactions.useGetPayments);
  const { mutate: getPaymentForExportPdf, isLoading: isLoadingPdf } =
    useMutation(transactions.useGetPayments);

  const [excelData, setExcelData] = useState();
  const downloadExcel = () => {
    getPaymentForExportExcel(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          reference__icontains: fieldInput.reference__icontains,
          transactions__transaction_hash__icontains:
            fieldInput.transactions__transaction_hash__icontains,
          wallet__address__icontains: fieldInput.wallet__address__icontains,
          status: fieldInput.status,
          fixed_rate: fieldInput.fixed_rate,
          currency__name: fieldInput.currency__name,
          fee_paid_by_user: fieldInput.fee_paid_by_user,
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
    getPaymentForExportPdf(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          reference__icontains: fieldInput.reference__icontains,
          transactions__transaction_hash__icontains:
            fieldInput.transactions__transaction_hash__icontains,
          wallet__address__icontains: fieldInput.wallet__address__icontains,
          status: fieldInput.status,
          fixed_rate: fieldInput.fixed_rate,
          currency__name: fieldInput.currency__name,
          fee_paid_by_user: fieldInput.fee_paid_by_user,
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


  const acceptedDatePicker = () => {
    setIsShowAllTime(false);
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
          totalCount={countPage}
          fileName="PaymentsRepost"
          apply={() => applyFilter()}
          closeFilter={() => clearFilter()}
          isLoading={loadingData}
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
            <GridSection>
              <TextField
                placeholder={t('transactions.payinHash')}
                value={fieldInput.transactions__transaction_hash__icontains}
                onChange={(event) =>
                  setFieldInput({
                    ...fieldInput,
                    transactions__transaction_hash__icontains:
                      event.target.value,
                  })
                }
              />
            </GridSection>
            <GridSection>
              <TextField
                placeholder="Payin address"
                value={fieldInput.wallet__address__icontains}
                onChange={(event) =>
                  setFieldInput({
                    ...fieldInput,
                    wallet__address__icontains: event.target.value,
                  })
                }
              />
            </GridSection>
            <GridSection>
              <ZionSelect
                options={paymentsTransactionsStatus}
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
                options={paymentsTransactionsFixedRate}
                value={fieldInput.fixed_rate as string}
                callback={(e) =>
                  setFieldInput({
                    ...fieldInput,
                    fixed_rate: e as string,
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
                options={feePaidByUser}
                value={fieldInput.fee_paid_by_user}
                callback={(e) =>
                  setFieldInput({
                    ...fieldInput,
                    fee_paid_by_user: e as string,
                  })
                }
              />
            </GridSection>
            <Grid item xs={3}>
              <DateInput
                state={datePickerState}
                isAllTime={isShowAllTime}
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
        <TablePayments
          paymentsList={paymentList}
          isLoading={loadingData}
          count={countPage}
        />
        {data?.data.count === 0 && !loadingData && (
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
          page={currentPage}
          disabled={loadingData}
          onChange={(event, page) => {
            setFieldInput((prevFilterField) => {
              const newFilterField = {
                ...prevFilterField,
                offset: (page - 1) * 10,
              };
              getPaymentsTransactions(newFilterField);
              return newFilterField;
            });
            setCurrentPage(page);
          }}
        />
      )}
    </Box>
  );
};

export default Payments;
