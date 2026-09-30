import { FC } from 'react';
import { MainContainer } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { useTranslation } from 'react-i18next';

export interface IHeaderSection {
  openModal: () => void;
}

const HeaderSection: FC<IHeaderSection> = ({ openModal }) => {
  const { t } = useTranslation();
  return (
    <MainContainer>
      <Box
        paddingX={2}
        paddingY={2}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
      >
        <Box sx={{ width: { xd: '100%', lg: '75%' } }}>
          <Typography color="GrayText" variant="smallMedium">
            {t('account.shops.description')}
          </Typography>
        </Box>
        <Button
          variant="contained"
          sx={{ color: 'white', paddingY: 2 }}
          onClick={openModal}
        >
          {t('account.shops.addNewShop')}
        </Button>
      </Box>
    </MainContainer>
  );
};

export default HeaderSection;
