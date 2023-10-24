import {FC} from 'react';
import {MainContainer, ZionSwitch} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import SvgIcon from '@mui/material/SvgIcon';
import Button from '@mui/material/Button';
import {useTranslation} from 'react-i18next';
import {CurrencyBox} from '../style';
import {ICurrencyItemBox, IMainPage} from '../model';
import {currencyConvertList} from '@merchant/src/app/modules/settings/pages/auto-convert/core/constant';

const CurrencyItemBox:FC<ICurrencyItemBox> = ({ currencyTitle, currencyIcon }) => {
  return (
    <CurrencyBox padding={1} mt={2} borderRadius={2} gap={1}>
      <SvgIcon>
        {currencyIcon}
      </SvgIcon>
      <Typography variant="smallBold">
        {currencyTitle}
      </Typography>
    </CurrencyBox>
  )
}

const MainPage:FC<IMainPage> = ({ callback }) => {
  const { t } = useTranslation();
  return (
    <>
      <MainContainer>
        <Box padding={2} display="flex" flexDirection="column">
          <Box>
            <Typography variant="xLarge">
              {t('settings.autoConvert.title')}
            </Typography>
            <br/>
            <Typography variant="smallMedium">
              {t('settings.autoConvert.description')}
              <Typography variant="smallMedium" color="success.400">
                {t('settings.autoConvert.moreDescribe')}
              </Typography>
            </Typography>
          </Box>
          <Box display="flex" justifyContent="flex-start" mt={2}>
            <ZionSwitch label='on' callback={() => console.log('red')} isChecked={true} isDisabled={false} />
          </Box>
          <Box display="flex" flexDirection="column" mt={2}>
            <Typography variant="largeBold">
              {t('settings.autoConvert.autoConvertCurrency')}
            </Typography>
            <Typography variant="smallMedium">
              {t('settings.autoConvert.autoConvertCurrencyDescribe')}
            </Typography>
          </Box>
          <Box display="flex" flexDirection="column" mt={4}>
            <Typography variant="largeBold">
              {t('settings.autoConvert.coinsConvert')}
            </Typography>
            <Typography variant="smallMedium">
              {t('settings.autoConvert.coinConvertDescribe')}
            </Typography>
          </Box>
          <Box display="flex" flexWrap="wrap" gap={2}>
            {currencyConvertList.map((item) => <CurrencyItemBox currencyIcon={item.currencyIcon} currencyTitle={item.currencyTitle} />)}
          </Box>
          <Box mt={2}>
            <Button variant='text' disableRipple size="small" sx={{ display: 'block', textAlign: 'start' }} onClick={callback}>
              {t('global.edit')}
            </Button>
          </Box>
        </Box>
      </MainContainer>
    </>
  )
}

export default MainPage;
