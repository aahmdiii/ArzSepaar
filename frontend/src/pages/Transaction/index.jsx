import React, { useEffect, useState } from 'react';
import Pagination from '@mui/material/Pagination';
import { styled } from '@mui/material/styles';
import {
  CircularProgress,
  Grid,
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
import DateRangePicker from '../../components/DateRangePicker';
import FilterContainer from '../../components/FilterContainer';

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
  const closeFilter = (reference, address, hash, statusInvoice, rate, currencies, paid) => {
    if (inputValues[reference] !== '' || inputValues[address] !== '' || inputValues[hash] !== '' || inputValues[statusInvoice] !== '' || inputValues[rate] !== '' || inputValues[currencies] !== '' || inputValues[paid] !== '') {
      setInputValues({
        ...inputValues,
        [reference]: '',
        [address]: '',
        [hash]: '',
        [statusInvoice]: 0,
        [rate]: '',
        [currencies]: '',
        [paid]: '',
      });
      getTransaction(10, 0, '', '', '', '', '', '', '');
    }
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
          <FilterContainer
            url={() => filterApply()}
            fileNme="TransactionReport"
            dataExport={() => {
              getTransactionList(
                10000,
                0,
                inputValues.invoiceReference,
                inputValues.payinAddress,
                inputValues.payinHash,
                inputValues.invoiceStatus,
                inputValues.currencies,
                inputValues.fixedRate,
                inputValues.paidByUser,
              );
            }}
            closeFilter={() => closeFilter(
              'invoiceReference',
              'payinAddress',
              'payinHash',
              'invoiceStatus',
              'currencies',
              'fixedRate',
              'paidByUser',
            )}
            totalCount={totalCount}
          >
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
          </FilterContainer>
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
