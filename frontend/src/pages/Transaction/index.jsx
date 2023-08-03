import React, { useEffect, useState } from 'react';
import Pagination from '@mui/material/Pagination';
import { styled } from '@mui/material/styles';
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
import moment from 'moment/moment';
import { getTransactionList } from '../../apis';
import Transactions from '../Panel/PanelContent/Transactions';
import Table from '../../components/CustomizedTable';
import BasicModal from '../../components/BasicModal';
import CustomSelect from '../../components/CustomSelect';
import styles from './Index.madule.scss';
import CustomInput from '../../components/CustomInput';
import {
  PAYMENTS_STATUS_OPTIONS, FIXED_RATE, PAYMENTS_CURRENCY_OPTIONS, FEE_PAID_BY_USER,
} from '../../configs/consts';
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
  invoice_reference: 'Invoice id',
  invoice_currency: 'Order description',
  invoice_amount: 'Original price',
  invoice_status: 'Status',
};

const fieldOrder = [
  'invoice_reference',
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
});

const StyledText = styled('span')({
  fontWeight: '600',
  fontSize: 14,
});

export default function TransactionTable() {
  const [date, setDate] = useState([{
    startDate: new Date(),
    endDate: new Date(),
    key: 'selection',
    color: 'var(--accent-color)',
  }]);
  const [datePickerModalShow, setDatePickerModalShow] = useState(false);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [rowsForMobile, setRowsForMobile] = useState();
  const [transactionList, setTransactionList] = useState([]);
  const [pageCount, setPageCount] = useState();
  const [informationModal, setInformationModal] = useState();
  const [openModal, setOpenModal] = useState(false);
  const [targetTransactions, setTargetTransactions] = useState();
  const [totalCount, setTotalCount] = useState(0);
  const [inputValues, setInputValues] = useState({
    invoiceStatus: 0,
    fixedRate: '',
    currencies: '',
    paidByUser: '',
    invoiceReference: '',
    payinHash: '',
    payinAddress: '',
  });
  const dateOnAcceptHandleDatePicker = () => {
    setDatePickerModalShow(false);
  };
  const getTransaction = (
    limit,
    offset,
    invoiceReference,
    payinHash,
    payinAddress,
    invoiceStatus,
    currency,
    fixedRate,
    paidByUser,
    greaterThan,
    lessThan,
  ) => {
    setLoading(true);
    getTransactionList(
      limit,
      offset,
      invoiceReference,
      payinHash,
      payinAddress,
      invoiceStatus,
      currency,
      fixedRate,
      paidByUser,
      greaterThan,
      lessThan,
    ).then((res) => {
      setTransactionList([]);
      const dataForTransactionList = res.results.map((f) => ({
        reference: f.invoice_reference,
        'Payment Amount': `${f.amount} ${f.currency}`,
        'Receive Amount': `${f.received_amount} ${f.currency}`,
        'outcome Amount': `${f.outcome_amount} ${f.currency}`,
        status: f.status.toLowerCase(),
        'Created at': f.created_at.split('T')[0],
        'Last updated at': f.modified_at.split('T')[0],
      }));
      const dataForMobile = res.results.map((f) => ({
        reference: f.invoice_reference,
        amount: f.amount,
        status: f.status.toLowerCase(),
      }));
      setRowsForMobile(dataForMobile);
      setTotalCount(res.count);
      setPageCount(Math.ceil(res.count / 10));
      setTransactionList(dataForTransactionList);
      setInformationModal(res.results);
    }).catch((err) => {
      console.log(err, 'err');
    }).finally(() => {
      setLoading(false);
    });
  };
  useEffect(() => {
    getTransaction(10, 0);
  }, []);
  const handleAction = (row) => {
    setOpenModal(true);
    const filteredItems = informationModal.filter(
      (item) => item.invoice_reference === row.reference,
    );
    headerTitleForModal = `Invoice ${filteredItems[0].invoice_reference}`;
    const objectForModal = fieldOrder.map((field) => ({
      title: titles[field],
      value: filteredItems[0][field],
    }));
    setTargetTransactions(objectForModal);
  };
  const handleChangePage = (event, newPage) => {
    setLoading(true);
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getTransaction(
      limit,
      offset,
      inputValues.invoiceReference,
      inputValues.payinAddress,
      inputValues.payinHash,
      inputValues.invoiceStatus,
      inputValues.fixedRate,
      inputValues.currencies,
      inputValues.paidByUser,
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
    getTransaction(
      10,
      0,
      inputValues.invoiceReference.toLowerCase(),
      inputValues.payinAddress,
      inputValues.payinHash.toLowerCase(),
      inputValues.invoiceStatus,
      inputValues.fixedRate,
      inputValues.currencies,
      inputValues.paidByUser,
      getStartDate(),
      getEndDate(),
    );
  };

  const [anchorEl, setAnchorEl] = useState(null);

  const openExport = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const closeExport = () => {
    setAnchorEl(null);
  };

  return (
    <div>
      {targetTransactions && (
      <BasicModal
        headerTitle={headerTitleForModal}
        data={targetTransactions}
        open={openModal}
        handleClose={() => setOpenModal(false)}
      />
      )}
      <StyledRoot>
        <Transactions />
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
                <CustomInput placeHolder="Payin hash" label="input test" value={inputValues.payinHash} onChange={(value) => handleInputChange('payinHash', value)} />
                <CustomInput placeHolder="Payin address" label="input test" value={inputValues.payinAddress} onChange={(value) => handleInputChange('payinAddress', value)} />
                <CustomSelect
                  options={PAYMENTS_STATUS_OPTIONS}
                  value={inputValues.invoiceStatus}
                  onChange={(value) => handleInputChange('invoiceStatus', value)}
                />

                <CustomSelect
                  options={FIXED_RATE}
                  value={inputValues.fixedRate}
                  onChange={(value) => handleInputChange('fixedRate', value)}
                />

                <CustomSelect
                  options={PAYMENTS_CURRENCY_OPTIONS}
                  value={inputValues.currencies}
                  onChange={(value) => handleInputChange('currencies', value)}
                />
                <CustomSelect
                  options={FEE_PAID_BY_USER}
                  value={inputValues.paidByUser}
                  onChange={(value) => handleInputChange('paidByUser', value)}
                />
                <Button
                  variant="contained"
                  value="DatePicker"
                  color="greenBtn"
                  onClick={() => {
                    setDatePickerModalShow(true);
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
                <div>
                  <div style={{ display: 'flex' }}>
                    <Button
                      onClick={() => filterApply()}
                      variant="outlined"
                    >
                      Apply
                    </Button>
                    <Button variant="text" onClick={openExport} style={{ border: 'none' }}>
                      Export
                      <ExportIcon />
                    </Button>
                    <Menu
                      anchorEl={anchorEl}
                      open={Boolean(anchorEl)}
                      onClose={closeExport}
                    >
                      <MenuItem onClick={closeExport}>
                        <ExportExcel
                          clickForDownload={
                          () => getTransactionList(
                            10000,
                            0,
                            inputValues.invoiceReference,
                            inputValues.payinAddress,
                            inputValues.payinHash,
                            inputValues.invoiceStatus,
                            inputValues.currencies,
                            inputValues.fixedRate,
                            inputValues.paidByUser,
                          )
                        }
                          fileName="TransactionReport"
                        />
                      </MenuItem>
                      <MenuItem onClick={closeExport}>
                        <ExportPdf
                          clickForDownload={
                              () => getTransactionList(
                                10000,
                                0,
                                inputValues.invoiceReference,
                                inputValues.payinAddress,
                                inputValues.payinHash,
                                inputValues.invoiceStatus,
                                inputValues.currencies,
                                inputValues.fixedRate,
                                inputValues.paidByUser,
                              )
                            }
                          fileName="TransactionReport"
                        />
                      </MenuItem>
                    </Menu>
                  </div>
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

        <div className={styles.contentWrapper} style={{ minHeight: 400 }}>
          {loading && (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <CircularProgress />
          </div>
          )}
          {transactionList.length === 0 && !loading && (
          <div style={{ display: 'flex', alignItems: 'center', flexDirection: 'column' }}>
            <NotFoundData style={{ width: '25%' }} />
            <Typography>Not found data</Typography>
          </div>
          )}
          {transactionList.length > 0 && !loading && (
          <Table
            rowsForMobile={rowsForMobile}
            rows={transactionList}
            onAction={handleAction}
            itemsPerPage={10}
          />
          )}

        </div>
      </StyledRoot>
      {transactionList.length > 0 && !loading && (
      <Stack>
        <Pagination
          count={pageCount}
          page={page}
          shape="rounded"
          onChange={handleChangePage}
          size="small"
        />
      </Stack>
      )}
      <DateRangePicker
        open={datePickerModalShow}
        setModalOpen={setDatePickerModalShow}
        handleCloseModal={setDatePickerModalShow}
        state={date}
        setState={setDate}
        onAccept={dateOnAcceptHandleDatePicker}
      />
    </div>
  );
}
