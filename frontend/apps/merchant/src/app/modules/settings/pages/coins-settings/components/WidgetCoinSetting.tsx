import { FC } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { MainContainer, ZionSwitch } from '@new-zion/theme-ui';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import { ICurrencyCard, IWidgetCoinSetting } from '@merchant/app/modules/settings/core/model';
import { CoinButton, WidgetCardCurrency } from '@merchant/app/modules/settings/core/style';
import currencyInfo from '@merchant/core/constant/curency-info';

const CurrencyCard:FC<ICurrencyCard> = ({ currencyItem, callbackCoin, disableChange }) => {
  return (
    <CoinButton
      activeCurrency={currencyItem.active}
      sx={{ cursor: 'pointer' }}
      onClick={() => callbackCoin(currencyItem)}
      disabled={disableChange}
    >
      <img src={currencyInfo[currencyItem.name]?.img} alt="" style={{  width: '26px', height: '26px' }}/>
      <Typography>
        {currencyItem.coin_code}
        {currencyItem.network_token_standard && ` (${currencyItem.network_token_standard})`}
      </Typography>
    </CoinButton>
  )
}

const WidgetCoinSetting:FC<IWidgetCoinSetting> = ({ title, currencyList, activeCoinCategory, callbackCoin, isLoading, disableChange, setActiveCoinCategory }) => {
  return (
    <Box mt={2}>
      <MainContainer>
        <Box display="flex" px={3} py={2} justifyContent="space-between">
          <Typography variant="xLarge">
            { title }
          </Typography>
          <ZionSwitch
            label={activeCoinCategory ? 'On' : 'Off'}
            callback={(event) => setActiveCoinCategory(event)}
            isChecked={activeCoinCategory}
            isDisabled={false}
          />
        </Box>
        <Divider />
        <WidgetCardCurrency activeCoinCategory={activeCoinCategory} display="flex" gap={2} py={2} px={3}  alignItems="center" flexWrap="wrap">
          {isLoading ? <Skeleton width="80px" height="65px" /> : (
            <>
              {currencyList.map((item,index) => <CurrencyCard callbackCoin={(event) => callbackCoin(event)} currencyItem={item} key={index} disableChange={disableChange} />)}
            </>
          )}
        </WidgetCardCurrency>
      </MainContainer>
    </Box>
  )
}

export default WidgetCoinSetting;
