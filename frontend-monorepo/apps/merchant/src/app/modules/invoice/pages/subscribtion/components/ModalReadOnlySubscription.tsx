import { FC } from 'react';
import { ZionModal } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import SubscriptionTableModal from './SubscriptionTableModal';
import { useTranslation } from 'react-i18next';
import { ZionColor } from '@mui/material/styles/createPalette';

import { ISubscriptionInfo } from '@merchant/app/modules/invoice/core/model';
import moment from 'moment';
import Skeleton from '@mui/material/Skeleton';
import { useNavigate } from 'react-router-dom';

export interface IModalReadOnlySubscription {
  setIsOpen: (value: boolean) => void;
  isOpen: boolean;
  informationModal?: ISubscriptionInfo;
  isLoading: boolean;
  id?: string;
}

const title: Record<string, string> = {
  reference: 'Reference',
  created_at: 'Created at',
  modified_at: 'Started at',
  order_id: 'Order id',
  order_description: 'Description',
  amount: 'amount',
  currency: 'Pay currency',
  customers_count: 'Customers count',
};

const ModalReadOnlySubscription: FC<IModalReadOnlySubscription> = ({
  setIsOpen,
  isOpen,
  informationModal,
  isLoading,
  id,
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <ZionModal setIsOpen={setIsOpen} isOpen={isOpen} minWidth="800px">
      <Typography sx={{ paddingLeft: '2rem' }} variant="xLarge">
        {t('analytics.subscription.create.title')}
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
                title[item] === 'Started at' ||
                title[item] === 'Created at'
              ) {
                if (val !== false && val !== undefined) {
                  val = moment.utc(val).format('D MMM YYYY, hh:mma');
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
        <Button
          variant="contained"
          onClick={() => navigate(`/invoice-tools/subscriptions/edit/${id}`)}
        >
          {t('analytics.subscription.editSubscription')}
        </Button>
      </Box>
    </ZionModal>
  );
};

export default ModalReadOnlySubscription;
