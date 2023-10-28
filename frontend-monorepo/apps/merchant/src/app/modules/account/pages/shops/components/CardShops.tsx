import { FC } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { MainContainer, ZionCheckbox, ZionSwitch } from '@new-zion/theme-ui';
import { useTranslation } from 'react-i18next';

export interface ICardShops {
  activeCallback: () => void;
  defaultCallback: () => void;
  openModal: () => void;
  shopName: string;
}

const CardShops: FC<ICardShops> = ({
  defaultCallback,
  activeCallback,
  shopName,
  openModal,
}) => {
  const { t } = useTranslation();
  return (
    <MainContainer>
      <Box
        paddingX={2}
        paddingY={2}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        <Box display="flex" flexDirection="column" alignItems="flex-start">
          <Typography color="primary" variant="xLarge">
            {shopName}
          </Typography>
          <Button
            disableRipple
            variant="text"
            size="small"
            onClick={openModal}
            sx={{ display: 'block', textAlign: 'start' }}
          >
            {t('global.edit')}
          </Button>
        </Box>
        <Box display="flex" gap={2} alignItems="center">
          <ZionCheckbox
            variant="filled"
            callback={defaultCallback}
            label={t('account.shops.default')}
            isChecked={true}
          />
          <ZionSwitch
            label={t('account.shops.active')}
            callback={activeCallback}
            isChecked={true}
            isDisabled={false}
          />
        </Box>
      </Box>
    </MainContainer>
  );
};

export default CardShops;
