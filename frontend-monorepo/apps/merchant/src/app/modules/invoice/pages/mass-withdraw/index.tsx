import React, { FC, useEffect, useState } from 'react';
import {
  DateInput,
  DatePicker,
  FilterContainer,
  ZionBaseCard,
} from '@new-zion/theme-ui';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import TableSection from './components/TableSection';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import { useMutation } from '@tanstack/react-query';
import { massWithdrawal } from '../../core/service';
import {
  IMassWithdrawal,
  IWithdrawalInfo,
} from '@merchant/app/modules/invoice/core/model';
import ModalReadOnlyMassWithdrawal from './components/ModalReadOnlyMssWithdrawals';
import DrawerMassWithdrawal from '@merchant/app/modules/invoice/pages/mass-withdraw/components/DrawerMassWithdrawal';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import { IGridSection } from '@merchant/app/modules/invoice/core/model';
import { IFilterSession } from '@merchant/app/modules/invoice/core/model';
import moment from 'moment/moment';

export const GridSection: FC<IGridSection> = ({ children }) => {
  return (
    <Grid item xs={12} xl={4}>
      {children}
    </Grid>
  );
};

const MassPayouts: FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentShop } = useShopContext();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isShowDatePickerAllTime, setShowDatePickerAllTime] = useState(true);
  const [informationModal, setInformationModal] = useState<IWithdrawalInfo>();
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const [massWithdrawalList, setMassWithdrawalList] = useState<
    IMassWithdrawal[]
  >([]);
  const [inputValues, setInputValues] = useState({
    reference__icontains: '',
    created_at__gt: '',
    created_at__lt: '',
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getMassWithdrawal,
    isLoading,
    data,
  } = useMutation(massWithdrawal.useGetMassWithdrawal);

  useEffect(() => {
    getMassWithdrawal(
      { id: currentShop?.id, params: { limit: 10, offset: 0 } },
      {
        onSuccess: ({ data }) => {
          setMassWithdrawalList(data.results);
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
    getMassWithdrawal(
      { id: currentShop?.id, params: { limit, offset } },
      {
        onSuccess: ({ data }) => {
          setMassWithdrawalList(data?.results);
        },
      }
    );
    setPage(newPage);
  };

  const massWithdrawalFilter = ({
    limit,
    offset,
    reference,
    createdAtGt,
    createdAtLt,
  }: IFilterSession) => {
    getMassWithdrawal(
      {
        id: currentShop?.id,
        params: {
          limit,
          offset,
          reference__icontains: reference,
          created_at__gt: createdAtGt,
          created_at__lt: createdAtLt,
        },
      },
      {
        onSuccess: ({ data }) => {
          setMassWithdrawalList(data?.results);
          if (data) {
            setPageCount(Math.ceil(data.count / 10));
            setTotalCount(data.count);
          }
        },
      }
    );
  };
  const handleInputChange = (field: string, value: string) => {
    setInputValues({ ...inputValues, [field]: value });
  };
  const filterApply = (
    reference: string,
    createdAtGt: string,
    createdAtLt: string
  ) => {
    massWithdrawalFilter({
      limit: 10,
      offset: 0,
      reference,
      createdAtGt,
      createdAtLt,
    });
  };

  const closeFilter = () => {
    setShowDatePickerAllTime(true);
    setInputValues({
      reference__icontains: '',
      created_at__gt: '',
      created_at__lt: '',
    });
    filterApply('', '', '');
  };

  const { mutate: getMassWithdrawalForExportExcel, isLoading: isLoadingExcel } =
    useMutation(massWithdrawal.useGetMassWithdrawal);
  const { mutate: getMassWithdrawalForExportPdf, isLoading: isLoadingPdf } =
    useMutation(massWithdrawal.useGetMassWithdrawal);

  const [excelData, setExcelData] = useState();
  const downloadExcel = () => {
    getMassWithdrawalForExportExcel(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          reference__icontains: inputValues.reference__icontains,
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
    getMassWithdrawalForExportPdf(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          reference__icontains: inputValues.reference__icontains,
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
    setInputValues((prevState) => ({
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
      <ZionBaseCard
        isLine={true}
        title="analytics.massPayouts.title"
        description="analytics.massPayouts.describe"
        moreDescription={t('analytics.massPayouts.moreDescribe')}
        callBack={() => navigate('/invoice-tools/mass-withdraw/create')}
        labelButton={t('global.create')}
      >
        <FilterContainer
          fileName="Report mass withdrawal"
          isLoading={isLoading}
          closeFilter={closeFilter}
          apply={() =>
            filterApply(
              inputValues.reference__icontains,
              inputValues.created_at__gt,
              inputValues.created_at__lt
            )
          }
          totalCount={totalCount}
          isLoadingPdf={isLoadingPdf}
          isLoadingExcel={isLoadingExcel}
          dataForDownload={excelData}
          dataForDownloadPdf={dataDownloadPdf}
          dataExportExcel={() => downloadExcel()}
          dataExportPdf={() => downloadDataPdf()}
          applyPdf={() => {
            getMassWithdrawalForExportPdf({
              id: currentShop?.id,
              params: {
                reference__icontains: inputValues.reference__icontains,
                created_at__gt: inputValues.created_at__gt,
                created_at__lt: inputValues.created_at__lt,
              },
            });
          }}
          applyExcel={() => {
            getMassWithdrawalForExportExcel({
              id: currentShop?.id,
              params: {
                reference__icontains: inputValues.reference__icontains,
                created_at__gt: inputValues.created_at__gt,
                created_at__lt: inputValues.created_at__lt,
              },
            });
          }}
        >
          <Grid container gap={1}>
            <GridSection>
              <TextField
                placeholder="Reference"
                value={inputValues.reference__icontains}
                onChange={(e) =>
                  handleInputChange('reference__icontains', e.target.value)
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
        <TableSection
          massWithdrawalList={massWithdrawalList}
          setInformationModal={(item) => setInformationModal(item)}
          setIsOpen={() => setIsOpen(true)}
          isLoading={isLoading}
        />
        {data?.data.count === 0 && !isLoading && (
          <Box textAlign="left" padding="0 0 20px 20px">
            <Typography
              variant="xMedium"
              color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
            >
              {t('global.NoDataYet')}
            </Typography>
          </Box>
        )}
        <ModalReadOnlyMassWithdrawal
          isLoading={isLoading}
          informationModal={informationModal}
          isOpen={isOpen}
          setIsOpen={setIsOpen}
        />
        <DrawerMassWithdrawal
          isLoading={isLoading}
          informationModal={informationModal}
          isOpen={isOpen}
          setIsOpen={setIsOpen}
        />
      </ZionBaseCard>
      {data?.data.count > 0 && !isLoading && (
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

export default MassPayouts;
