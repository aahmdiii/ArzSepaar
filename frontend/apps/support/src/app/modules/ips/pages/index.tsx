import React, { useState } from 'react';
import Box from '@mui/material/Box';
import FilterSection from '../core/component/FilterSection';
import { ZionBaseCard } from '@new-zion/theme-ui';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';
import { useIp } from '@support/app/modules/ips/core/hooks/useIp';
import Table from '@support/app/modules/ips/core/component/Table';

const Ips = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const shop = urlParams.get('shop');
  const [filter, setFilter] = useState({
    address__icontains: '',
    status: '',
    shop: shop
  });
  const {
    data,
    isLoading,
    goTo,
    setInputValues
  } = useIp();

  return (
    <Box>
      <ZionBaseCard title="IPs" withoutBorderBottom={true}>
        <FilterSection
          setInputValues={setFilter}
          inputValues={filter}
          apply={() =>
            setInputValues(filter)
          }
          isLoading={isLoading}
          closeFilter={() => {
            setFilter({
              address__icontains: '',
              status: '',
              shop: ''
            });
            setInputValues({
              address__icontains: '',
              status: '',
              shop: ''
            });
          }}
          totalCount={data?.count}
          isLine={false}
        />
      </ZionBaseCard>
      <Table data={data} goTo={goTo} isLoading={isLoading} />
    </Box>
  );
};

export default Ips;
