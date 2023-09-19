import React, { useEffect, useState } from 'react';
import Pagination from '@mui/material/Pagination';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import moment from 'moment/moment';
import BasicModal from '../../../components/BasicModal';
import CustomSelect from '../../../components/CustomSelect';
import CustomInput from '../../../components/CustomInput';
import {
  PAYMENTS_STATUS_OPTIONS,
  FIXED_RATE, PAYMENTS_CURRENCY_OPTIONS,
  FEE_PAID_BY_USER, GeneralSettings,
} from '../../../configs/consts';
import {
  ReactComponent as NotFoundData,
} from '../../../media/svg/not-found-data.svg';
import DateRangePicker from '../../../components/DateRangePicker';
import { shopsApi } from '../../../services/_shops';
import TransactionTableData from './Table/TransactionTableData';
import FilterContainer from '../../../components/FilterContainer';
import DateField from '../../../components/DateField';

const fieldOrder = [
  'invoice_reference',
  'invoice_amount',
  'rate',
  'reference',
  'invoice_order_id',
  'invoice_description',
  'amount',
  'received_amount',
  'outcome_amount',
  'created_at',
  'modified_at',
  'address',
  'deposit_hash',
  'fixed_rate',
  'fee_paid_by_user',
  'commission_paid_by_user',
];

let headerTitleForModal = '';

export default function Payments() {
  const { t } = useTranslation();
  const titles = {
    amount: t('invoiceTools.payPrice'),
    created_at: t('invoiceTools.createdAt'),
    modified_at: t('invoiceTools.updatedAt'),
    received_amount: t('invoiceTools.actuallyPaid'),
    outcome_amount: t('invoiceTools.outcomeAmount'),
    rate: t('invoiceTools.currencyRate'),
    address: t('invoiceTools.payinAddress'),
    fixed_rate: t('invoiceTools.fixedRate'),
    fee_paid_by_user: t('invoiceTools.feePaidUser'),
    commission_paid_by_user: t('invoiceTools.CommissionPaidUser'),
    deposit_hash: t('invoiceTools.payinHash'),
    invoice_order_id: t('global.orderId'),
    invoice_description: t('invoiceTools.orderDescriptions'),
    invoice_reference: t('invoiceTools.invoiceReference'),
    reference: 'Payment reference',
    invoice_currency: t('invoiceTools.orderDescriptions'),
    invoice_amount: t('invoiceTools.originalPrice'),
    invoice_status: t('global.status'),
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
  const [
    datePickerModalShow,
    setDatePickerModalShow,
  ] = useState(false);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState();
  const [openModal, setOpenModal] = useState(false);
  const [targetTransactions, setTargetTransactions] = useState();
  const { defaultShop } = useSelector((state) => state.app);
  const [inputValues, setInputValues] = useState({
    invoiceStatus: 0,
    fixedRate: '',
    currencies: '',
    paidByUser: '',
    invoiceReference: '',
    payinHash: '',
    payinAddress: '',
  });

  const getStartDate = () => {
    if (date[0].startDate !== 'NaN') {
      return moment(date[0].startDate).format('YYYY-MM-DDTHH:MM:SS.mmmmmmZ');
    }
    return moment(date[0].endDate).format('YYYY-MM-DDTHH:MM:SS.mmmmmmZ');
  };

  const getEndDate = () => moment(date[0].endDate).format('YYYY-MM-DDT23:59:59.59');

  const dateOnAcceptHandleDatePicker = () => {
    setDatePickerModalShow(false);
  };

  const {
    mutate: getTransactions,
    data: transactionLists,
    isLoading: loading,
  } = shopsApi.useGetTransactions();
  const {
    mutate: getTransaction,
    isLoading: isLoadingExcel,
  } = shopsApi.useGetTransactions();
  const {
    mutate: getTransactionPdf,
    isLoading: isLoadingPdf,
  } = shopsApi.useGetTransactions();

  useEffect(() => {
    if (defaultShop) {
      getTransactions();
    }
  }, [defaultShop]);
  useEffect(() => {
    getTransactions({
      params: {
        limit: 10,
        offset: 0,
        created_at__gt: getStartDate(),
        created_at__lt: getEndDate(),
      },
    });
  }, []);
  useEffect(() => {
    if (transactionLists?.data) {
      setPageCount(Math.ceil(transactionLists.data.count / 10));
    }
  }, [loading]);
  const handleAction = (row) => {
    setOpenModal(true);
    console.log(row, 'row');
    const filteredItems = transactionLists.data.results.filter(
      (item) => item.invoice_reference === row.invoice_reference,
    );
    headerTitleForModal = `Payment ${filteredItems[0].reference}`;
    const objectForModal = fieldOrder.map((field) => {
      if (field === 'created_at' || field === 'modified_at') {
        return (
          {
            title: titles[field],
            value: moment.utc(filteredItems[0][field]).format('D MMM YYYY, hh:mma'),
          }
        );
      }
      if (field === 'invoice_amount') {
        if (filteredItems[0][field] == null) {
          return ({
            title: titles[field],
            value: '-',
          });
        }
        return (
          {
            title: titles[field],
            value: `${filteredItems[0][field]}
              (${filteredItems[0].invoice_currency})`,
          }
        );
      }
      if (field === 'amount' || field === 'outcome_amount' || field === 'received_amount') {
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
    setTargetTransactions(objectForModal);
  };
  const closeFilter = (reference, address, hash, statusInvoice, rate, currencies, paid) => {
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
    getTransactions({
      params: {
        limit: 10,
        offset: 0,
        created_at__gt: GeneralSettings.Transaction.TableResultsStartDate,
        created_at__lt: GeneralSettings.Transaction.TableResultsEndDate,
      },
    });
  };

  const handleChangePage = (event, newPage) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getTransactions({
      params: {
        limit,
        offset,
        reference__icontains: inputValues.invoiceReference,
        address__icontains: inputValues.payinAddress,
        transactions__transaction_hash__icontains: inputValues.payinHash,
        status: inputValues.invoiceStatus,
        fixed_rate: inputValues.fixedRate,
        currency__coin__code: inputValues.currencies,
        fee_paid_by_user: inputValues.paidByUser,
        created_at__gt: getStartDate(),
        created_at__lt: getEndDate(),
      },
    });
    setPage(newPage);
  };

  const handleInputChange = (inputName, value) => {
    setInputValues((prevInputValues) => ({
      ...prevInputValues,
      [inputName]: value,
    }));
  };
  const filterApply = () => {
    getTransactions({
      params: {
        reference__icontains: inputValues.invoiceReference,
        address__icontains: inputValues.payinAddress,
        transactions__transaction_hash__icontains: inputValues.payinHash,
        status: inputValues.invoiceStatus,
        fixed_rate: inputValues.fixedRate,
        currency__coin__code: inputValues.currencies,
        fee_paid_by_user: inputValues.paidByUser,
        created_at__gt: getStartDate(),
        created_at__lt: getEndDate(),
      },
    });
  };

  const [dataDownload, setDataDownload] = useState();
  const [dataDownloadPdf, setDataDownloadPdf] = useState();
  const downloadData = () => {
    getTransaction({
      params: {
        limit: 9999,
        offset: null,
        invoice__reference__icontains: inputValues.invoiceReference,
        address__icontains: inputValues.payinAddress,
        transactions__transaction_hash__icontains: inputValues.payinHash,
        status: inputValues.invoiceStatus,
        fixed_rate: inputValues.fixedRate,
        currency__coin__code: inputValues.currencies,
        fee_paid_by_user: inputValues.paidByUser,
        created_at__gt: getStartDate(),
        created_at__lt: getEndDate(),
      },
    }, {
      onSuccess: (data) => {
        setDataDownload(data.data.results);
      },
    });
  };
  const downloadDataPdf = () => {
    getTransactionPdf({
      params: {
        limit: 9999,
        offset: null,
        invoice__reference__icontains: inputValues.invoiceReference,
        address__icontains: inputValues.payinAddress,
        transactions__transaction_hash__icontains: inputValues.payinHash,
        status: inputValues.invoiceStatus,
        fixed_rate: inputValues.fixedRate,
        currency__coin__code: inputValues.currencies,
        fee_paid_by_user: inputValues.paidByUser,
        created_at__gt: getStartDate(),
        created_at__lt: getEndDate(),
      },
    }, {
      onSuccess: (data) => {
        setDataDownloadPdf(data.data.results);
      },
    });
  };
  console.log(targetTransactions, 'sffsfsf');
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
      <Box>
        <div style={{ borderColor: '#e5e7eb', borderStyle: 'solid', borderWidth: '0' }}>
          <FilterContainer
            url={() => filterApply()}
            dataExportExcel={() => downloadData()}
            dataExportPdf={() => downloadDataPdf()}
            isLoadingExcel={isLoadingExcel}
            dataForDownload={dataDownload}
            dataForDownloadPdf={dataDownloadPdf}
            isLoadingPdf={isLoadingPdf}
            fileNme="TransactionReport"
            closeFilter={() => closeFilter(
              'invoiceReference',
              'payinAddress',
              'payinHash',
              'invoiceStatus',
              'fixedRate',
              'currencies',
              'paidByUser',
            )}
            totalCount={transactionLists?.data.count}
            applyLoading={loading}
            type="transaction"
          >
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
                placeHolder={t('transactions.payinHash')}
                label="input test"
                value={inputValues.payinHash}
                onChange={(value) => handleInputChange(
                  'payinHash',
                  value,
                )}
              />
              <CustomInput
                placeHolder={t('transactions.payinAddress')}
                label="input test"
                value={inputValues.payinAddress}
                onChange={(value) => handleInputChange(
                  'payinAddress',
                  value,
                )}
              />
              <CustomSelect
                options={PAYMENTS_STATUS_OPTIONS}
                value={inputValues.invoiceStatus}
                onChange={(value) => handleInputChange(
                  'invoiceStatus',
                  value,
                )}
              />

              <CustomSelect
                options={FIXED_RATE}
                value={inputValues.fixedRate}
                onChange={(value) => handleInputChange(
                  'fixedRate',
                  value,
                )}
              />

              <CustomSelect
                options={PAYMENTS_CURRENCY_OPTIONS}
                value={inputValues.currencies}
                onChange={(value) => handleInputChange(
                  'currencies',
                  value,
                )}
              />
              <CustomSelect
                options={FEE_PAID_BY_USER}
                value={inputValues.paidByUser}
                onChange={(value) => handleInputChange(
                  'paidByUser',
                  value,
                )}
              />
              <Box marginTop="16px">
                <DateField
                  state={date}
                  setShow={setDatePickerModalShow}
                  hasLeftMargin
                />
              </Box>
            </Grid>
          </FilterContainer>
        </div>
        <div>
          <TransactionTableData
            transactionList={transactionLists?.data.results}
            onActionField={handleAction}
          />
          {transactionLists?.data.count === 0 && !loading && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                flexDirection: 'column',
              }}
            >
              <NotFoundData style={{ width: '25%' }} />
              <Typography>{t('global.NotFoundData')}</Typography>
            </div>
          )}
        </div>
      </Box>
      {transactionLists?.data.count > 0 && !loading && (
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
      <DateRangePicker
        open={datePickerModalShow}
        setModalOpen={setDatePickerModalShow}
        handleCloseModal={setDatePickerModalShow}
        state={date}
        setState={setDate}
        onAccept={dateOnAcceptHandleDatePicker}
        hasDateRange
        hasDatePicker
      />
    </div>
  );
}
