import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Pagination from '@mui/material/Pagination';
import moment from 'moment';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Grid,
  Menu,
  MenuItem,
  Stack,
  Typography,
  Button,
  IconButton,
  useMediaQuery, CircularProgress,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { styled, useTheme } from '@mui/material/styles';
import TableDataInvoice from './components/TableDataInvoice';
import BasicModal from '../../components/BasicModal';
import CustomInput from '../../components/CustomInput/index';
import InvoiceLink from '../InvoiceLink';
import CreateInvoice from '../InvoiceLink/CreatInvoice/index';
import { ReactComponent as NotFoundData } from '../../media/svg/not-found-data.svg';
import { ReactComponent as ExportIcon } from '../../media/svg/green-download.svg';
import ExportExcel from '../../components/ExportExcel';
import ExportPdf from '../../components/ExportPdf';
import { ReactComponent as IconClose } from '../../media/svg/close-menu.svg';
import colors from '../../helpers/colors';
import DateRangePicker from '../../components/DateRangePicker';
import DateField from '../../components/DateField';
import { GeneralSettings } from '../../configs/consts';
import { shopsApi } from '../../services/_shops';

const fieldOrder = [
  'reference',
  'id',
  'order_id',
  'order_description',
  'amount',
  'created_at',
  'modified_at',
  'fixed_rate',
  'fee_paid_by_user',
  'commission_paid_by_user',
];

let headerTitleForModal = '';

const StyledRoot = styled('div')({
  backgroundColor: 'white',
  border: '1px solid #e5e7eb',
  borderRadius: '12px',
});
const StyledResult = styled('div')({
  backgroundColor: '#D9F99D',
  color: '#65A30D',
  padding: '5px 10px',
  borderRadius: '4px',
  fontWeight: '500',
  fontSize: 12,
  display: 'flex',
  alignItems: 'center',
});
const StyledText = styled('span')({
  fontWeight: '600',
  fontSize: 14,
});

export default function InvoiceTools() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const titles = {
    id: t('invoiceTools.paymentId'),
    amount: t('invoiceTools.originalPrice'),
    created_at: t('invoiceTools.createdAt'),
    modified_at: t('invoiceTools.updatedAt'),
    fixed_rate: t('invoiceTools.fixedRate'),
    fee_paid_by_user: t('invoiceTools.feePaidUser'),
    commission_paid_by_user: t('invoiceTools.CommissionPaidUser'),
    order_id: t('global.orderId'),
    order_description: t('invoiceTools.orderDescriptions'),
    reference: t('invoiceTools.invoiceReference'),
  };
  const [date, setDate] = useState([{
    startDate: new Date(
      GeneralSettings.Analytics.ChartStartDate,
    ),
    endDate: new Date(
      GeneralSettings.Analytics.ChartEndDate,
    ),
    key: 'selection',
    color: 'var(--accent-color)',
  }]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState();
  const [openModal, setOpenModal] = useState(false);
  const [targetInvoiceTools, setTargetInvoiceTools] = useState();
  const { defaultShop } = useSelector((state) => state.app);
  const [inputValues, setInputValues] = useState({
    invoiceReference: '',
    orderID: '',
  });

  const {
    mutate: getInvoices,
    data: listTable,
    isLoading: loading,
  } = shopsApi.useGetInvoices();
  const {
    mutate: getInvoice,
    isLoading: loadingDownload,
  } = shopsApi.useGetInvoices();
  const {
    mutate: getInvoicePdf,
    isLoading: loadingDownloadPdf,
  } = shopsApi.useGetInvoices();
  const getStartDate = () => {
    if (date[0].startDate !== 'NaN') {
      return moment(date[0].startDate).toISOString();
    }
    return moment(date[0].endDate).toISOString();
  };
  useEffect(() => {
    if (defaultShop) {
      getInvoices();
    }
  }, [defaultShop]);

  const getEndDate = () => moment(date[0].endDate).format('YYYY-MM-DDT23:59:59.59');

  const getInvoiceToolsList = (
    limit,
    offset,
    reference,
    orderId,
    startDate,
    endDate,
  ) => {
    getInvoices({
      params: {
        limit,
        offset,
        reference__icontains: reference,
        order_id__icontains: orderId,
        created_at__gt: startDate,
        created_at__lt: endDate,
      },
    });
  };
  const [openCreateInvoice, setOpenCreateInvoice] = useState(false);
  const handleChangePage = (event, newPage) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getInvoiceToolsList(
      limit,
      offset,
      inputValues.invoiceReference,
      inputValues.orderID,
      getStartDate(),
      getEndDate(),
    );
    setPage(newPage);
  };

  const handleInputChange = (inputName, value) => {
    setInputValues((prevInputValues) => ({
      ...prevInputValues,
      [inputName]: value,
    }));
  };

  const filterApply = (
    reference,
    order,
    startDate,
    endDate,
  ) => {
    getInvoiceToolsList(
      10,
      0,
      reference,
      order,
      startDate,
      endDate,
    );
  };
  const [openMenu, setOpenMenu] = useState(false);
  const [excelData, setExcelData] = useState();
  const [pdfData, setPdfData] = useState();

  const handleMenuClick = (event) => {
    setOpenMenu(event.currentTarget);
  };

  const handleMenuClose = () => {
    setOpenMenu(!openMenu);
  };
  const closeFilter = (reference, order) => {
    if (
      inputValues[reference] !== ''
      || inputValues[order] !== ''
      || date.startDate !== GeneralSettings.InvoiceTools.TableResultsStartDate
      || date.endDate !== GeneralSettings.InvoiceTools.TableResultsEndDate
    ) {
      setDate([{
        startDate: new Date(
          GeneralSettings.Analytics.ChartStartDate,
        ),
        endDate: new Date(
          GeneralSettings.Analytics.ChartEndDate,
        ),
        key: 'selection',
        color: 'var(--accent-color)',
      }]);
      setInputValues({ ...inputValues, [reference]: '', [order]: '' });
      filterApply(
        '',
        '',
        '',
        '',
      );
    }
  };

  const datePickerOnAcceptHandler = () => {
    setShowDatePicker(false);
  };

  const handleAction = (row) => {
    setOpenModal(true);
    const filteredItems = listTable.data.results.filter(
      (item) => item.reference === row.reference,
    );
    headerTitleForModal = `${t('invoiceTools.invoice')} ${filteredItems[0].reference}`;
    const objectForModal = fieldOrder.map((field) => {
      if (field === 'created_at' || field === 'modified_at') {
        return (
          {
            title: titles[field],
            value: moment.utc(filteredItems[0][field]).format('D MMM YYYY, hh:mma'),
          }
        );
      } if (field === 'amount') {
        return ({
          title: titles[field],
          value: `${filteredItems[0][field]} 
          (${filteredItems[0].currency})`,
        });
      }
      return (
        {
          title: titles[field],
          value: filteredItems[0][field],
        }
      );
    });
    setTargetInvoiceTools(objectForModal);
  };

  useEffect(() => {
    getInvoiceToolsList(
      10,
      0,
    );
  }, [openCreateInvoice]);
  useEffect(() => {
    if (listTable?.data) {
      setPageCount(Math.ceil(listTable.data.count / 10));
    }
  }, [loading]);

  const downloadExcel = () => {
    getInvoice({
      params: {
        limit: 9999,
        offset: null,
        order_id: inputValues.orderID,
        reference__icontains: inputValues.invoiceReference,
        created_at__gt: getStartDate(),
        created_at__lt: getEndDate(),
      },
    }, {
      onSuccess: (data) => {
        setExcelData(data.data.results);
      },
    });
  };
  const downloadPdf = () => {
    getInvoicePdf({
      params: {
        limit: 9999,
        offset: null,
        order_id: inputValues.orderID,
        reference__icontains: inputValues.invoiceReference,
        created_at__gt: getStartDate(),
        created_at__lt: getEndDate(),
      },
    }, {
      onSuccess: (data) => {
        setPdfData(data.data.results);
      },
    });
  };

  return (
    <div>
      {openCreateInvoice ? (
        <div>
          <CreateInvoice setOpen={setOpenCreateInvoice} />
        </div>
      ) : (
        <div>
          {targetInvoiceTools && (
            <BasicModal
              headerTitle={headerTitleForModal}
              data={targetInvoiceTools}
              open={openModal}
              handleClose={() => setOpenModal(false)}
            />
          )}
          <StyledRoot>
            <InvoiceLink setOpen={setOpenCreateInvoice} />
            <div>
              <Accordion sx={{
                boxShadow: '0 0 0',
                borderWidth: '1px 0 1px 0',
                borderColor: '#e5e7eb',
                borderStyle: 'solid',
                color: '#65b567',
              }}
              >
                <AccordionSummary
                  aria-controls="panel1a-content"
                  id="panel1a-header"
                >
                  <StyledText>{t('global.openFilter')}</StyledText>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={2}>
                    <CustomInput
                      placeHolder={t('global.reference')}
                      label="input test"
                      value={inputValues.invoiceReference}
                      onChange={(value) => handleInputChange(
                        'invoiceReference',
                        value,
                      )}
                    />
                    <CustomInput
                      placeHolder={t('global.orderId')}
                      label="input test"
                      value={inputValues.orderID}
                      onChange={(value) => handleInputChange(
                        'orderID',
                        value,
                      )}
                    />
                    <Box marginTop="16px">
                      <DateField
                        state={date}
                        setShow={setShowDatePicker}
                        hasLeftMargin
                      />
                    </Box>
                  </Grid>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      width: '100%',
                      alignItems: 'center',
                    }}
                  >
                    <Box style={{ display: 'flex' }} gap={1}>
                      <Button
                        variant="outlined"
                        onClick={
                          () => filterApply(
                            inputValues.invoiceReference,
                            inputValues.orderID,
                            getStartDate(),
                            getEndDate(),
                          )
                        }
                        disabled={loading}
                      >
                        {
                          loading
                            ? (
                              <CircularProgress color="inherit" size={25} />
                            ) : (
                              <Typography variant="smallMedium">
                                {t('global.apply')}
                              </Typography>
                            )
                        }
                      </Button>
                      <Button variant="text" onClick={handleMenuClick}>
                        {t('global.export')}
                        <ExportIcon />
                      </Button>
                      <Menu
                        anchorEl={openMenu}
                        open={openMenu}
                        onClose={handleMenuClose}
                      >
                        <MenuItem onClick={() => handleMenuClose}>
                          <ExportExcel
                            clickForDownload={() => downloadExcel()}
                            dataForDownload={excelData}
                            loadingDownload={loadingDownload}
                            fileName="InvoiceReport"
                            apply={() => filterApply(
                              inputValues.invoiceReference,
                              inputValues.orderID,
                              getStartDate(),
                              getEndDate(),
                            )}
                          />
                        </MenuItem>
                        <MenuItem>
                          <ExportPdf
                            clickForDownload={() => downloadPdf()}
                            dataForDownload={pdfData}
                            loadingDownload={loadingDownloadPdf}
                            fileName="InvoiceReport"
                            apply={() => filterApply(
                              inputValues.invoiceReference,
                              inputValues.orderID,
                              getStartDate(),
                              getEndDate(),
                            )}
                          />
                        </MenuItem>
                      </Menu>
                    </Box>
                    <StyledResult sx={{ display: isMobile ? 'none' : 'flex', marginTop: '20px' }}>
                      <Typography variant="xxSmallSemiBold">
                        {t('global.resultFound')}
                      </Typography>
                      &nbsp;
                      {
                        loading && (
                          <CircularProgress color="inherit" size={15} />
                        )
                      }
                      <Typography variant="xxSmallSemiBold">{listTable?.data.count}</Typography>
                      <IconButton
                        disableRipple
                        sx={{ padding: 0 }}
                        onClick={
                          () => {
                            closeFilter(
                              'invoiceReference',
                              'orderID',
                            );
                          }
                        }
                      >
                        <IconClose width="15px" fill={colors.green800} style={{ marginLeft: '2px' }} />
                      </IconButton>
                    </StyledResult>
                  </Box>
                </AccordionDetails>
              </Accordion>
            </div>
            <TableDataInvoice
              invoiceList={listTable?.data.results}
              onActionField={handleAction}
            />
            <div>
              {!loading && listTable?.data.count === 0 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    flexDirection: 'column',
                  }}
                >
                  <NotFoundData style={{ width: '25%' }} />
                  <Typography>
                    {t('global.NotFoundData')}
                  </Typography>
                </div>
              )}
            </div>
          </StyledRoot>
          {listTable?.data.count > 0 && !loading && (
            <Stack>
              <Pagination
                count={pageCount}
                page={page}
                shape="rounded"
                size="small"
                onChange={handleChangePage}
              />
            </Stack>
          )}
        </div>
      )}
      <DateRangePicker
        open={showDatePicker}
        setModalOpen={setShowDatePicker}
        handleCloseModal={() => setShowDatePicker(false)}
        state={date}
        setState={setDate}
        onAccept={datePickerOnAcceptHandler}
        hasDatePicker
        hasDateRange
      />
    </div>
  );
}
