import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React, { FC } from 'react';
import { CoinCardItem } from '@checkout/app/modules/invoice/core/styled';
import SvgIcon from '@mui/material/SvgIcon';
import { CurrencyInfo } from '@new-zion/theme-ui';
import { IShopCurrency } from '@checkout/app/modules/invoice/core/model';

type Props = {
  currencies: IShopCurrency[];
  onSelect: (currency: string) => void;
};
const CoinCardList: FC<Props> = ({ currencies, onSelect }) => {
  // ---------------------------- methods --------------------------
  const onSelectCurrency = (item: IShopCurrency) => {
    onSelect(item.name);
  };
  return (
    <Grid container my={'10px'} spacing={2}>
      {currencies.map((item, index) => (
        <Grid item xs={12} sm={6} key={index}>
          <CoinCardItem
            display={'flex'}
            alignItems={'center'}
            gap={'20px'}
            padding={'20px'}
            onClick={() => onSelectCurrency(item)}
          >
            <SvgIcon sx={{ width: '60px', height: '60px', ml: 0.5 }}>
              {CurrencyInfo[item?.name]?.img}
            </SvgIcon>
            <Stack>
              <Typography variant={'largeBold'} color={'tertiary.600'}>
                {item.coin_name}
              </Typography>
              <Typography variant={'smallSemiBold'} color={'tertiary.200'}>
                {item.name}
              </Typography>
            </Stack>
          </CoinCardItem>
        </Grid>
      ))}
    </Grid>
  );
};
export default CoinCardList;
