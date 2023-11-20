import React, { FC, ReactNode, useEffect, useState } from 'react';
import { FilterContainer, ZionSelect } from '@new-zion/theme-ui';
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

export interface IGridContainer {
  children: ReactNode;
}

export const GridContainer: FC<IGridContainer> = ({ children }) => {
  return (
    <Grid item xs={12} sm={12} md={6} lg={6} xl={4}>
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
  });
  const [countPage, setCountPage] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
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
              label: item.currency_name,
              value: item.currency_name,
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
        },
      },
      {
        onSuccess: (data) => {
          setDataDownloadPdf(data.data.results);
        },
      }
    );
  };

  return (
    <>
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
        <Box display="flex" flexDirection="column" gap={2}>
          <Box display="flex" gap={2} flexWrap="wrap">
            <Grid container spacing={2}>
              <GridContainer>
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
              </GridContainer>
              <GridContainer>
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
              </GridContainer>
              <GridContainer>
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
              </GridContainer>
            </Grid>
          </Box>
          <Box display="flex" gap={2} flexWrap="wrap">
            <Grid container spacing={2}>
              <GridContainer>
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
              </GridContainer>
              <GridContainer>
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
              </GridContainer>
              <GridContainer>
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
              </GridContainer>
            </Grid>
          </Box>
          <Box display="flex" gap={2} flexWrap="wrap">
            <Grid container spacing={2}>
              <GridContainer>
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
              </GridContainer>
              {/* Date picker */}
              {/* <Grid item xs={12} lg={12} xl={3}>*/}
              {/*  <TextField placeholder="Reference" />*/}
              {/* </Grid>*/}
            </Grid>
          </Box>
        </Box>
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
    </>
  );
};

export default Payments;
