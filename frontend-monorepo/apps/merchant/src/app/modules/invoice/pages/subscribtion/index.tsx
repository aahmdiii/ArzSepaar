import React, { FC, useEffect, useState } from 'react';
import { ZionBaseCard } from '@new-zion/theme-ui';
import TableSubscriptions from '@merchant/app/modules/invoice/pages/subscribtion/components/TableSubscriptions';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMutation } from '@tanstack/react-query';
import { subscription } from '@merchant/app/modules/invoice/core/service';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import { ZionColor } from '@mui/material/styles/createPalette';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import {
  ISubscriptionInfo,
  ISubscriptions,
} from '@merchant/app/modules/invoice/core/model';
import ModalReadOnlySubscription from '@merchant/app/modules/invoice/pages/subscribtion/components/ModalReadOnlySubscription';
import DrawerSubscription from '@merchant/app/modules/invoice/pages/subscribtion/components/DrawerSubscription';
import Typography from '@mui/material/Typography';

const Subscriptions: FC = () => {
  const [subscriptionsList, setSubscriptionsListList] = useState<
    ISubscriptions[]
  >([]);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [information, setInformationModal] = useState<ISubscriptionInfo>();
  const {
    mutate: getSubscriptions,
    data,
    isLoading,
  } = useMutation(subscription.useGetSubscription);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { currentShop } = useShopContext();
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);

  useEffect(() => {
    getSubscriptions(
      { id: currentShop?.id, params: { limit: 10, offset: 0 } },
      {
        onSuccess: ({ data }) => {
          setSubscriptionsListList(data.results);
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
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getSubscriptions(
      { id: currentShop?.id, params: { limit, offset } },
      {
        onSuccess: ({ data }) => {
          setSubscriptionsListList(data?.results);
        },
      }
    );
    setPage(newPage);
  };

  return (
    <Box>
      <ZionBaseCard
        isLine={true}
        title="analytics.subscription.title"
        description="analytics.subscription.describe"
        moreDescription={t('analytics.subscription.moreDescribe')}
        callBack={() => navigate('/payment-tools/subscriptions/create')}
        labelButton={currentShop?.membership?.payments_tools !== 'CHANGE' && currentShop?.membership !== null ? undefined : t('global.create')}
      >
        <TableSubscriptions
          subscriptionsList={subscriptionsList}
          setInformationModal={(item) => setInformationModal(item)}
          setIsOpen={() => setIsOpen(true)}
          isLoading={isLoading}
        />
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
        <ModalReadOnlySubscription
          isLoading={isLoading}
          informationModal={information}
          isOpen={isOpen}
          id={information?.id}
          setIsOpen={setIsOpen}
          setSubscriptionsListList={setSubscriptionsListList}
        />
        <DrawerSubscription
          isLoading={isLoading}
          informationModal={information}
          isOpen={isOpen}
          setIsOpen={setIsOpen}
          setSubscriptionsListList={setSubscriptionsListList}
          id={information?.id}
        />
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
export default Subscriptions;
