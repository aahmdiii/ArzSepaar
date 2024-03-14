import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React, {FC, useState} from 'react';
import {CoinCardItem} from '@checkout/core/style';
import SvgIcon from '@mui/material/SvgIcon';
import {currencyInfo} from '@new-zion/theme-ui';
import {IShopCurrency} from '@checkout/core/models';
import CircularProgress from '@mui/material/CircularProgress/CircularProgress';
import Box from '@mui/material/Box';

type Props = {
  currencies: IShopCurrency[];
  onSelect: (currency: string) => void;
  isLoadingGenerate?: boolean
};
const CoinCardList: FC<Props> = ({currencies, onSelect, isLoadingGenerate}) => {
  // ---------------------------- methods --------------------------
  const [ currency, setCurrency ] = useState('');
  const onSelectCurrency = (item: IShopCurrency) => {
    onSelect(item.name);
    setCurrency(item.currency_id);
  };
  return (
    <Grid container my={'10px'} spacing={2}>
      {currencies.map((item, index) => (
        <Grid item xs={12} sm={6} key={index}>
          <CoinCardItem
            onClick={() => onSelectCurrency(item)}
            disabled={isLoadingGenerate}
          >
            <Box display={'flex'} gap={'14px'}>
              <SvgIcon sx={{width: '60px', height: '60px'}}>
                {currencyInfo[item?.name]?.img}
              </SvgIcon>
              <Stack>
                <Typography variant={'largeBold'} color={'tertiary.600'}>
                  {item.coin_name}
                </Typography>
                <Typography variant={'smallSemiBold'} color={'tertiary.200'}>
                  {item.name}
                </Typography>
              </Stack>
            </Box>
            {isLoadingGenerate && currency === item.currency_id &&
              <Box>
                <CircularProgress size={40} />
              </Box>}
          </CoinCardItem>
        </Grid>
      ))}
    </Grid>
  );
};
export default CoinCardList;
