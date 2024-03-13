import {FC} from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {currencyInfo, MainContainer, ZionSwitch} from '@new-zion/theme-ui';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import {ICurrencyCard, IWidgetCoinSetting} from '@merchant/app/modules/settings/core/model';
import {CoinButton, WidgetCardCurrency} from '@merchant/app/modules/settings/core/style';

const CurrencyCard:FC<ICurrencyCard> = ({ currencyItem, callbackCoin, disableChange }) => {
  return (
    <CoinButton
      activeCurrency={currencyItem.active}
      sx={{ cursor: 'pointer' }}
      onClick={() => callbackCoin(currencyItem)}
      disabled={disableChange}
    >
      <Box sx={{ width: '26px', height: '26px', mr: .5 }}>
        {
          currencyInfo[currencyItem.name] && (
            <img style={{ width: '20px', height: '20px' }} src={currencyInfo[currencyItem.name].img} alt={currencyItem.name} />
          )
        }
      </Box>
      <Typography>
        {currencyItem.name}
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
