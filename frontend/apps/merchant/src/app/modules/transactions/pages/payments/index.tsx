import React, { FC, ReactNode, useEffect, useState } from 'react';
import { DateSelect, FilterContainer, ZionMultiSelect, ZionSelect } from '@new-zion/theme-ui';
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
import createColumnExcel from '@merchant/core/helper/createColumnExcel';
import { changeCoinCode } from '@new-zion/helper';

export interface IGridContainer {
  children: ReactNode;
}

const options = [
  'Oliver Hansen',
  'Van Henry',
  'April Tucker',
  'Ralph Hubbard',
  'Omar Alexander',
  'Carlos Abbott',
  'Miriam Wagner',
  'Bradley Wilkerson',
  'Virginia Andrews',
  'Kelly Snyder',
];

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
  const [columnExcel, setColumnExcel] = useState<object[]>([]);
  const { createColumn } = createColumnExcel({ setColumnExcel });
  const [fieldInput, setFieldInput] = useState<IFieldInput>({
    reference__icontains: '',
    transactions__transaction_hash__icontains: '',
    wallet__address__icontains: '',
    status__in: [],
    fixed_rate: '',
    currency__name: '',
    fee_paid_by_user: '',
    limit: 10,
    offset: 0,
    created_at__gt: '',
    created_at__lt: '',
    order_id__icontains: '',
    preliminary_transaction__id: '',
  });
  const [countPage, setCountPage] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [datePickerState, setDatePickerState] = useState<string[]>([]);
  const {
    mutate: getTransactions,
    isLoading: loadingData,
    data,
  } = useMutation(transactions.useGetPayments);

  const {
    mutate: getTransactionsForExport,
    isLoading: loadingDataForExport,
    data: dataForExport,
  } = useMutation(transactions.useGetPaymentsForExport);
  const { mutate: getCurrencies } = useMutation(
    transactions.useGetCurrenciesShop
  );

  const [currencyList, setCurrencyList] = useState<IOptionItemSelectBox[]>([]);
  const [filterProps, setFilterProps] = useState<any>();

  const getPaymentsTransactions = (filterParams: object | undefined) => {
    setFilterProps(filterParams);
    getTransactions(
      { id: currentShop?.id, params: filterParams },
      {
        onSuccess: ({ data }) => {
          setColumnExcel([]);
          if (data.count > 0) {
            createColumn(data.results[0]);
          }
          setPaymentList(data.results);
          setCountPage(data.count);
        },
      }
    );
  };

  const applyFilter = () => {
    setFieldInput((prevFilterField) => {
      const { status__in, ...newFilterField } = prevFilterField;
      const updatedFilterField = {
        ...newFilterField,
        offset: 0,
        status__in: fieldInput.status__in.join(','),
      };
      getPaymentsTransactions(updatedFilterField);
      return prevFilterField;
    });
    setCurrentPage(1);
  };

  const clearFilter = () => {
    setDatePickerState([]);
    setFieldInput({
      reference__icontains: '',
      transactions__transaction_hash__icontains: '',
      wallet__address__icontains: '',
      status__in: [],
      fixed_rate: '',
      currency__name: '',
      fee_paid_by_user: '',
      offset: 0,
      limit: 10,
      created_at__gt: '',
      created_at__lt: '',
      order_id__icontains: '',
      preliminary_transaction__id: '',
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
              label:
                changeCoinCode(item.coin_code) +
                `${
                  item.network_token_standard
                    ? ` (${item.network_token_standard})`
                    : ''
                }`,
              value: item.name,
            })
          );
          setCurrencyList(listItem);
        },
      }
    );
  }, [currentShop, currentShop?.id]);

  const { mutate: getPaymentForExportExcel, isLoading: isLoadingExcel } =
    useMutation(transactions.useGetPaymentsForExport);
  const { mutate: getPaymentForExportPdf, isLoading: isLoadingPdf } =
    useMutation(transactions.useGetPaymentsForExport);

  const [excelData, setExcelData] = useState();
  const formatAmount = (amount:string, coinCode:string, networkTokenStandard:string):string => {
    return `${amount} ${changeCoinCode(coinCode)}${networkTokenStandard ? ` (${networkTokenStandard})` : ''}`;
  };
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
          status_in: fieldInput.status__in.join(','),
          fixed_rate: fieldInput.fixed_rate,
          currency__name: fieldInput.currency__name,
          fee_paid_by_user: fieldInput.fee_paid_by_user,
          created_at__gt: fieldInput.created_at__gt,
          created_at__lt: fieldInput.created_at__lt,
          order_id__icontains: fieldInput.order_id__icontains,
          preliminary_transaction__id: fieldInput.preliminary_transaction__id,
        },
      },
      {
        onSuccess: (data) => {
          const excelData = data.data.results.map((item: any) => {
            const formattedReceivedAmount = formatAmount(item.received_amount, item.coin_code, item.network_token_standard);
            return {
              ...item,
              amount: formatAmount(item.amount, item.coin_code, item.network_token_standard),
              received_amount: formattedReceivedAmount,
              outcome_amount: formatAmount(item.outcome_amount, item.coin_code, item.network_token_standard),
              commission: formatAmount(item.commission, item.coin_code, item.network_token_standard),
              fee: formatAmount(item.fee, item.coin_code, item.network_token_standard),
              order_description: item.order_description ? item.order_description : '-',
              network_explorer_url: item.network_explorer_url ? item.network_explorer_url : '-',
              invoice_amount: `${item.invoice_amount || 0}`,
              created_at: moment(item.created_at).format('DD MMM YYYY, hh:mm a'),
            };
          });
          setExcelData(excelData);
        },
      }
    );
    return data?.data.results;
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
          status_in: fieldInput.status__in.join(','),
          fixed_rate: fieldInput.fixed_rate,
          currency__name: fieldInput.currency__name,
          fee_paid_by_user: fieldInput.fee_paid_by_user,
          created_at__gt: fieldInput.created_at__gt,
          created_at__lt: fieldInput.created_at__lt,
          order_id__icontains: fieldInput.order_id__icontains,
          preliminary_transaction__id: fieldInput.preliminary_transaction__id,
        },
      },
      {
        onSuccess: (data) => {
          const pdfData = data.data.results.map((item: any) => {
            return {
              reference: item.reference,
              amount: formatAmount(item.amount, item.coin_code, item.network_token_standard),
              received_amount: formatAmount(item.received_amount, item.coin_code, item.network_token_standard),
              outcome_amount: formatAmount(item.outcome_amount, item.coin_code, item.network_token_standard),
              commission: formatAmount(item.commission, item.coin_code, item.network_token_standard),
              fee: formatAmount(item.fee, item.coin_code, item.network_token_standard),
              invoice_amount: `${item.invoice_amount || 0}`,
              order_description: item.order_description ? item.order_description : '-',
              network_explorer_url: item.network_explorer_url ? item.network_explorer_url : '-',
              created_at: moment(item.created_at).format('DD MMM YYYY, hh:mm a'),
              modified_at: moment(item.modified_at).format('DD MMM YYYY, hh:mm a')
            };
          });
          setDataDownloadPdf(pdfData);
        },
      }
    );
  };

  const acceptedDatePicker = () => {
    if (datePickerState.length > 0) {
      setFieldInput((prevState) => ({
        ...prevState,
        created_at__gt: moment(datePickerState[0]?.toString())
          .startOf('day')
          .format(),
        created_at__lt: moment(datePickerState[1]?.toString())
          .endOf('day')
          .format(),
      }));
    }
  };

  const resetDatePicker = () => {
    setDatePickerState([]);
    setFieldInput((prevState) => ({
      ...prevState,
      created_at__gt: '',
      created_at__lt: '',
    }));
  };

  const handleStatusChange = (newStatus:any) => {
    setFieldInput((prev) => ({
      ...prev,
      status__in: newStatus,
    }));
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
          dataForDownloadExcel={excelData}
          setDataForDownloadExcel={setExcelData}
          dataForDownloadPdf={dataDownloadPdf}
          columnsExcel={columnExcel}
          dataExportExcel={downloadExcel}
          dataExportPdf={() => downloadDataPdf()}
          applyPdf={() => downloadDataPdf()}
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
                placeholder={t('transactions.walletAddress')}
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
              <TextField
                placeholder={t('transactions.orderId')}
                value={fieldInput.order_id__icontains}
                onChange={(event) =>
                  setFieldInput({
                    ...fieldInput,
                    order_id__icontains: event.target.value,
                  })
                }
              />
            </GridSection>
            <GridSection>
              <TextField
                placeholder={t('transactions.invoiceId')}
                value={fieldInput.preliminary_transaction__id}
                onChange={(event) =>
                  setFieldInput({
                    ...fieldInput,
                    preliminary_transaction__id: event.target.value,
                  })
                }
              />
            </GridSection>
            <Grid item xs={12} lg={12} xl={3.5}>
              <ZionMultiSelect
                options={paymentsTransactionsStatus}
                selectedStatus={fieldInput.status__in}
                setSelectedStatus={handleStatusChange}
              />
            </Grid>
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
            <GridSection>
              <DateSelect
                applySelectDatePicker={acceptedDatePicker}
                resetSelectDatePicker={resetDatePicker}
                setDatePicker={setDatePickerState}
                datePickerVal={datePickerState}
              />
            </GridSection>
          </Grid>
        </FilterContainer>
        <TablePayments
          paymentsList={paymentList}
          isLoading={loadingData}
          count={countPage}
          getPaymentsTransactions={getPaymentsTransactions}
          filterProps={filterProps}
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
              const { status__in, ...newFilterField } = prevFilterField;
              const updatedFilterField = {
                ...newFilterField,
                offset: (page - 1) * 10,
                status__in: fieldInput.status__in.join(','),
              };
              getPaymentsTransactions(updatedFilterField);
              return prevFilterField;
            });
            setCurrentPage(page);
          }}
        />
      )}
    </Box>
  );
};

export default Payments;
