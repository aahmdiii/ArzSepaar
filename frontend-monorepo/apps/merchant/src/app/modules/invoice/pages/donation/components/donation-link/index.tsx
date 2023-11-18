import React, { useEffect, useState } from 'react';
import { ZionBaseCard } from '@new-zion/theme-ui';
import TableSection from '../donation-link/components/TableSection';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import { useMutation } from '@tanstack/react-query';
import { donationLink } from '../../../../core/service';
import { IListDonationLink } from '../../../../core/model';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { ZionColor } from '@mui/material/styles/createPalette';
import { useTranslation } from 'react-i18next';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';

const DonationLink = () => {
  const { currentShop } = useShopContext();
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const [donationLinkList, setDonationLinkList] =
    useState<IListDonationLink[]>();
  const {
    mutate: getDonationLink,
    data,
    isLoading,
  } = useMutation(donationLink.useDonationLink);

  useEffect(() => {
    getDonationLink(
      { id: currentShop?.id, params: { limit: 10, offset: 0 } },
      {
        onSuccess: ({ data }) => {
          setDonationLinkList(data?.results);
          if (data) {
            setPageCount(Math.ceil(data.count / 10));
          }
        },
      }
    );
  }, []);
  const { t } = useTranslation();

  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getDonationLink(
      { id: currentShop?.id, params: { limit, offset } },
      {
        onSuccess: ({ data }) => {
          setDonationLinkList(data?.results);
        },
      }
    );
    setPage(newPage);
  };
  return (
    <Box>
      <ZionBaseCard
        title="Donation link"
        labelButton="Create"
        description="You can create a donation link here. When a user clicks on such a link they will be redirected to a payment page where they can donate you money."
        moreDescription="How to create payment link?"
      >
        <TableSection listDonationLink={donationLinkList} />
        {data?.data.count === 0 && !isLoading && (
          <Box textAlign="left" padding="0 0 20px 20px">
            <Typography
              variant="xMedium"
              color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
            >
              {t('global.NoDataYet')}
            </Typography>
          </Box>
        )}
      </ZionBaseCard>
      {data?.data.count > 0 && !isLoading && (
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

export default DonationLink;
