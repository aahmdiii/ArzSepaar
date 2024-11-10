import { FC } from 'react';
import { ZionModal } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import MassWithdrawalsTableModal from './MassWithdrawalsTableModal';
import { useTranslation } from 'react-i18next';
import { IWithdrawalInfo } from '@merchant/app/modules/payment-tools/core/model';
import moment from 'moment/moment';
import Skeleton from '@mui/material/Skeleton';
import { ZionColor } from '@mui/material/styles/createPalette';
import useFormattedDate from '@merchant/core/hooks/useFormattedDate';

export interface IModalReadOnlyMathWithdrawal {
  setIsOpen: (value: boolean) => void;
  isOpen: boolean;
  informationModal?: IWithdrawalInfo;
  isLoading: boolean;
}

const title: Record<string, string> = {
  reference: 'global.reference',
  created_at: 'global.createdAt',
  modified_at: 'tables.modifiedAt',
};

const ModalReadOnlyMassWithdrawal: FC<IModalReadOnlyMathWithdrawal> = ({
  setIsOpen,
  isOpen,
  informationModal,
  isLoading,
}) => {
  const { t } = useTranslation();
  return (
    <ZionModal setIsOpen={setIsOpen} isOpen={isOpen} minWidth="800px">
      <Typography sx={{ paddingLeft: '2rem' }} variant="xLarge">
        {t('massPayouts.title')}
      </Typography>
      <Box paddingTop="2rem">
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
                title[item] === 'tables.modifiedAt' ||
                title[item] === 'global.createdAt'
              ) {
                if (val !== false && val !== undefined) {
                  val = useFormattedDate(val, 'D MMM YYYY, hh:mma');
                }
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
        <Box mt={2} sx={{ maxHeight: '200px', overflow: 'auto' }}>
          <MassWithdrawalsTableModal
            listWithdrawal={informationModal?.withdrawals}
          />
        </Box>
      </Box>
    </ZionModal>
  );
};

export default ModalReadOnlyMassWithdrawal;
