import { FC } from 'react';
import { ArzSepaarModal } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import SubscriptionTableModal from './SubscriptionTableModal';
import { useTranslation } from 'react-i18next';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import {
  ISubscriptionInfo,
  ISubscriptions,
} from '@merchant/app/modules/payment-tools/core/model';
import Skeleton from '@mui/material/Skeleton';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import {
  subscription,
  subscriptionService,
} from '@merchant/app/modules/payment-tools/core/service';
import { toast } from 'react-toastify';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import {Separator} from '@new-arzsepaar/theme-ui';
import useFormattedDate from '@merchant/core/hooks/useFormattedDate';

export interface IModalReadOnlySubscription {
  setIsOpen: (value: boolean) => void;
  isOpen: boolean;
  informationModal?: ISubscriptionInfo;
  isLoading: boolean;
  id?: string;
  setSubscriptionsListList: (value: ISubscriptions[]) => void;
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

const ModalReadOnlySubscription: FC<IModalReadOnlySubscription> = ({
  setIsOpen,
  isOpen,
  informationModal,
  isLoading,
  id,
  setSubscriptionsListList,
}) => {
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
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <ArzSepaarModal setIsOpen={setIsOpen} isOpen={isOpen} minWidth="800px">
      <Typography sx={{ paddingLeft: '2rem' }} variant="xLarge">
        {t('subscription.subscriptionDetails')}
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
                color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['100']}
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
                  val = useFormattedDate(val, 'D MMM YYYY, hh:mma');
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
              if (title[item] === 'global.amount') {
                val = Separator(val)
              }
              return (
                <Typography
                  color={(theme) =>
                    (theme.palette.primary as ArzSepaarColor)['contrastText']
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
        <Box display="flex" gap={2}>
          <Button
            variant="contained"
            onClick={() => navigate(`/payment-tools/subscriptions/edit/${id}`)}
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
    </ArzSepaarModal>
  );
};

export default ModalReadOnlySubscription;
