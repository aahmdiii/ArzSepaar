import React, { FC, ReactNode, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import {
  FilterContainer,
  TableList,
  TableRowsLoader,
} from '@new-zion/theme-ui';
import { useTranslation } from 'react-i18next';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Typography from '@mui/material/Typography';
import Pagination from '@mui/material/Pagination';
import { incomeListHeaderTable } from '@merchant/app/modules/affiliate/pages/dashboard/core/constant';
import { useMutation } from '@tanstack/react-query';
import { affiliateService } from '../../../core/services';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import { IFilterSessionIncome, IIncomes } from '../../../core/model';
import moment from 'moment';
import Stack from '@mui/material/Stack';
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

const Income: FC = () => {
  const [inputValues, setInputValues] = useState({
    reference__icontains: '',
    email__icontains: '',
  });
  const [totalCount, setTotalCount] = useState(0);
  const { t } = useTranslation();
  const [incomesData, setIncomesData] = useState<IIncomes[] | undefined>();
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const { currentShop } = useShopContext();
  const {
    mutate: getIncomes,
    data,
    isLoading: loading,
  } = useMutation(affiliateService.useAffiliateIncome);
  useEffect(() => {
    getIncomes(
      { id: currentShop?.id, params: { limit: 10, offset: 0 } },
      {
        onSuccess: ({ data }) => {
          setIncomesData(data?.results);
          if (data) {
            setPageCount(Math.ceil(data.count / 10));
            setTotalCount(data.count);
          }
        },
      }
    );
  }, []);

  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getIncomes(
      { id: currentShop?.id, params: { limit, offset } },
      {
        onSuccess: ({ data }) => {
          setIncomesData(data?.results);
        },
      }
    );
    setPage(newPage);
  };

  const incomesFilter = ({
    limit,
    offset,
    reference,
    email,
  }: IFilterSessionIncome) => {
    getIncomes(
      {
        id: currentShop?.id,
        params: {
          limit,
          offset,
          reference__icontains: reference,
          email__icontains: email,
        },
      },
      {
        onSuccess: ({ data }) => {
          setIncomesData(data?.results);
          setPageCount(Math.ceil(data.count / 10));
          setTotalCount(data.count);
        },
      }
    );
  };

  const filterApply = (reference: string, email: string) => {
    incomesFilter({
      limit: 10,
      offset: 0,
      reference,
      email,
    });
  };

  const closeFilter = () => {
    setInputValues({
      reference__icontains: '',
      email__icontains: '',
    });
    filterApply('', '');
  };
  const handleInputChange = (field: string, value: string | number) => {
    setInputValues({ ...inputValues, [field]: value });
  };

  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };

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
    getIncomeForExportPdf(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          reference__icontains: inputValues.reference__icontains,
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

  return (
    <>
      <FilterContainer
        fileName="Incomes"
        apply={() =>
          filterApply(
            inputValues.reference__icontains,
            inputValues.email__icontains
          )
        }
        isLoading={loading}
        closeFilter={() => {
          closeFilter();
        }}
        totalCount={totalCount}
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
            <Grid item xs={12} lg={12} xl={3}>
              <TextField placeholder="Reference" />
            </Grid>
          </Grid>
        </Box>
      </FilterContainer>
      <TableList headerCells={incomeListHeaderTable}>
        {incomesData ? (
          incomesData?.map((row) => (
            <TableRow key={row.id}>
              <TableCell align="center">
                {validateString(row.reference)}
              </TableCell>
              <TableCell align="center">{row.estimated_amount}</TableCell>
              <TableCell align="center">
                <Box>
                  {moment
                    .utc(new Date(row.created_at).toISOString())
                    .format('D MMM YYYY, hh:mma')}
                </Box>
              </TableCell>
              <TableCell align="center">
                <Typography>{validateString(row.email)}</Typography>
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRowsLoader rowsNum={10} column={4} />
        )}
      </TableList>
      {data?.data.count === 0 && !loading && (
        <Box textAlign="left" padding="0 0 20px 20px">
          <Typography
            variant="xMedium"
            color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
          >
            {t('global.NoDataYet')}
          </Typography>
        </Box>
      )}
      {data?.data.count > 0 && !loading && (
        <Stack padding="10px">
          <Pagination
            count={pageCount}
            page={page}
            shape="rounded"
            onChange={handleChangePage}
            size="small"
          />
        </Stack>
      )}
    </>
  );
};

export default Income;
