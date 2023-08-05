import React, { useEffect, useState } from 'react';
import Pagination from '@mui/material/Pagination';
import moment from 'moment';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  CircularProgress,
  Grid,
  Menu,
  MenuItem,
  Stack,
  Typography,
  Button,
  IconButton,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { ToastContainer } from 'react-toastify';
import TableDataInvoice from './components/TableDataInvoice';
import { getInvoicesList } from '../../apis';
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

const titles = {
  id: 'Payment Id',
  amount: 'Pay price',
  currency: 'Type',
  created_at: 'Created at',
  modified_at: 'Updated at',
  deposited_at: 'Funds transfer date',
  received_amount: 'Actually paid',
  outcome_amount: 'outcome Amount',
  rate: 'Currency rate',
  address: 'Payin address',
  fixed_rate: 'Fixed rate',
  fee_paid_by_user: 'Fee paid by user',
  commission_paid_by_user: 'Commission paid by user',
  deposit_hash: 'Payin hash',
  invoice_order_id: 'Order id',
  invoice_description: 'Order description',
  reference: 'Invoice id',
  invoice_currency: 'Order description',
  invoice_amount: 'Original price',
  invoice_status: 'Status',
};

const fieldOrder = [
  'reference',
  'id',
  'invoice_order_id',
  'invoice_description',
  'invoice_amount',
  'amount',
  'received_amount',
  'rate',
  'outcome_amount',
  'deposited_at',
  'currency',
  'created_at',
  'modified_at',
  'address',
  'deposit_hash',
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
  const [inputValues, setInputValues] = useState({
    invoiceReference: '',
    orderID: '',
  });

  const {
    mutate: getInvoices,
    data: listTable,
    isLoading: loading,
  } = shopsApi.useGetInvoices();

  const getStartDate = () => {
    if (date[0].startDate !== 'NaN') {
      return moment(date[0].startDate).toISOString();
    }
    return moment(date[0].endDate).toISOString();
  };

  const getEndDate = () => moment(date[0].endDate).toISOString();

  const getInvoiceToolsList = (
    limit,
    offset,
    orderId,
    reference,
    startDate,
    endDate,
  ) => {
    getInvoices({
      params: {
        limit,
        offset,
        order_id: orderId,
        reference__icontains: reference,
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
    );
    setPage(newPage);
  };

  const handleInputChange = (inputName, value) => {
    setInputValues((prevInputValues) => ({
      ...prevInputValues,
      [inputName]: value,
    }));
  };

  const filterApply = (reference, order) => {
    getInvoiceToolsList(
      10,
      0,
      reference,
      order,
      getStartDate(),
      getEndDate(),
    );
  };
  const [anchorEl, setAnchorEl] = useState(null);
  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };
  const closeFilter = (reference, order) => {
    if (inputValues[reference] !== '' || inputValues[order] !== '') {
      setInputValues({ ...inputValues, [reference]: '', [order]: '' });
      filterApply('', '');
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
    headerTitleForModal = `Invoice ${filteredItems[0].reference}`;
    const objectForModal = fieldOrder.map((field) => ({
      title: titles[field],
      value: filteredItems[0][field],
    }));
    setTargetInvoiceTools(objectForModal);
  };

  useEffect(() => {
    getInvoiceToolsList(
      10,
      0,
      undefined,
      undefined,
      GeneralSettings.InvoiceTools.TableResultsStartDate,
      GeneralSettings.InvoiceTools.TableResultsEndDate,
    );
  }, []);
  useEffect(() => {
    getInvoiceToolsList(10, 0);
  }, [openCreateInvoice]);
  useEffect(() => {
    if (listTable?.data) {
      setPageCount(Math.ceil(listTable.data.count / 10));
    }
  }, [loading]);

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
                  <StyledText>Open Filter</StyledText>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={2}>
                    <CustomInput
                      placeHolder="Reference"
                      label="input test"
                      value={inputValues.invoiceReference}
                      onChange={(value) => handleInputChange(
                        'invoiceReference',
                        value,
                      )}
                    />
                    <CustomInput
                      placeHolder="Order ID"
                      label="input test"
                      value={inputValues.orderID}
                      onChange={(value) => handleInputChange(
                        'orderID',
                        value,
                      )}
                    />
                    <DateField
                      state={date}
                      setShow={setShowDatePicker}
                      hasLeftMargin
                    />
                  </Grid>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      width: '100%',
                      alignItems: 'center',
                    }}
                  >
                    <div style={{ display: 'flex' }}>
                      <Button
                        variant="contained"
                        color="greenBtn"
                        onClick={
                          () => filterApply(
                            inputValues.invoiceReference,
                            inputValues.orderID,
                          )
                        }
                      >
                        Apply
                      </Button>
                      <Button variant="text" onClick={handleMenuClick}>
                        Export
                        <ExportIcon />
                      </Button>
                      <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleMenuClose}
                      >
                        <MenuItem onClick={handleMenuClose}>
                          <ExportExcel
                            clickForDownload={
                              () => getInvoicesList(
                                10000,
                                0,
                                inputValues.invoiceReference,
                                inputValues.orderID,
                              )
                            }
                            fileName="InvoiceReport"
                          />
                        </MenuItem>
                        <MenuItem onClick={handleMenuClose}>
                          <ExportPdf
                            clickForDownload={
                              () => getInvoicesList(
                                10000,
                                0,
                                inputValues.invoiceReference,
                                inputValues.orderID,
                              )
                            }
                            fileName="InvoiceReport"
                          />
                        </MenuItem>
                      </Menu>
                    </div>
                    <StyledResult>
                      Result found:
                      &nbsp;
                      {listTable?.data.count}
                      <IconButton
                        disableRipple
                        onClick={
                          () => {
                            closeFilter(
                              'invoiceReference',
                              'orderID',
                            );
                          }
                        }
                      >
                        <IconClose
                          width="15px"
                          fill={colors.green800}
                        />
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
              {loading && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                  }}
                >
                  <CircularProgress />
                </div>
              )}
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
                    Not found data
                  </Typography>
                </div>
              )}
            </div>
          </StyledRoot>
          {!loading && (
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
      />
      <ToastContainer hideProgressBar closeButton={false} />
    </div>
  );
}
