import { FC } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import {
  colors,
  MainContainer,
  ArzSepaarCheckbox,
  ArzSepaarSwitch,
} from '@new-arzsepaar/theme-ui';
import { useTranslation } from 'react-i18next';

export interface ICardShops {
  activeCallback: () => void;
  defaultCallback: () => void;
  openEditModal: () => void;
  shopName: string;
  isCheckedDefault: boolean;
  isCheckedActive: boolean;
}

const CardShops: FC<ICardShops> = ({
  defaultCallback,
  activeCallback,
  shopName,
  openEditModal,
  isCheckedDefault,
  isCheckedActive,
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
          <Typography
            color={isCheckedActive ? 'primary' : colors.tertiary['100']}
            variant="xLarge"
            sx={{
              maxWidth: {
                xs: '120px',
                sm: '160px',
                md: '200px',
                lg: '300px',
                xl: 'none',
              },
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {shopName}
          </Typography>

          <Button
            disableRipple
            variant="text"
            size="small"
            onClick={openEditModal}
            sx={{ display: 'block', textAlign: 'start' }}
          >
            {t('global.edit')}
          </Button>
        </Box>
        <Box display="flex" gap={2} alignItems="center">
          <ArzSepaarCheckbox
            variant="filled"
            callback={defaultCallback}
            label={t('account.shops.default')}
            isChecked={isCheckedDefault}
          />
          <ArzSepaarSwitch
            label={t('global.active')}
            callback={activeCallback}
            isChecked={isCheckedActive}
            isDisabled={false}
          />
        </Box>
      </Box>
    </MainContainer>
  );
};

export default CardShops;
