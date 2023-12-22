import { FC } from 'react';
import moment from 'moment/moment';
import { ZionDrawer } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {
  ISubscriptionInfo,
  ISubscriptions,
} from '@merchant/app/modules/invoice/core/model';
import { ZionColor } from '@mui/material/styles/createPalette';
import Skeleton from '@mui/material/Skeleton';
import { useTranslation } from 'react-i18next';
import SubscriptionTableModal from '@merchant/app/modules/invoice/pages/subscribtion/components/SubscriptionTableModal';
import Button from '@mui/material/Button';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import { useMutation } from '@tanstack/react-query';
import {
  subscription,
  subscriptionService,
} from '@merchant/app/modules/invoice/core/service';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

export interface IModalReadOnlySubscription {
  setIsOpen: (value: boolean) => void;
  isOpen: boolean;
  informationModal?: ISubscriptionInfo;
  isLoading: boolean;
  setSubscriptionsListList: (value: ISubscriptions[]) => void;
  id?: string;
}

const title: Record<string, string> = {
  reference: 'global.reference',
  created_at: 'global.createdAt',
  order_id: 'global.orderId',
  order_description: 'subscription.descriptionTitle',
  amount: 'global.amount',
  currency: 'global.headerCurrency',
  customers_count: 'subscription.customersCount',
  active: 'global.active',
};

const DrawerMassWithdrawal: FC<IModalReadOnlySubscription> = ({
  setIsOpen,
  isOpen,
  informationModal,
  isLoading,
  setSubscriptionsListList,
  id,
}) => {
  const { t } = useTranslation();
  const { currentShop } = useShopContext();
  const { mutate: UpdateSubscription } = useMutation(
    subscriptionService.useUpdateSubscription
  );
  const { mutate: getSubscriptions } = useMutation(
    subscription.useGetSubscription
  );
  const updateSubscription = (active: boolean) => {
    UpdateSubscription(
      {
        params: { id: informationModal?.id, idShop: currentShop?.id },
        body: { active },
      },
      {
        onSuccess: ({ data }) => {
          setIsOpen(false);
          toast.success('Edited successfully');
          getSubscriptions(
            {
              id: currentShop?.id,
              params: { limit: 10, offset: 0 },
            },
            {
              onSuccess: ({ data }) => {
                setSubscriptionsListList(data?.results);
              },
            }
          );
        },
      }
    );
  };
  const navigate = useNavigate();
  return (
    <ZionDrawer drawerPosition="bottom" open={isOpen} setOpen={setIsOpen}>
      <Typography sx={{ padding: '2rem 0 0 2rem' }} variant="xLarge">
        {t('subscription.create.title')}
      </Typography>
      <Box>
        <Box
          display="flex"
          gap={5}
          alignItems="center"
          lineHeight={2.5}
          paddingLeft="4rem"
        >
          <Box display="flex" flexDirection="column">
            {Object.keys(title).map((key, index: number) => (
              <Typography
                variant="xxSmallSemiBold"
                color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
                key={index}
              >
                {t(title[key])}
              </Typography>
            ))}
          </Box>
          <Box display="flex" flexDirection="column">
            {Object.keys(title).map((item, index: number) => {
              let val;
              {
                informationModal && (val = informationModal[item]);
              }
              if (
                title[item] === 'global.createdAt'
              ) {
                if (val !== false && val !== undefined) {
                  val = moment(val).format('D MMM YYYY, hh:mma');
                }
              }
              if (title[item] === 'global.active') {
                if (val === true) {
                  val = 'Active';
                }
                if(val === false) {
                  val = 'Inctive';
                }
              }
              if (val === null || val === undefined || val === '') {
                val = '-';
              }
              return (
                <Typography
                  color={(theme) =>
                    (theme.palette.primary as ZionColor)['contrastText']
                  }
                  variant="xxSmallSemiBold"
                  key={index}
                >
                  {isLoading ? (
                    <Skeleton variant="text" animation="wave" />
                  ) : (
                    val
                  )}
                </Typography>
              );
            })}
          </Box>
        </Box>
        {informationModal?.customers_count !== 0 && (
          <Box mt={2} sx={{ maxHeight: '200px', overflow: 'auto' }}>
            <SubscriptionTableModal
              subscriptionList={informationModal?.customers}
            />
          </Box>
        )}
        <Box sx={{ padding: '0 0 2rem 2rem' }}>
          <Box display="flex" gap={2}>
            <Button
              variant="contained"
              onClick={() =>
                navigate(`/payment-tools/subscriptions/edit/${id}`)
              }
            >
              {t('subscription.editSubscription')}
            </Button>
            <Button
              variant="text"
              color={informationModal?.active ? 'error' : 'success'}
              onClick={() => updateSubscription(!informationModal?.active)}
            >
              {informationModal?.active ? t('global.inactive') : t('global.active')}
            </Button>
          </Box>
        </Box>
      </Box>
    </ZionDrawer>
  );
};

export default DrawerMassWithdrawal;
