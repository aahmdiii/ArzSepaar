import {FC} from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {MainContainer, ZionSwitch} from '@new-zion/theme-ui';
import Divider from '@mui/material/Divider';
import {ICurrencyCard, IWidgetCoinSetting} from '../model';
import {CurrencyBox, WidgetCardCurrency} from '../style';
import SvgIcon from '@mui/material/SvgIcon';

const CurrencyCard:FC<ICurrencyCard> = ({ currencyIcon, currencyName, activeCoin }) => {
  return (
    <>
      <CurrencyBox activeCurrency={activeCoin} p={1} borderRadius={2}>
        <SvgIcon>
          {currencyIcon}
        </SvgIcon>
        <Typography>
          {currencyName}
        </Typography>
      </CurrencyBox>
    </>
  )
}

const WidgetCoinSetting:FC<IWidgetCoinSetting> = ({ title, activeSwitch, currencyList, activeCoinCategory }) => {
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
        <WidgetCardCurrency activeCoinCategory={activeCoinCategory} display="flex" gap={2} py={2} px={3}  alignItems="center">
          {currencyList.map((item) => <CurrencyCard currencyIcon={item.currencyIcon} currencyName={item.currencyName} activeCoin={item.activeCoin} />)}
        </WidgetCardCurrency>
      </MainContainer>
    </Box>
  )
}

export default WidgetCoinSetting;
