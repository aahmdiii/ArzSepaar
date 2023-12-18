import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import {
  DateInput,
  DatePicker,
  FilterContainer,
  TableList,
  TableRowsLoader,
  ZionSelect,
} from '@new-zion/theme-ui';
import React, { FC, ReactNode, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import TextField from '@mui/material/TextField';
import TableCell from '@mui/material/TableCell';
import Pagination from '@mui/material/Pagination';
import TableRow from '@mui/material/TableRow';
import {
  headerTableWithdrawalHistory,
  headerMobileTableWithdrawalHistory,
} from '../core/constant';
import { useMutation } from '@tanstack/react-query';
import { affiliateService } from '../../../core/services';
import Stack from '@mui/material/Stack';
import {
  IFilterSessionWithdrawal,
  IWithdrawalHistory,
} from '../../../core/model';
import moment from 'moment/moment';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { status } from '../../../core/constant';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';
import StyledContainer from '@merchant/app/modules/affiliate/core/styled/bottom-components';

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

const WithdrawalHistory: FC = () => {
  const { t } = useTranslation();
  const { currentShop } = useShopContext();
  const [isShowAllTime, setIsShowAllTime] = useState(true);
  const [withdrawalData, setWithdrawalData] = useState<IWithdrawalHistory[]>();
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const [inputValues, setInputValues] = useState({
    reference__icontains: '',
    address__icontains: '',
    status: '',
    created_at__gt: '',
    created_at__lt: '',
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getWithdrawal,
    data,
    isLoading: loading,
  } = useMutation(affiliateService.useWithdrawalHistory);
  useEffect(() => {
    getWithdrawal(
      { id: currentShop?.id, params: { limit: 10, offset: 0 } },
      {
        onSuccess: ({ data }) => {
          setWithdrawalData(data?.results);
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
    getWithdrawal(
      {
        id: currentShop?.id,
        params: {
          limit,
          offset,
          status: inputValues.status,
          address__icontains: inputValues.address__icontains,
          reference__icontains: inputValues.reference__icontains,
        },
      },
      {
        onSuccess: ({ data }) => {
          setWithdrawalData(data?.results);
        },
      }
    );
    setPage(newPage);
  };

  const withdrawalsFilter = ({
    limit,
    offset,
    reference,
    address,
    status,
    createAtGt,
    createAtLt,
  }: IFilterSessionWithdrawal) => {
    getWithdrawal(
      {
        id: currentShop?.id,
        params: {
          limit,
          offset,
          reference__icontains: reference,
          address__icontains: address,
          status,
          created_at__gt: createAtGt,
          created_at__lt: createAtLt,
        },
      },
      {
        onSuccess: ({ data }) => {
          setWithdrawalData(data?.results);
          setPageCount(Math.ceil(data.count / 10));
          setTotalCount(data.count);
        },
      }
    );
  };

  const filterApply = (
    reference: string,
    address: string,
    status: string,
    createAtGt: string,
    createAtLt: string
  ) => {
    withdrawalsFilter({
      limit: 10,
      offset: 0,
      reference,
      address,
      status,
      createAtGt,
      createAtLt,
    });
  };

  const closeFilter = () => {
    setIsShowAllTime(true);
    setInputValues({
      reference__icontains: '',
      address__icontains: '',
      status: '',
      created_at__gt: '',
      created_at__lt: '',
    });
    filterApply('', '', '', '', '');
  };
  const handleInputChange = (field: string, value: string | number) => {
    setInputValues({ ...inputValues, [field]: value });
  };

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const dataTableLabel = () => {
    if (isMobile) {
      return headerMobileTableWithdrawalHistory;
    }
    return headerTableWithdrawalHistory;
  };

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
          status: inputValues.status,
          address__icontains: inputValues.address__icontains,
          reference__icontains: inputValues.reference__icontains,
        },
      },
      {
        onSuccess: (data) => {
          setDataDownloadPdf(data.data.results);
        },
      }
    );
  };

  const [datePickerField, setDatePickerField] = useState([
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
      created_at__gt: moment(datePickerField[0].startDate)
        .startOf('day')
        .format('YYYY-MM-DD'),
      created_at__lt: moment(datePickerField[0].endDate)
        .endOf('day')
        .format('YYYY-MM-DD'),
    }));
    setIsDatePickerOpen(false);
  };

  return (
    <Box>
      <StyledContainer>
        <FilterContainer
          fileName="Withdrawal historys"
          apply={() =>
            filterApply(
              inputValues.reference__icontains,
              inputValues.address__icontains,
              inputValues.status,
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
                  placeholder={t('tables.address')}
                  value={inputValues.address__icontains}
                  onChange={(e) =>
                    handleInputChange('address__icontains', e.target.value)
                  }
                />
              </GridContainer>
              <GridContainer>
                <ZionSelect
                  options={status}
                  value={inputValues.status}
                  callback={(e) => handleInputChange('status', e)}
                />
              </GridContainer>
            </Grid>
            <Grid item xs={3}>
              <DateInput
                state={datePickerField}
                isAllTime={isShowAllTime}
                setShow={() => setIsDatePickerOpen(true)}
              />
              <DatePicker
                isOpen={isDatePickerOpen}
                setModalOpen={setIsDatePickerOpen}
                state={datePickerField}
                setState={setDatePickerField}
                hasDateRange={true}
                hasDatePicker={true}
                onAccept={acceptedDatePicker}
              />
            </Grid>
          </Box>
        </FilterContainer>
        <TableList headerCells={dataTableLabel()}>
          {withdrawalData ? (
            withdrawalData?.map((row) => (
              <TableRow key={row.id}>
                <TableCell align="center">{row.reference}</TableCell>
                <TableCell align="center">{row.amount}</TableCell>
                <TableCell
                  align="center"
                  sx={{ display: isMobile ? 'none' : 'table-cell' }}
                >
                  {row.address}
                </TableCell>
                <TableCell align="center">
                  <Box>
                    {moment
                      .utc(new Date(row.created_at).toISOString())
                      .format('D MMM YYYY, hh:mma')}
                  </Box>
                </TableCell>
                <TableCell
                  align="center"
                  sx={{ display: isMobile ? 'none' : 'table-cell' }}
                >
                  <Box>
                    {moment
                      .utc(new Date(row.modified_at).toISOString())
                      .format('D MMM YYYY, hh:mma')}
                  </Box>
                </TableCell>
                <TableCell
                  sx={{ display: isMobile ? 'none' : 'table-cell' }}
                  align="center"
                >
                  {row.status}
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRowsLoader rowsNum={10} column={6} />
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

export default WithdrawalHistory;
