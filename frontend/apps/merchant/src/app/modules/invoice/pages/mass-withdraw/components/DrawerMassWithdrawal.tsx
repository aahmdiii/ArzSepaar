import { FC } from 'react';
import moment from 'moment/moment';
import { ZionDrawer } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { IWithdrawalInfo } from '@merchant/app/modules/invoice/core/model';
import { itemListLabelMassWithdrawal } from '@merchant/app/modules/invoice/core/constant';
import Skeleton from '@mui/material/Skeleton';
import MassWithdrawalsTableModal from '@merchant/app/modules/invoice/pages/mass-withdraw/components/MassWithdrawalsTableModal';
import { useTranslation } from 'react-i18next';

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


const DrawerMassWithdrawal: FC<IModalReadOnlyMathWithdrawal> = ({
  setIsOpen,
  isOpen,
  informationModal,
  isLoading,
}) => {
  const { t } = useTranslation();
  return (
    <ZionDrawer drawerPosition="bottom" open={isOpen} setOpen={setIsOpen}>
      <Typography sx={{ padding: '2rem 0 0 2rem' }} variant="xLarge">
        {t('massWithdrawal.title')}
      </Typography>
      <Box paddingTop="2rem">
        <Box
          display="flex"
          gap={5}
          alignItems="center"
          lineHeight={2.5}
          paddingLeft="2.5rem"
        >
          <Box display="flex" flexDirection="column">
            {itemListLabelMassWithdrawal.map((item, index) => (
              <Typography variant="xxSmallSemiBold" color="gray" key={index}>
                {t(item.label)}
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
                  val = moment(val).format('D MMM YYYY, hh:mma');
                }
              }
              return (
                <Typography variant="xxSmallSemiBold" key={index}>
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
          sx={{ maxHeight: '200px', overflow: 'auto', paddingBottom: '40px' }}
        >
          <MassWithdrawalsTableModal
            listWithdrawal={informationModal?.withdrawals}
          />
        </Box>
      </Box>
    </ZionDrawer>
  );
};

export default DrawerMassWithdrawal;
