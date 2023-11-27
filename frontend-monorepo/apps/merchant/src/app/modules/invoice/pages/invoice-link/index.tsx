import React, {FC, ReactNode, useEffect, useState} from 'react';
import Box from '@mui/material/Box';
import {DateInput, DatePicker, FilterContainer, ZionBaseCard,} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import {useNavigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {invoiceLink} from './core/service';
import Pagination from '@mui/material/Pagination';
import {IInvoiceListDto, IResponse,} from '@merchant/app/modules/invoice/core/model';
import ModalWatchTableItem from './core/component/ModalWatchTableItem';
import TableInvoiceLink from './core/component/TableInvoiceLink';
import {useMutation} from '@tanstack/react-query';
import DrawerInvoiceLink from '@merchant/app/modules/invoice/pages/invoice-link/core/component/DrawerInvoiceLink';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import Typography from '@mui/material/Typography';
import {ZionColor} from '@mui/material/styles/createPalette';
import moment from 'moment';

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

const InvoiceLink: FC = () => {
  const { currentShop } = useShopContext();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [filterField, setFilterField] = useState({
    reference__icontains: '',
    order_id__icontains: '',
    limit: 10,
    offset: 0,
    created_at__gt: '',
    created_at__lt: '',
  });
  const [countInvoice, setCountInvoice] = useState<number>(0);
  const [informationModal, setInformationModal] = useState<IInvoiceListDto>({
    amount: '',
    commission_paid_by_user: null,
    created_at: '',
    currency: '',
    fee_paid_by_user: null,
    fixed_rate: false,
    id: '',
    modified_at: '',
    order_description: null,
    order_id: null,
    reference: '',
    standard_amount: '',
  });
  const [invoiceList, setInvoiceList] = useState<IInvoiceListDto[]>([]);
  const [pagePaginationCurrent, setPagePaginationCurrent] = useState(1);
  const [isShowDatePicker, setShowDatePicker] = useState(true);

  const {
    mutate: getInvoiceLink,
    isLoading: isLoadingGetInformation,
    data,
  } = useMutation(invoiceLink.useGetInvoiceLinkList);

  const { mutate: getInvoiceLinkForExportExcel, isLoading: isLoadingExcel } =
    useMutation(invoiceLink.useGetInvoiceLinkList);
  const { mutate: getInvoiceLinkForExportPdf, isLoading: isLoadingPdf } =
    useMutation(invoiceLink.useGetInvoiceLinkList);
  // -----------------------------methods------------------------------------
  const fillDataForInvoiceTable = (data: IResponse, count: number) => {
    const invoiceList: IInvoiceListDto[] = [];
    data.results.map((item: IInvoiceListDto) => {
      invoiceList.push(item);
    });
    setInvoiceList(invoiceList);
    setCountInvoice(count);
  };

  const getInvoiceLinkInformation = (filterParams: object | undefined) => {
    getInvoiceLink(
      { id: currentShop?.id, params: filterParams },
      {
        onSuccess: ({ data }) => fillDataForInvoiceTable(data, data.count),
      }
    );
  };

  const clearFilter = () => {
    setShowDatePicker(true)
    setFilterField({
      reference__icontains: '',
      order_id__icontains: '',
      created_at__lt: '',
      created_at__gt: '',
      offset: 0,
      limit: 10,
    });
    setPagePaginationCurrent(1);
    getInvoiceLinkInformation(undefined);
  };

  // ------------------------------------------------useEffect ----------
  useEffect(() => {
    getInvoiceLinkInformation(undefined);
  }, [currentShop, currentShop?.id]);
  const [excelData, setExcelData] = useState();
  const downloadExcel = () => {
    getInvoiceLinkForExportExcel(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          reference__icontains: filterField.reference__icontains,
          order_id__icontains: filterField.order_id__icontains,
          created_at__gt: filterField.created_at__gt,
          created_at__lt: filterField.created_at__lt,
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
    getInvoiceLinkForExportPdf(
      {
        id: currentShop?.id,
        params: {
          limit: 9999,
          offset: null,
          reference__icontains: filterField.reference__icontains,
          order_id__icontains: filterField.order_id__icontains,
          created_at__gt: filterField.created_at__gt,
          created_at__lt: filterField.created_at__lt,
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
    console.log(new Date(datePickerState[0].startDate), 'datePickerState[0].startDate')
    setShowDatePicker(false);
    setFilterField((prevState) => ({
      ...prevState,
      created_at__gt: moment
      (datePickerState[0].startDate)
        .startOf('day')
        .format(),
      created_at__lt: moment
      (datePickerState[0].endDate)
        .endOf('day')
        .format(),
    }));
    setIsDatePickerOpen(false);
  };

  return (
    <>
      <ZionBaseCard
        title={t('invoiceTools.createInvoiceLink')}
        labelButton={t('global.create')}
        description={t('invoiceTools.createInvoiceLinkDescription')}
        callBack={() => navigate('/invoice-tools/invoice/create-invoice')}
        moreDescription={t('invoiceTools.invoiceLinkMorDescription')}
      >
        <Box>
          <FilterContainer
            fileName="Report-invoice"
            isLoading={isLoadingGetInformation}
            isLoadingPdf={isLoadingPdf}
            apply={() => getInvoiceLinkInformation(filterField)}
            totalCount={countInvoice}
            closeFilter={() => clearFilter()}
            isLoadingExcel={isLoadingExcel}
            dataForDownload={excelData}
            dataForDownloadPdf={dataDownloadPdf}
            dataExportExcel={() => downloadExcel()}
            dataExportPdf={() => downloadDataPdf()}
            applyPdf={() => {
              getInvoiceLinkForExportPdf({
                id: currentShop?.id,
                params: {
                  reference__icontains: filterField.reference__icontains,
                  order_id__icontains: filterField.order_id__icontains,
                  created_at__gt: filterField.created_at__gt,
                  created_at__lt: filterField.created_at__lt,
                },
              });
            }}
            applyExcel={() => {
              getInvoiceLinkForExportExcel({
                id: currentShop?.id,
                params: {
                  reference__icontains: filterField.reference__icontains,
                  order_id__icontains: filterField.order_id__icontains,
                  created_at__gt: filterField.created_at__gt,
                  created_at__lt: filterField.created_at__lt,
                },
              });
            }}
          >
            <Box display="flex" gap={2} flexWrap="wrap">
              <Grid container spacing={2}>
                <GridContainer>
                  <TextField
                    value={filterField.reference__icontains}
                    placeholder={t('global.reference')}
                    onChange={(event) =>
                      setFilterField({
                        ...filterField,
                        reference__icontains: event.target.value,
                      })
                    }
                  />
                </GridContainer>
                <GridContainer>
                  <TextField
                    value={filterField.order_id__icontains}
                    placeholder={t('global.orderId')}
                    onChange={(event) =>
                      setFilterField({
                        ...filterField,
                        order_id__icontains: event.target.value,
                      })
                    }
                  />
                </GridContainer>
                <Grid item xs={3}>
                  <DateInput
                    state={datePickerState}
                    isAllTime={isShowDatePicker}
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
        </Box>
        <TableInvoiceLink
          invoiceList={invoiceList}
          setInformationModal={(item) => setInformationModal(item)}
          setIsOpen={() => setIsOpen(true)}
          isLoading={isLoadingGetInformation}
        />
        {data?.data.count === 0 && !isLoadingGetInformation && (
          <Box textAlign="left" padding="0 0 20px 20px">
            <Typography
              variant="xMedium"
              color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
            >
              {t('global.NoDataYet')}
            </Typography>
          </Box>
        )}
      </ZionBaseCard>
      <ModalWatchTableItem
        itemsModal={informationModal}
        setIsOpen={setIsOpen}
        isOpen={isOpen}
      />
      <DrawerInvoiceLink
        invoiceList={informationModal}
        drawerPosition="bottom"
        open={isOpen}
        setOpen={setIsOpen}
      />
      <Box mt={2}>
        {data?.data.count !== 0 && !isLoadingGetInformation && (
          <Pagination
            shape="rounded"
            onChange={(event, page) => {
              setPagePaginationCurrent(page);
              setFilterField((prevFilterField) => {
                const newFilterField = {
                  ...prevFilterField,
                  offset: (page - 1) * 10,
                };
                getInvoiceLinkInformation(newFilterField);
                return newFilterField;
              });
            }}
            count={Math.ceil(countInvoice / 10)}
            page={pagePaginationCurrent}
            disabled={isLoadingGetInformation}
          />
        )}
      </Box>
    </>
  );
};

export default InvoiceLink;
