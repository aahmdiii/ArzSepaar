import React, {FC, useEffect, useState} from 'react';
import Box from '@mui/material/Box';
import Pagination from '@mui/material/Pagination';
import {useMutation} from '@tanstack/react-query';
import {affiliateService} from '../../../core/services';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import {IFilterSessionIncome, IIncomes} from '../../../core/model';
import Stack from '@mui/material/Stack';
import StyledContainer from '@merchant/app/modules/affiliate/core/styled/bottom-components';
import baggage from '@new-zion/assets/png/baggage.png';
import NotFoundData from '@merchant/app/modules/affiliate/core/components/NotFoundData';
import FilterSection from '@merchant/app/modules/affiliate/pages/dashboard/income/components/FilterSection';
import TableSection from '@merchant/app/modules/affiliate/pages/dashboard/income/components/TableSection';
import createColumnExcel from '@merchant/core/helper/createColumnExcel';

const Income: FC = () => {
  const [inputValues, setInputValues] = useState({
    reference__icontains: '',
    email__icontains: '',
    created_at__gt: '',
    created_at__lt: '',
  });
  const [totalCount, setTotalCount] = useState(0);

  const [incomesData, setIncomesData] = useState<IIncomes[] | undefined>();
  const [pageCount, setPageCount] = useState<number>();
  const [columnExcel, setColumnExcel] = useState<{ [key:string]: string }[]>([]);
  const { createColumn } = createColumnExcel({ setColumnExcel } );
  const [page, setPage] = useState(1);
  const { currentShop } = useShopContext();
  const {
    mutate: getIncomes,
    data,
    isLoading: loading,
  } = useMutation(affiliateService.useAffiliateIncome);
  useEffect(() => {
    getIncomes(
      { id: currentShop?.id, params: { limit: 10, offset: 0 } },
      {
        onSuccess: ({ data }) => {
          setIncomesData(data?.results);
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
    getIncomes(
      {
        id: currentShop?.id,
        params: {
          limit,
          offset,
          reference__icontains: inputValues.reference__icontains,
          email__icontains: inputValues.email__icontains,
          created_at__gt: inputValues.created_at__gt,
          created_at__lt: inputValues.created_at__lt,
        },
      },
      {
        onSuccess: ({ data }) => {
          setIncomesData(data?.results);
        },
      }
    );
    setPage(newPage);
  };

  const incomesFilter = ({
    limit,
    offset,
    reference,
    email,
    createdAtGt,
    createdAtLt,
  }: IFilterSessionIncome) => {
    getIncomes(
      {
        id: currentShop?.id,
        params: {
          limit,
          offset,
          reference__icontains: reference,
          email__icontains: email,
          created_at__gt: createdAtGt,
          created_at__lt: createdAtLt,
        },
      },
      {
        onSuccess: ({ data }) => {
          setIncomesData(data?.results);
          setPageCount(Math.ceil(data.count / 10));
          setTotalCount(data.count);
        },
      }
    );
  };

  const filterApply = (
    reference: string,
    email: string,
    createdAtGt: string,
    createdAtLt: string
  ) => {
    incomesFilter({
      limit: 10,
      offset: 0,
      reference,
      email,
      createdAtGt,
      createdAtLt,
    });
  };

  const closeFilter = () => {
    setDatePickerState([]);
    setInputValues({
      reference__icontains: '',
      email__icontains: '',
      created_at__gt: '',
      created_at__lt: '',
    });
    filterApply('', '', '', '');
  };


  const [datePickerState, setDatePickerState] = useState<string[]>([]);

  return (
    <Box>
      <StyledContainer>
        <FilterSection
          setInputValues={setInputValues}
          inputValues={inputValues}
          columnExcel={columnExcel}
          apply={() =>
            filterApply(
              inputValues.reference__icontains,
              inputValues.email__icontains,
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
        <TableSection incomesData={incomesData} />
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

export default Income;
