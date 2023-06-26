import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Pagination from '@mui/material/Pagination';
import { CircularProgress, Stack } from '@mui/material';
import { getTransactionList } from '../../apis';
import styles from './index.module.scss';
import Transactions from '../Panel/PanelContent/Transactions';
import CustomizedTable from '../../components/elements/table/index';
import BasicModal from '../../components/elements/modal';
import DateFormatToLocalString from '../../helpers/DateFormatter';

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
  'invoice_amount',
  'amount',
  'received_amount',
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

export default function TransactionTable() {
  const [type] = useState('Provider'); // devMode
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [dateGt] = useState();
  const [dateLt] = useState();
  const { defaultShop } = useSelector((state) => state.app);
  const [open, setOpen] = useState(false);
  const rowsForMobile = [
    {
      id: 1, dessert: 'Frozen', calories: 159,
    },
  ];
  const [transactionList, setTransactionList] = useState();
  const [pageCount, setPageCount] = useState();
  const [informationModal, setInformationModal] = useState();
  const [openModal, setOpenModal] = useState(false);
  const [targetTransactions, setTargetTransactions] = useState();
  const getTransaction = (limit, offset) => {
    setLoading(false);
    getTransactionList(limit, offset).then((res) => {
      const dataForTransactionList = [];
      setPageCount(Math.ceil(res.count / 10));
      res.results.map((f) => {
        dataForTransactionList.push({
          reference: f.invoice_reference,
          'Payment Amount': f.amount,
          'Receive Amount': f.received_amount,
          'outcome Amount': f.outcome_amount,
          status: f.invoice_status.toLowerCase(),
          'Created at': f.created_at.split('T')[0],
          'Last updated at': f.modified_at.split('T')[0],
        });
      });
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
  }, [defaultShop, dateGt, dateLt]);

  const handleAction = (row) => {
    setOpenModal(true);
    const filteredItems = informationModal.filter(
      (item) => item.invoice_reference === row.reference,
    );
    console.log(filteredItems[0], 'filtered items');
    headerTitleForModal = `Invoice ${filteredItems[0].invoice_reference}`;
    const objectForModal = fieldOrder.map((field) => ({
      title: titles[field],
      value: filteredItems[0][field],
    }));
    setTargetTransactions(objectForModal);
    const local = DateFormatToLocalString(filteredItems[0].created_at);
    console.log(local, 'local');
  };
  const handleChangePage = (event, newPage) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getTransaction(limit, offset);
    setPage(newPage);
  };

  return (
    <div className={styles.container}>
      {targetTransactions && (
      <BasicModal headerTitle={headerTitleForModal} data={targetTransactions} open={openModal} handleClose={() => setOpenModal(false)} />
      )}
      <div className={styles.wrapper}>
        <Transactions setOpen={setOpen} />
        <div className={styles.contentWrapper} style={{ minHeight: 400 }}>
          {loading && (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <CircularProgress />
          </div>
          )}

          {transactionList && (
          <CustomizedTable
            rowsForMobile={rowsForMobile}
            rows={transactionList}
            onAction={handleAction}
            itemsPerPage={10}
          />
          )}

        </div>
      </div>
      {transactionList && (
      <Stack>
        <Pagination
          count={pageCount}
          page={page}
          shape="rounded"
          showFirstButton={pageCount}
          showLastButton={pageCount}
          onChange={handleChangePage}
          size="small"
        />
      </Stack>
      )}
    </div>
  );
}
