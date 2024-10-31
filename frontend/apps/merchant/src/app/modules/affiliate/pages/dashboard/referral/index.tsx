import React, { FC, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Pagination from '@mui/material/Pagination';
import { useMutation } from '@tanstack/react-query';
import { affiliateService } from '../../../core/services';
import { IReferralTable } from '../core/model';
import Stack from '@mui/material/Stack';
import { IFilterSession } from '../../../core/model';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import StyledContainer from '@merchant/app/modules/affiliate/core/styled/bottom-components';
import baggage from '@new-zion/assets/png/baggage.png';
import NotFoundData from '@merchant/app/modules/affiliate/core/components/NotFoundData';
import TableSection from '@merchant/app/modules/affiliate/pages/dashboard/referral/components/TableSection';
import FilterSection from '@merchant/app/modules/affiliate/pages/dashboard/referral/components/FilterSection';
import createColumnExcel from '@merchant/core/helper/createColumnExcel';

const ReferralTable: FC = () => {
  const { currentShop } = useShopContext();
  const [referralData, setReferralData] = useState<IReferralTable[]>();
  const [columnExcel, setColumnExcel] = useState<{ [key:string]: string }[]>([]);
  const { createColumn } = createColumnExcel({ setColumnExcel } );
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const [inputValues, setInputValues] = useState({
    email__icontains: '',
    level: '',
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getReferral,
    data,
    isLoading: loading,
  } = useMutation(affiliateService.useAffiliateReferral);
  useEffect(() => {
    getReferral(
      { id: currentShop?.id, params: { limit: 10, offset: 0 } },
      {
        onSuccess: ({ data }) => {
          setReferralData(data?.results);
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
    getReferral(
      {
        id: currentShop?.id,
        params: {
          limit,
          offset,
          level: inputValues.level,
          email__icontains: inputValues.email__icontains,
        },
      },
      {
        onSuccess: ({ data }) => {
          setReferralData(data?.results);
          setTotalCount(data.count);
        },
      }
    );
    setPage(newPage);
  };

  const referralsFilter = ({ limit, offset, email, level }: IFilterSession) => {
    getReferral(
      {
        id: currentShop?.id,
        params: {
          limit,
          offset,
          email__icontains: email,
          level,
        },
      },
      {
        onSuccess: ({ data }) => {
          setReferralData(data?.results);
          setPageCount(Math.ceil(data.count / 10));
          setTotalCount(data.count);
        },
      }
    );
  };

  const filterApply = (email: string, level: string) => {
    referralsFilter({
      limit: 10,
      offset: 0,
      email,
      level,
    });
  };

  const closeFilter = () => {
    setInputValues({
      email__icontains: '',
      level: '',
    });
    filterApply('', '');
  };


  return (
    <Box>
      <StyledContainer>
        <FilterSection
          columnExcel={columnExcel}
          setInputValues={setInputValues}
          inputValues={inputValues}
          apply={() =>
            filterApply(inputValues.email__icontains, inputValues.level)
          }
          isLoading={loading}
          closeFilter={() => {
            closeFilter();
          }}
          totalCount={totalCount}
        />
        <TableSection referralData={referralData} />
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

export default ReferralTable;
