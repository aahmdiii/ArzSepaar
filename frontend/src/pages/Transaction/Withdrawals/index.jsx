import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Box, Stack, Typography } from '@mui/material';
import Pagination from '@mui/material/Pagination';
import moment from 'moment';
import WithdrawalsFilter from './WithdrawalsFilter';
import { shopsApi } from '../../../services/_shops';
import TableDataWithdraw from './WithdrawalsTable';
import { GeneralSettings } from '../../../configs/consts';
import { ReactComponent as NotFoundData } from '../../../media/svg/not-found-data.svg';

export default function Withdrawals() {
  const { t } = useTranslation();
  const [totalCount, setTotalCount] = useState(0);
  const { defaultShop } = useSelector((state) => state.app);
  const [pageCount, setPageCount] = useState();
  const [page, setPage] = useState(1);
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

  const getStartDate = () => {
    if (date[0].startDate !== 'NaN') {
      return moment(date[0].startDate).toISOString();
    }
    return moment(date[0].endDate).toISOString();
  };

  const getEndDate = () => moment(date[0].endDate).format('YYYY-MM-DDT23:59:59.59');
  const [inputValues, setInputValues] = useState({
    status: 0,
    reference: '',
  });
  const {
    mutate: getWithdraw,
    data: getWithdrawals,
    isLoading: WithdrawLoading,
  } = shopsApi.useGetWithdraw();
  useEffect(() => {
    if (defaultShop) {
      getWithdraw();
    }
  }, [defaultShop]);

  const withdrawals = (
    limit,
    offset,
    status,
    reference,
    startDate,
    endDate,
  ) => {
    getWithdraw({
      params: {
        limit,
        offset,
        status,
        reference,
        created_at__gt: startDate,
        created_at__lt: endDate,
      },
    });
  };
  useEffect(() => {
    withdrawals();
  }, []);
  useEffect(() => {
    if (getWithdrawals) {
      setPageCount(Math.ceil(getWithdrawals.data.count / 10));
      setTotalCount(getWithdrawals?.data.count);
    }
  }, [getWithdrawals]);
  const handleChangePage = (event, newPage) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    withdrawals(
      limit,
      offset,
      inputValues.status,
      getStartDate(),
      getEndDate(),
    );
    setPage(newPage);
  };
  const filterApply = (
    status,
    reference,
    startDate,
    endDate,
  ) => {
    withdrawals(
      10,
      0,
      status,
      reference,
      startDate,
      endDate,
    );
  };
  const closeFilter = (status, reference) => {
    if (
      inputValues[status] !== ''
      || inputValues[reference] !== ''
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
      setInputValues({ [status]: 0, [reference]: '' });
      filterApply('');
    }
    setInputValues((prevInputValues) => ({
      ...prevInputValues,
      status: 0,
      reference: '',
    }));
  };
  return (
    <Box>
      <WithdrawalsFilter
        totalCount={totalCount}
        setInputValues={setInputValues}
        inputValues={inputValues}
        url={() => filterApply(
          inputValues.status,
          inputValues.reference,
          getStartDate(),
          getEndDate(),
        )}
        loading={WithdrawLoading}
        closeFilter={() => { closeFilter('status', 'reference'); }}
        state={date}
        setState={setDate}
        getStartDate={getStartDate()}
        getEndDate={getEndDate()}
      />
      <TableDataWithdraw list={getWithdrawals?.data.results} />
      {getWithdrawals?.data.count === 0 && !WithdrawLoading && (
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
      {getWithdrawals?.data.count > 0 && !WithdrawLoading && (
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
}
