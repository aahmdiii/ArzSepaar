import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { Box, Stack, Typography } from '@mui/material';
import Pagination from '@mui/material/Pagination';
import moment from 'moment/moment';
import ConversionsFilter from './ConversionFilter';
import { shopsApi } from '../../../services/_shops';
import TableDataConversions from './ConversionsTable';
import { GeneralSettings } from '../../../configs/consts';
import { ReactComponent as NotFoundData } from '../../../media/svg/not-found-data.svg';

export default function Conversions() {
  const { t } = useTranslation();
  const [totalCount, setTotalCount] = useState(0);
  const [pageCount, setPageCount] = useState();
  const [page, setPage] = useState(1);
  const { defaultShop } = useSelector((state) => state.app);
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
  const [inputValues, setInputValues] = useState({
    status: 0,
    currency__coin__code: '',
    destination_currency__coin__code: '',
  });
  const {
    mutate: getConversion,
    data: conversionList,
    isLoading: conversionLoading,
  } = shopsApi.useGetConversions();
  const getStartDate = () => {
    if (date[0].startDate !== 'NaN') {
      return moment(date[0].startDate).toISOString();
    }
    return moment(date[0].endDate).toISOString();
  };
  useEffect(() => {
    if (defaultShop) {
      getConversion();
    }
  }, [defaultShop]);

  const getEndDate = () => moment(date[0].endDate).format('YYYY-MM-DDT23:59:59.59');
  const conversion = (
    limit,
    offset,
    status,
    currencyCoinCod,
    destinationCurrencyCoinCod,
    startDate,
    endDate,
  ) => {
    getConversion({
      params: {
        limit,
        offset,
        status,
        currency__coin__code: currencyCoinCod,
        destination_currency__coin__code: destinationCurrencyCoinCod,
        created_at__gt: startDate,
        created_at__lt: endDate,
      },
    });
  };
  useEffect(() => {
    conversion();
  }, []);
  useEffect(() => {
    if (conversionList) {
      setPageCount(Math.ceil(conversionList.data.count / 10));
      setTotalCount(conversionList?.data.count);
    }
  }, [conversionList]);
  const handleChangePage = (event, newPage) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    conversion(
      limit,
      offset,
      inputValues.status,
      inputValues.currency__coin__code,
      inputValues.destination_currency__coin__code,
      getStartDate(),
      getEndDate(),
    );
    setPage(newPage);
  };

  const filterApply = (
    status,
    currencyCoinCod,
    destinationCurrencyCoinCod,
    startDate,
    endDate,
  ) => {
    conversion(
      10,
      0,
      status,
      currencyCoinCod,
      destinationCurrencyCoinCod,
      startDate,
      endDate,
    );
  };
  const closeFilter = (status, currencyCoinCod, destinationCurrencyCoinCod) => {
    if (
      inputValues[status] !== ''
      || inputValues[currencyCoinCod] !== ''
      || inputValues[destinationCurrencyCoinCod]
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
      setInputValues({ [status]: 0, [currencyCoinCod]: '', [destinationCurrencyCoinCod]: '' });
      filterApply('', '', '');
    }
    setInputValues((prevInputValues) => ({
      ...prevInputValues,
      status: 0,
      currency__coin__code: '',
      destination_currency__coin__code: '',
    }));
  };
  return (
    <Box>
      <ConversionsFilter
        totalCount={totalCount}
        setInputValues={setInputValues}
        inputValues={inputValues}
        url={() => filterApply(
          inputValues.status,
          inputValues.currency__coin__code,
          inputValues.destination_currency__coin__code,
          getStartDate(),
          getEndDate(),
        )}
        loading={conversionLoading}
        closeFilter={() => { closeFilter('status', 'currencyCoinCod', 'destinationCurrencyCoinCod'); }}
        state={date}
        setState={setDate}
        getStartDate={getStartDate()}
        getEndDate={getEndDate()}
      />
      <TableDataConversions list={conversionList?.data.results} />
      {conversionList?.data.count === 0 && !conversionLoading && (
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
      {conversionList?.data.count > 0 && !conversionLoading && (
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
