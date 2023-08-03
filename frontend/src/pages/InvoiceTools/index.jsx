import React, { useEffect, useState } from 'react';
import Pagination from '@mui/material/Pagination';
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
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { ToastContainer } from 'react-toastify';
import moment from 'moment';
import { getInvoicesList } from '../../apis';
import Table from '../../components/CustomizedTable';
import BasicModal from '../../components/BasicModal';
import CustomInput from '../../components/CustomInput/index';
import InvoiceLink from '../InvoiceLink';
import CreateInvoice from '../InvoiceLink/CreatInvoice/index';
import { ReactComponent as NotFoundData } from '../../media/svg/not-found-data.svg';
import { ReactComponent as ExportIcon } from '../../media/svg/green-download.svg';
import ExportExcel from '../../components/ExportExcel';
import ExportPdf from '../../components/ExportPdf';
import DateRangePicker from '../../components/DateRangePicker';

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
    startDate: new Date(),
    endDate: new Date(),
    key: 'selection',
    color: 'var(--accent-color)',
  }]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [rowsForMobile, setRowsForMobile] = useState();
  const [invoiceList, setInvoiceList] = useState([]);
  const [pageCount, setPageCount] = useState();
  const [informationModal, setInformationModal] = useState();
  const [openModal, setOpenModal] = useState(false);
  const [targetInvoiceTools, setTargetInvoiceTools] = useState();
  const [totalCount, setTotalCount] = useState(0);
  const [inputValues, setInputValues] = useState({
    invoiceReference: '',
    orderID: '',
  });

  const getInvoiceTools = (
    limit,
    offset,
    invoiceReference,
    orderID,
    greaterThan,
    lessThan,
  ) => {
    setLoading(true);
    getInvoicesList(
      limit,
      offset,
      invoiceReference,
      orderID,
      greaterThan,
      lessThan,
    ).then((res) => {
      setInvoiceList([]);
      const dataForTransactionList = res.results.map((f) => ({
        reference: f.reference,
        'order Id': f.order_id,
        amount: `${f.amount} $`,
        'Invoice Link': `${window.location.origin}/payment/?id=${f.id}`,
        'Created at': moment.utc(new Date(f.created_at).toISOString()).format('D MMM YYYY, hh:mma'),
      }));
      const dataForMobile = res.results.map((f) => ({
        reference: f.reference,
        'order Id': f.order_id,
        date: f.created_at.split('T')[0],
      }));
      setRowsForMobile(dataForMobile);
      setTotalCount(res.count);
      setPageCount(Math.ceil(res.count / 10));
      setInvoiceList(dataForTransactionList);
      setInformationModal(res.results);
    }).catch((err) => {
      console.log(err, 'err');
    }).finally(() => {
      setLoading(false);
    });
  };
  const [openCreateInvoice, setOpenCreateInvoice] = useState(false);

  useEffect(() => {
    getInvoiceTools(10, 0);
  }, [openCreateInvoice]);

  const handleAction = (row) => {
    setOpenModal(true);
    const filteredItems = informationModal.filter(
      (item) => item.reference === row.reference,
    );
    headerTitleForModal = `Invoice ${filteredItems[0].reference}`;
    const objectForModal = fieldOrder.map((field) => ({
      title: titles[field],
      value: filteredItems[0][field],
    }));
    setTargetInvoiceTools(objectForModal);
  };

  const handleChangePage = (event, newPage) => {
    setLoading(true);
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getInvoiceTools(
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

  const getStartDate = () => {
    if (date[0].startDate !== 'NaN') {
      return moment(date[0].startDate).format('YYYY-MM-DDTHH:MM:SS.mmmmmmZ');
    }
    return moment(date[0].endDate).format('YYYY-MM-DDTHH:MM:SS.mmmmmmZ');
  };

  const getEndDate = () => moment(date[0].endDate).format('YYYY-MM-DDTHH:MM:SS.mmmmmmZ');

  const filterApply = () => {
    getInvoiceTools(
      10,
      0,
      inputValues.invoiceReference.toLowerCase(),
      inputValues.orderID,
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

  const datePickerOnAcceptHandler = () => {
    setShowDatePicker(false);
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
                boxShadow: '0 0 0', borderWidth: '1px 0 1px 0', borderColor: '#e5e7eb', borderStyle: 'solid', color: '#65b567',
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
                    <CustomInput placeHolder="Reference" label="input test" value={inputValues.invoiceReference} onChange={(value) => handleInputChange('invoiceReference', value)} />
                    <CustomInput placeHolder="Order ID" label="input test" value={inputValues.orderID} onChange={(value) => handleInputChange('orderID', value)} />
                    <Button
                      variant="contained"
                      color="greenBtn"
                      size="small"
                      onClick={() => {
                        setShowDatePicker(true);
                      }}
                      style={{
                        marginLeft: '16px',
                      }}
                    >
                      Calendar
                    </Button>
                  </Grid>
                  <Box
                    sx={{
                      display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center',
                    }}
                  >
                    <div style={{ display: 'flex' }}>
                      <Button variant="contained" color="greenBtn" onClick={() => filterApply()}>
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
                      {totalCount}
                    </StyledResult>
                  </Box>
                </AccordionDetails>
              </Accordion>
            </div>
            <div style={{ minHeight: 400 }}>
              {loading && (
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <CircularProgress />
                </div>
              )}
              {invoiceList.length === 0 && !loading && (
                <div style={{ display: 'flex', alignItems: 'center', flexDirection: 'column' }}>
                  <NotFoundData style={{ width: '25%' }} />
                  <Typography>Not found data</Typography>
                </div>
              )}
              {invoiceList.length > 0 && !loading && (
                <Table
                  rowsForMobile={rowsForMobile}
                  rows={invoiceList}
                  onAction={handleAction}
                  itemsPerPage={10}
                />
              )}

            </div>
          </StyledRoot>
          {invoiceList.length > 0 && !loading && (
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
