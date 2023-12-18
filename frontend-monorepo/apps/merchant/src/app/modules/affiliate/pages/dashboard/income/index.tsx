import React, { FC, ReactNode, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import {
  FilterContainer,
  TableList,
  TableRowsLoader,
  DateInput,
  DatePicker,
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
import StyledContainer from '@merchant/app/modules/affiliate/core/styled/bottom-components';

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

const Income: FC = () => {
  const [inputValues, setInputValues] = useState({
    reference__icontains: '',
    email__icontains: '',
    created_at__gt: '',
    created_at__lt: '',
  });
  const [isShowAllTime, setIsShowAllTime] = useState(true);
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
      {
        id: currentShop?.id,
        params: {
          limit,
          offset,
          reference__icontains: inputValues.reference__icontains,
          email__icontains: inputValues.email__icontains,
          created_at__gt: inputValues.created_at__gt,
          created_at__lt: inputValues.created_at__lt,
        },
      },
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
    createdAtGt,
    createdAtLt,
  }: IFilterSessionIncome) => {
    getIncomes(
      {
        id: currentShop?.id,
        params: {
          limit,
          offset,
          reference__icontains: reference,
          email__icontains: email,
          created_at__gt: createdAtGt,
          created_at__lt: createdAtLt,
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

  const filterApply = (
    reference: string,
    email: string,
    createdAtGt: string,
    createdAtLt: string
  ) => {
    incomesFilter({
      limit: 10,
      offset: 0,
      reference,
      email,
      createdAtGt,
      createdAtLt,
    });
  };

  const closeFilter = () => {
    setIsShowAllTime(true);
    setInputValues({
      reference__icontains: '',
      email__icontains: '',
      created_at__gt: '',
      created_at__lt: '',
    });
    filterApply('', '', '', '');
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
          created_at__gt: inputValues.created_at__gt,
          created_at__lt: inputValues.created_at__lt,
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
          created_at__gt: inputValues.created_at__gt,
          created_at__lt: inputValues.created_at__lt,
        },
      },
      {
        onSuccess: (data) => {
          setDataDownloadPdf(data.data.results);
        },
      }
    );
  };

  const [datePickerState, setDatePickerState] = useState([
    {
      startDate: new Date(moment().startOf('month').toLocaleString()),
      key: 'selection',
      endDate: new Date(),
    },
  ]);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  const acceptedDatePicker = () => {
    setIsShowAllTime(false);
    setInputValues((prevState) => ({
      ...prevState,
      created_at__gt: moment(datePickerState[0].startDate)
        .startOf('day')
        .format('YYYY-MM-DD'),
      created_at__lt: moment(datePickerState[0].endDate)
        .endOf('day')
        .format('YYYY-MM-DD'),
    }));
    setIsDatePickerOpen(false);
  };

  return (
    <Box>
      <StyledContainer>
        <FilterContainer
          fileName="Incomes"
          apply={() =>
            filterApply(
              inputValues.reference__icontains,
              inputValues.email__icontains,
              inputValues.created_at__gt,
              inputValues.created_at__lt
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
                  <Typography variant="xxSmallMedium">
                    {validateString(row.email)}
                  </Typography>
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
      </StyledContainer>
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
    </Box>
  );
};

export default Income;
