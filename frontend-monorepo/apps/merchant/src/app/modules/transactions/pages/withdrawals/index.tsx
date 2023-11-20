import React, { FC, useEffect, useState } from 'react';
import TableWithdrawals from '@merchant/app/modules/transactions/pages/withdrawals/components/TableWithdrawals';
import { FilterContainer, ZionSelect } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import { GridContainer } from '@merchant/app/modules/transactions/pages/payments';
import { conversionsTransactionStatus } from '@merchant/app/modules/transactions/core/constant';
import TextField from '@mui/material/TextField';
import { useMutation } from '@tanstack/react-query';
import { transactions } from '@merchant/app/modules/transactions/core/services';
import { IWithdrawals } from '@merchant/app/modules/transactions/core/model';
import Pagination from '@mui/material/Pagination';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';
import { useTranslation } from 'react-i18next';

const Withdrawals: FC = () => {
  const { currentShop } = useShopContext();
  const [fieldInput, setFieldInput] = useState({
    status: '',
    reference__icontains: '',
    limit: 10,
    offset: 0,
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
    setFieldInput({
      status: '',
      reference__icontains: '',
      limit: 10,
      offset: 0,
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
    getWithdrawalForExportPdf(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          status: fieldInput.status,
          reference__icontains: fieldInput.reference__icontains,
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
        fileName="PaymentsRepost"
        apply={applyFilter}
        closeFilter={clearFilter}
        totalCount={countPage}
        isLoading={isLoadingGetData}
        isLoadingPdf={isLoadingPdf}
        isLoadingExcel={isLoadingExcel}
        dataForDownload={excelData}
        dataForDownloadPdf={dataDownloadPdf}
        dataExportExcel={() => downloadExcel()}
        dataExportPdf={() => downloadDataPdf()}
        applyPdf={() => downloadDataPdf()}
        applyExcel={() => downloadExcel()}
      >
        <Box display="flex" gap={2} flexWrap="wrap">
          <Grid container spacing={2}>
            <GridContainer>
              <ZionSelect
                options={conversionsTransactionStatus}
                value={fieldInput.status}
                callback={(e) => {
                  setFieldInput({
                    ...fieldInput,
                    status: e as string,
                  });
                }}
              />
            </GridContainer>
            <GridContainer>
              <TextField
                placeholder="Reference"
                value={fieldInput.reference__icontains}
                onChange={(event) =>
                  setFieldInput({
                    ...fieldInput,
                    reference__icontains: event.target.value,
                  })
                }
              />
            </GridContainer>
            {/* date picker position */}
            {/* <GridContainer>*/}
            {/*  <ZionSelect options={paymentsTransactionsCurrency} value={selectBoxTriple} callback={(e) => setSelectBoxTriple(e)} />*/}
            {/* </GridContainer>*/}
          </Grid>
        </Box>
      </FilterContainer>
      <TableWithdrawals
        withdrawals={withdrawalsList}
        isLoading={isLoadingGetData}
      />
      {data?.data.count === 0 && !isLoadingGetData && (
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
    </>
  );
};

export default Withdrawals;
