import React, { FC, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import PieChart from '@support/app/modules/dashboard/core/components/button-section/PieChart';
import {
  IDataCurrencyShares,
  IListShop,
} from '@support/app/modules/dashboard/core/model';
import { MainContainer } from '@new-arzsepaar/theme-ui';
import Typography from '@mui/material/Typography';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import TableSection from '@support/app/modules/dashboard/core/components/button-section/TableSection';
import { useMutation } from '@tanstack/react-query';
import { dashboardApi } from '@support/app/modules/dashboard/core/service';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import currencyInfo from '@support/core/constant/curency-info';
import { getFormattedNonFiatCurrencies } from 'libs/utils';

type ButtonSection = {
  dataCurrencyShares: IDataCurrencyShares[] | undefined;
  dailyDepositLoading: boolean;
};

const ButtonSection: FC<ButtonSection> = ({
  dataCurrencyShares,
  dailyDepositLoading,
}) => {
  const formattedDataCurrencyShares = getFormattedNonFiatCurrencies(dataCurrencyShares || []);
  const {
    mutate: getShops,
    isLoading: shopsLoading,
    data,
  } = useMutation(dashboardApi.useShopsApi);
  const [shopsData, setShopsData] = useState<IListShop[] | undefined>();
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);

  useEffect(() => {
    getShops(
      { limit: 9, offset: 0 },
      {
        onSuccess: ({ data }) => {
          setShopsData(data?.results);
          if (data) {
            setPageCount(Math.ceil(data.count / 10));
          }
        },
      }
    );
  }, []);
  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 9;
    const offset = (newPage - 1) * limit;
    getShops(
      { limit, offset },
      {
        onSuccess: ({ data }) => {
          setShopsData(data?.results);
        },
      }
    );
    setPage(newPage);
  };
  return (
    <Box
      display="flex"
      width="100%"
      flexDirection={{ xs: 'column', xl: 'row' }}
      gap={2}
      justifyContent="space-between"
    >
      <Box width={{ xs: '100%', xl: '40%' }}>
        <MainContainer>
          <Box padding="10px">
            <Typography
              variant="largeBold"
              color={(theme) => (theme.palette.primary as ArzSepaarColor)['dark']}
            >
              Currency shares
            </Typography>
            <PieChart dataCurrencyShares={formattedDataCurrencyShares} />
            <Box
              display="flex"
              mb={1}
              justifyContent="space-between"
              color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['500']}
            >
              <Typography variant="smallMediumBold">Currency</Typography>
              <Box width="45%" display="flex" justifyContent="space-between">
                <Typography variant="smallMediumBold">Percentage</Typography>
                <Typography variant="smallMediumBold">Value</Typography>
              </Box>
            </Box>
            <Divider />
            {dailyDepositLoading ? (
              <Skeleton height="170px" />
            ) : (
              <Box
                height="170px"
                sx={{
                  overflowY: 'scroll',
                  scrollbarWidth: '0',
                  '::-webkit-scrollbar': { width: '0' },
                }}
              >
                {formattedDataCurrencyShares?.map((i, index) => {
                  return (
                    <Box>
                      <Box
                        display="flex"
                        justifyContent="space-between"
                        margin="10px 0"
                      >
                        <Box display="flex" alignItems="center" gap={1}>
                          <img
                            src={
                              currencyInfo[formattedDataCurrencyShares[index]?.currency]
                                ?.img
                            }
                            style={{ width: '20px', height: '20px' }}
                          />
                          <Typography variant="xxSmallMedium">
                            {i.label}
                          </Typography>
                        </Box>
                        <Box
                          width="45%"
                          display="flex"
                          justifyContent="space-between"
                        >
                          <Typography variant="xxSmallMedium">
                            {i.percentage}
                            &nbsp; %
                          </Typography>
                          <Typography
                            color={(theme) =>
                              (theme.palette.success as ArzSepaarColor)['main']
                            }
                            variant="xxSmallMedium"
                          >
                            {i.value}
                          </Typography>
                        </Box>
                      </Box>
                      {index < formattedDataCurrencyShares.length - 1 && <Divider />}
                    </Box>
                  );
                })}
              </Box>
            )}
          </Box>
        </MainContainer>
      </Box>
      <Box width={{ xs: '100%', xl: '58%' }}>
        <MainContainer>
          <Box padding="10px">
            <Typography
              variant="largeBold"
              color={(theme) => (theme.palette.primary as ArzSepaarColor)['dark']}
            >
              Shops
            </Typography>
          </Box>
          <TableSection listShops={shopsData} />
        </MainContainer>
        {data?.data.count > 0 && !shopsLoading && (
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
    </Box>
  );
};
export default ButtonSection;
