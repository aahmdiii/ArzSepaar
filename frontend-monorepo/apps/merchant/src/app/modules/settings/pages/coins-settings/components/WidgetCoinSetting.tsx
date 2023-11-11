import {FC} from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {CurrencyInfo, MainContainer, ZionSwitch} from '@new-zion/theme-ui';
import Divider from '@mui/material/Divider';
import SvgIcon from '@mui/material/SvgIcon';
import Skeleton from '@mui/material/Skeleton';
import {ICurrencyCard, IWidgetCoinSetting} from '@merchant/app/modules/settings/core/model';
import {CoinBox, WidgetCardCurrency} from '@merchant/app/modules/settings/core/style';

const CurrencyCard:FC<ICurrencyCard> = ({ currencyItem, callbackCoin }) => {
  return (
    <CoinBox
      activeCurrency={currencyItem.active}
      p={1}
      borderRadius={2}
      display="flex"
      alignItems="center"
      sx={{ cursor: 'pointer' }}
      onClick={() => callbackCoin(currencyItem)}
    >
      <SvgIcon sx={{ width: '26px', height: '26px', mr: 1 }}>
        {CurrencyInfo[currencyItem.currency_name].img}
      </SvgIcon>
      <Typography>
        {currencyItem.currency_name}
      </Typography>
    </CoinBox>
  )
}

const WidgetCoinSetting:FC<IWidgetCoinSetting> = ({ title, activeSwitch, currencyList, activeCoinCategory, callbackCoin, isLoading }) => {
  return (
    <Box mt={2}>
      <MainContainer>
        <Box display="flex" px={3} py={2} justifyContent="space-between">
          <Typography variant="xLarge">
            { title }
          </Typography>
          <Box>
            <ZionSwitch label='On' callback={() => console.log('on')} isChecked={activeSwitch} isDisabled={false} />
          </Box>
        </Box>
        <Divider />
        <WidgetCardCurrency activeCoinCategory={activeCoinCategory} display="flex" gap={2} py={2} px={3}  alignItems="center" flexWrap="wrap">
          {isLoading ? <Skeleton width="80px" height="65px" /> : (
            <>
              {currencyList.map((item,index) => <CurrencyCard callbackCoin={(event) => callbackCoin(event)} currencyItem={item} key={index} />)}
            </>
          )}
        </WidgetCardCurrency>
      </MainContainer>
    </Box>
  )
}

export default WidgetCoinSetting;
