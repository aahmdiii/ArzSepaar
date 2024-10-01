import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React, {FC, useState} from 'react';
import {CoinCardItem} from '@checkout/core/style';
import {IShopCurrency} from '@checkout/core/models';
import CircularProgress from '@mui/material/CircularProgress/CircularProgress';
import Box from '@mui/material/Box';
import currencyInfo from '@checkout/core/constant/curency-info';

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
        <>
          {!item.fiat &&
            <Grid item xs={12} sm={6} key={index}>
              <CoinCardItem
                onClick={() => onSelectCurrency(item)}
                disabled={isLoadingGenerate}
              >
                <Box display={'flex'} gap={'14px'}>
                  <img src={currencyInfo[item?.name]?.img} alt="" style={{  width: '40px', height: '40px', margin: 'auto' }}/>
                  <Stack>
                    <Typography variant={'largeBold'} color={'tertiary.600'}>
                      {item.coin_name}
                      {item.network_token_standard ? ` (${item.network_token_standard})` : ''}
                    </Typography>
                    <Typography variant={'smallSemiBold'} color={'tertiary.200'}>
                      {item.network_name}
                    </Typography>
                  </Stack>
                </Box>
                {isLoadingGenerate && currency === item.currency_id &&
                  <Box>
                    <CircularProgress size={40} />
                  </Box>}
              </CoinCardItem>
            </Grid>
          }
        </>
      ))}
    </Grid>
  );
};
export default CoinCardList;
