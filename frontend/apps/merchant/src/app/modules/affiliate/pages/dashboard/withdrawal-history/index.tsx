import Box from '@mui/material/Box';
import React, {FC, useEffect, useState} from 'react';
import Pagination from '@mui/material/Pagination';
import {useMutation} from '@tanstack/react-query';
import {affiliateService} from '../../../core/services';
import Stack from '@mui/material/Stack';
import {IFilterSessionWithdrawal, IWithdrawalHistory,} from '../../../core/model';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import StyledContainer from '@merchant/app/modules/affiliate/core/styled/bottom-components';
import baggage from '@new-zion/assets/png/baggage.png';
import NotFoundData from '@merchant/app/modules/affiliate/core/components/NotFoundData';
import TableSection from '@merchant/app/modules/affiliate/pages/dashboard/withdrawal-history/components/TableSection';
import FilterSection from '@merchant/app/modules/affiliate/pages/dashboard/withdrawal-history/components/FilterSection';
import createColumnExcel from '@merchant/core/helper/createColumnExcel';

const WithdrawalHistory: FC = () => {
  const { currentShop } = useShopContext();
  const [withdrawalData, setWithdrawalData] = useState<IWithdrawalHistory[]>();
  const [columnExcel, setColumnExcel] = useState<{ [key:string]: string }[]>([]);
  const { createColumn } = createColumnExcel({ setColumnExcel } );
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const [inputValues, setInputValues] = useState({
    reference__icontains: '',
    address__icontains: '',
    status: '',
    created_at__gt: '',
    created_at__lt: '',
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getWithdrawal,
    data,
    isLoading: loading,
  } = useMutation(affiliateService.useWithdrawalHistory);
  useEffect(() => {
    getWithdrawal(
      { id: currentShop?.id, params: { limit: 10, offset: 0 } },
      {
        onSuccess: ({ data }) => {
          setWithdrawalData(data?.results);
          setColumnExcel([]);
          if (data.count > 0) {
            createColumn(data.results[0]);
          }
          if (data) {
            setPageCount(Math.ceil(data.count / 10));
            setTotalCount(data.count);
          }
        },
      }
    );
  }, [currentShop]);

  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getWithdrawal(
      {
        id: currentShop?.id,
        params: {
          limit,
          offset,
          status: inputValues.status,
          address__icontains: inputValues.address__icontains,
          reference__icontains: inputValues.reference__icontains,
        },
      },
      {
        onSuccess: ({ data }) => {
          setWithdrawalData(data?.results);
        },
      }
    );
    setPage(newPage);
  };

  const withdrawalsFilter = ({
    limit,
    offset,
    reference,
    address,
    status,
    createAtGt,
    createAtLt,
  }: IFilterSessionWithdrawal) => {
    getWithdrawal(
      {
        id: currentShop?.id,
        params: {
          limit,
          offset,
          reference__icontains: reference,
          address__icontains: address,
          status,
          created_at__gt: createAtGt,
          created_at__lt: createAtLt,
        },
      },
      {
        onSuccess: ({ data }) => {
          setWithdrawalData(data?.results);
          setPageCount(Math.ceil(data.count / 10));
          setTotalCount(data.count);
        },
      }
    );
  };

  const filterApply = (
    reference: string,
    address: string,
    status: string,
    createAtGt: string,
    createAtLt: string
  ) => {
    withdrawalsFilter({
      limit: 10,
      offset: 0,
      reference,
      address,
      status,
      createAtGt,
      createAtLt,
    });
  };

  const closeFilter = () => {
    setDatePickerState([]);
    setInputValues({
      reference__icontains: '',
      address__icontains: '',
      status: '',
      created_at__gt: '',
      created_at__lt: '',
    });
    filterApply('', '', '', '', '');
  };

  const [datePickerState, setDatePickerState] = useState<string[]>([]);

  return (
    <Box>
      <StyledContainer>
        <FilterSection
          excelColumns={columnExcel}
          setInputValues={setInputValues}
          inputValues={inputValues}
          apply={() =>
            filterApply(
              inputValues.reference__icontains,
              inputValues.address__icontains,
              inputValues.status,
              inputValues.created_at__gt,
              inputValues.created_at__lt
            )
          }
          isLoading={loading}
          closeFilter={() => {
            closeFilter();
          }}
          totalCount={totalCount}
          setDatePickerState={setDatePickerState}
          datePickerState={datePickerState}
        />
        <TableSection withdrawalData={withdrawalData} />
        {data?.data.count === 0 && !loading && (
          <NotFoundData img={baggage} />
        )}
      </StyledContainer>
      {data?.data.count > 0 && !loading && (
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
};

export default WithdrawalHistory;
