import { FC } from 'react';
import { Search, ArzSepaarModal, ArzSepaarSelect } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TableCurrency from './TableCurrency';
import { useTranslation } from 'react-i18next';
import { IOptionSelect, ITableCurrency } from '@merchant/app/modules/settings/core/model';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import { styled } from '@mui/material/styles';
import { getFormattedConvertibleCurrencies } from 'libs/utils';

export interface IModalConvert extends ITableCurrency {
  setIsOpen: (event: boolean) => void;
  isOpen: boolean;
  arzsepaarSelectOptions: IOptionSelect[];
  callbackSelectBox: (event: string) => void;
  autoConvertValue: string;
  setSearchCoin: (event: string) => void;
}

const CoinsContainerStyle = styled('div')(() => ({
  marginTop: '20px',
  height: '300px',
  overflowY: 'auto',
  '&::-webkit-scrollbar': {
    display: 'none',
  },
  overflowX: 'hidden',
}));

const ModalConvert: FC<IModalConvert> = ({
  setIsOpen,
  isOpen,
  listCurrency,
  changeAutoConvertStatus,
  arzsepaarSelectOptions,
  callbackSelectBox,
  autoConvertValue,
  setSearchCoin,
}) => {
  const { t } = useTranslation();
  
  const formattedConvertibleCurrencies = getFormattedConvertibleCurrencies(listCurrency);

  return (
    <ArzSepaarModal setIsOpen={setIsOpen} isOpen={isOpen} maxWidth="1000px">
      <Box display="flex" flexDirection="column" lineHeight={2}>
        <Typography
          variant="xLarge"
          color={(theme) => (theme.palette.primary as ArzSepaarColor)['dark']}
        >
          {t('settings.autoConvert.modal.title')}
        </Typography>
        <Typography
          variant="smallMedium"
          color={(theme) =>
            (theme.palette.primary as ArzSepaarColor)['contrastText']
          }
          sx={{ opacity: '0.6' }}
        >
          {t('settings.autoConvert.modal.describe')}
        </Typography>
        <Typography variant="largeBold">
          {t('settings.autoConvert.modal.labelSelectBox')}
        </Typography>
        <Box width={{ lg: '20%', xs: '100%' }} my={1}>
          <ArzSepaarSelect
            options={arzsepaarSelectOptions}
            value={autoConvertValue}
            callback={(e) => callbackSelectBox(e as string)}
          />
        </Box>
        <Typography variant="largeBold">
          {t('settings.autoConvert.modal.labelInput')}
        </Typography>
        <Box width={{ lg: '50%', xs: '100%' }}>
          <Search
            filterBySearch={(event) => setSearchCoin(event)}
            placeholder="BTC, ETC, USDT..."
          />
        </Box>
      </Box>
      <CoinsContainerStyle>
        <TableCurrency
          listCurrency={formattedConvertibleCurrencies}
          changeAutoConvertStatus={(event, row) =>
            changeAutoConvertStatus(event, row)
          }
        />
      </CoinsContainerStyle>
    </ArzSepaarModal>
  );
};

export default ModalConvert;
