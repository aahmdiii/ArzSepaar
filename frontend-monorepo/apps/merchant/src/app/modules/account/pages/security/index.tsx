import {FC, useEffect, useState} from 'react';
import SecurityTopSection from '@merchant/app/modules/account/pages/security/core/components/SecurityTopSection';
import SecurityBottomSection from '@merchant/app/modules/account/pages/security/core/components/SecurityBottomSection';
import { apiSecurity } from 'apps/merchant/src/app/modules/account/pages/security/core/service';
import { useMutation } from '@tanstack/react-query';
import Pagination from '@mui/material/Pagination';
import Box from '@mui/material/Box';

const Security: FC = () => {
  const {
    mutate: getLatestSessions,
    data: latestInformation = { data: { results: [] } },
  } = useMutation(apiSecurity.useGetLatestSessions);
  const [showTableOptions, setShowTableOptions] = useState({
    limit: 10,
    offset: 0
  });
  const [ page, setPage ] = useState(1);
  const [ countPagination, setCountPagination ] = useState(0);
  const getSessions = () => {
    getLatestSessions({
      params: {
        limit: showTableOptions.limit,
        offset: showTableOptions.offset
      }
    }, {
      onSuccess: ({data}) => {
        setCountPagination(data.count)
      }
    });
  }
  useEffect(() => {
    getSessions()
  }, [showTableOptions]);

  return (
    <>
      <SecurityTopSection />
      <SecurityBottomSection latestSessions={latestInformation?.data.results} />
      <Box mt={2}>
        <Pagination
          shape="rounded"
          onChange={(event, page) => {
            setPage(page);
            setShowTableOptions((prevState) => ({
              ...prevState,
              offset: (page - 1) * 10
            }))
          }}
          page={page}
          count={Math.ceil(countPagination / 10)}
        />
      </Box>
    </>
  );
};

export default Security;
