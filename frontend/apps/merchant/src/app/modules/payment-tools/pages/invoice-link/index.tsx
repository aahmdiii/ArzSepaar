import React, {FC, ReactNode, useEffect, useState} from 'react';
import Box from '@mui/material/Box';
import {
  DateSelect,
  FilterContainer,
  ArzSepaarBaseCard, ArzSepaarSelect
} from '@new-arzsepaar/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import {useNavigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {invoiceLink} from './core/service';
import Pagination from '@mui/material/Pagination';
import {
  IInvoiceListDto,
  IResponse,
} from '@merchant/app/modules/payment-tools/core/model';
import ModalWatchTableItem from './core/component/ModalWatchTableItem';
import TableInvoiceLink from './core/component/TableInvoiceLink';
import { useMutation } from '@tanstack/react-query';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import Typography from '@mui/material/Typography';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';
import moment from 'moment-timezone';
import createColumnExcel from '@merchant/core/helper/createColumnExcel';
import { orderingForInvoice } from '@merchant/app/modules/payment-tools/pages/invoice-link/core/constant';
import useFormattedDate from '@merchant/core/hooks/useFormattedDate';

export interface IGridContainer {
  children: ReactNode;
}

export const GridContainer: FC<IGridContainer> = ({children}) => {
  return (
    <Grid item xs={12} sm={12} md={12} lg={6} xl={4}>
      {children}
    </Grid>
  );
};

const InvoiceLink: FC = () => {
  const {currentShop, profile} = useShopContext();
  const navigate = useNavigate();
  const {t} = useTranslation();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [filterField, setFilterField] = useState({
    reference__icontains: '',
    order_id__icontains: '',
    limit: 10,
    offset: 0,
    created_at__gt: '',
    created_at__lt: '',
    ordering: '-created_at'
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
    coin_code: '',
    coin_name: '',
    network_token_standard: ''
  });
  const [invoiceList, setInvoiceList] = useState<IInvoiceListDto[]>([]);
  const [pagePaginationCurrent, setPagePaginationCurrent] = useState(1);
  const [columnExcel, setColumnExcel] = useState<object[]>([]);
  const { createColumn } = createColumnExcel({ setColumnExcel } );
  const [datePickerState, setDatePickerState] = useState<string[]>([]);
  const {
    mutate: getInvoiceLink,
    isLoading: isLoadingGetInformation,
    data,
  } = useMutation(invoiceLink.useGetInvoiceLinkList);

  const {mutate: getInvoiceLinkForExportExcel, isLoading: isLoadingExcel} =
    useMutation(invoiceLink.useGetInvoiceLinkList);
  const {mutate: getInvoiceLinkForExportPdf, isLoading: isLoadingPdf} =
    useMutation(invoiceLink.useGetInvoiceLinkList);
  // -----------------------------methods------------------------------------
  const fillDataForInvoiceTable = (data: IResponse, count: number) => {
    const invoiceList: IInvoiceListDto[] = [];
    data.results.map((item: IInvoiceListDto) => {
      invoiceList.push(item);
    });
    if (count > 0) {
      createColumn(data.results[0]);
    }
    setInvoiceList(invoiceList);
    setCountInvoice(count);
  };

  const getInvoiceLinkInformation = (filterParams: object | undefined) => {
    getInvoiceLink(
      {id: currentShop?.id, params: filterParams},
      {
        onSuccess: ({data}) => fillDataForInvoiceTable(data, data.count),
      }
    );
  };

  const clearFilter = () => {
    setFilterField({
      reference__icontains: '',
      order_id__icontains: '',
      created_at__lt: '',
      created_at__gt: '',
      ordering: '-created_at',
      offset: 0,
      limit: 10,
    });
    setPagePaginationCurrent(1);
    setDatePickerState([]);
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
          ordering: filterField.ordering,
          created_at__gt: filterField.created_at__gt,
          created_at__lt: filterField.created_at__lt,
        },
      },
      {
        onSuccess: (data) => {
          const invoiceData = data.data.results.map((item:any) => {
              return ({
                ...item,
                created_at: moment(item.created_at).tz(profile.timezone).format('DD MMM YYYY, hh:mm a'),
                modified_at: moment(item.modified_at).tz(profile.timezone).format('DD MMM YYYY, hh:mm a'),
              })
          });
          setExcelData(invoiceData);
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
          ordering: filterField.ordering,
          created_at__gt: filterField.created_at__gt,
          created_at__lt: filterField.created_at__lt,
        },
      },
      {
        onSuccess: (data) => {
          const pdfData = data.data.results.map((item:any) => {
            return ({
              ...item,
              created_at: useFormattedDate(item.created_at,'DD MMM YYYY, hh:mm a'),
              modified_at: useFormattedDate(item.modified_at,'DD MMM YYYY, hh:mm a'),
            })
          });
          setDataDownloadPdf(pdfData);
        },
      }
    );
  };


  const acceptedDatePicker = () => {
    if (datePickerState.length > 0) {
      setFilterField((prevState) => ({
        ...prevState,
        created_at__gt: moment(datePickerState[0]?.toString())
          .startOf('day')
          .format(),
        created_at__lt: moment(datePickerState[1]?.toString()).endOf('day').format(),
      }));
    }
  };

  const resetDatePicker = () => {
    setDatePickerState([]);
    setFilterField(prevState => ({
      ...prevState,
      created_at__gt: '',
      created_at__lt: ''
    }))
  }

  return (
    <>
      <ArzSepaarBaseCard
        title={t('global.invoices')}
        labelButton={currentShop?.membership?.payments_tools !== 'CHANGE' && currentShop?.membership !== null ? undefined : t('global.create')}
        description={t('invoiceTools.createInvoiceLinkDescription')}
        callBack={() => navigate('/payment-tools/invoices/create-payment-tools')}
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
            dataForDownloadPdf={dataDownloadPdf}
            dataExportExcel={downloadExcel}
            dataForDownloadExcel={excelData}
            setDataForDownloadExcel={setExcelData}
            columnsExcel={columnExcel}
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
                  <ArzSepaarSelect
                    options={orderingForInvoice}
                    value={filterField.ordering}
                    callback={(e) =>
                      setFilterField({
                        ...filterField,
                        ordering: e as string,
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
                <Grid item xs={12} lg={5} xl={3.5}>
                  <DateSelect
                    applySelectDatePicker={acceptedDatePicker}
                    resetSelectDatePicker={resetDatePicker}
                    setDatePicker={setDatePickerState}
                    datePickerVal={datePickerState}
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
              color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['100']}
            >
              {t('global.NoDataYet')}
            </Typography>
          </Box>
        )}
      </ArzSepaarBaseCard>
      <ModalWatchTableItem
        itemsModal={informationModal}
        setIsOpen={setIsOpen}
        isOpen={isOpen}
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
