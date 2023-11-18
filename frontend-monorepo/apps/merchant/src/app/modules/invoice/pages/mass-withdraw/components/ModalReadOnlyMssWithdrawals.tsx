import { FC } from 'react';
import { ZionModal } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import MassWithdrawalsTableModal from './MassWithdrawalsTableModal';
import { useTranslation } from 'react-i18next';
import { IWithdrawalInfo } from '@merchant/app/modules/invoice/core/model';
import moment from 'moment/moment';
import Skeleton from '@mui/material/Skeleton';
import { ZionColor } from '@mui/material/styles/createPalette';

export interface IModalReadOnlyMathWithdrawal {
  setIsOpen: (value: boolean) => void;
  isOpen: boolean;
  informationModal?: IWithdrawalInfo;
  isLoading: boolean;
}

const title: Record<string, string> = {
  reference: 'Reference',
  created_at: 'Created at',
  modified_at: 'Modified at',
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
        {t('analytics.massPayouts.title')}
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
                title[item] === 'Modified at' ||
                title[item] === 'Created at'
              ) {
                if (val !== false && val !== undefined) {
                  val = moment.utc(val).format('D MMM YYYY, hh:mma');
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
        <Box
          mt={2}
          sx={{ maxHeight: '200px', overflow: 'auto', height: '500px' }}
        >
          <MassWithdrawalsTableModal
            listWithdrawal={informationModal?.withdrawals}
          />
        </Box>
      </Box>
    </ZionModal>
  );
};

export default ModalReadOnlyMassWithdrawal;
