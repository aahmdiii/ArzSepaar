import React, {useEffect, useState} from 'react';
import Box from '@mui/material/Box';
import FilterSection from './components/FilterSection';
import TableSection from './components/TableSection';
import {IFilterSectionWithdrawal, IListWithdrawal} from '../../../core/model';
import {requestApi} from '../../../core/service';
import {useMutation} from '@tanstack/react-query';
import StyledContainer from '../../../core/styled/bottom-components';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';

const Withdrawal = () => {
  const [withdrawalData, setWithdrawalData] = useState<IListWithdrawal[] | undefined>();
  const [pageCountWithdrawals, setPageCountWithdrawals] = useState<number>();
  const [pageWithdrawals, setPageWithdrawals] = useState(1);
  const [inputValues, setInputValues] = useState({
    address__icontains: '',
    reference__icontains: '',
    status: '',
    type: '',
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getWithdrawal,
    data,
    isLoading: loading,
  } = useMutation(requestApi.useWithdrawalApi);
  useEffect(() => {
    getWithdrawal({}, {
      onSuccess: ({data}) => {
        setWithdrawalData(data?.results);
        if (data) {
          setPageCountWithdrawals(Math.ceil(data.count / 10));
          setTotalCount(data.count);
        }
      }
    });
  }, []);

  const withdrawalFilter = (
    {
      limit,
      offset,
      address,
      reference,
      type,
      status,
    }: IFilterSectionWithdrawal
  ) => {
    getWithdrawal(
      {
        limit,
        offset,
        address__icontains: address,
        reference__icontains: reference,
        type,
        status,
      }, {
        onSuccess: ({data}) => {
          setWithdrawalData(data?.results);
          setPageCountWithdrawals(Math.ceil(data.count / 10));
          setTotalCount(data.count);
        }
      }
    );
  }

  const filterApply = (
    address: string,
    reference: string,
    type: string,
    status: string,
  ) => {
    withdrawalFilter(
      {
        limit: 10,
        offset: 0,
        address,
        reference,
        type,
        status,
      }
    );
  };
  const updateFilter = (value: {
    type: string,
    status: string,
    address__icontains: string,
    reference__icontains: string,
  }) => {
    setInputValues({
      address__icontains: value.address__icontains,
      reference__icontains: value.reference__icontains,
      type: value.type,
      status: value.status,
    });
  };

  const closeFilter = () => {
    setInputValues({
      address__icontains: '',
      reference__icontains: '',
      type: '',
      status: '',
    })
    filterApply('', '', '', '');
  };

  const handleChangePageWithdrawal = (event: React.ChangeEvent<unknown>, newPage: number) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getWithdrawal({limit, offset}, {
      onSuccess: ({data}) => {
        setWithdrawalData(data?.results);
        if (data) {
          setPageCountWithdrawals(Math.ceil(data.count / 10));
        }
      }
    });
    setPageWithdrawals(newPage);
  };
  return (
    <Box>
      <StyledContainer>
        <FilterSection
          setInputValues={updateFilter}
          inputValues={inputValues}
          apply={() => filterApply(
            inputValues.address__icontains,
            inputValues.reference__icontains,
            inputValues.type,
            inputValues.status,
          )}
          isLoading={loading}
          closeFilter={() => {
            closeFilter();
          }}
          totalCount={totalCount}
        />
        <TableSection listWithdrawal={withdrawalData}/>
      </StyledContainer>
      {data?.data.count > 0 && !loading && (
        <Stack padding="10px">
          <Pagination
            count={pageCountWithdrawals}
            page={pageWithdrawals}
            shape="rounded"
            onChange={handleChangePageWithdrawal}
            size="small"
          />
        </Stack>
      )}
    </Box>
  );
}

export default Withdrawal;
