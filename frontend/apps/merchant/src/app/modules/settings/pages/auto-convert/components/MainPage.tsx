import React, { FC } from 'react';
import { MainContainer, ArzSepaarSwitch } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import currencyInfo from '@merchant/core/constant/curency-info';
import Button from '@mui/material/Button';
import { useTranslation } from 'react-i18next';
import {
  ICurrencyItemBox,
  IMainPage,
} from '@merchant/app/modules/settings/core/model';
import { CurrencyBox } from '@merchant/app/modules/settings/core/style';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import { getFormattedCurrencyLabel } from 'libs/utils';

const CurrencyItemBox: FC<ICurrencyItemBox> = ({ currencyTitle, currencyLabel }) => {
  return (
    <CurrencyBox padding={1} borderRadius={2} gap={1}>
      <img src={currencyInfo[currencyTitle].img} alt="" />
      <Typography variant="smallMedium">{currencyLabel}</Typography>
    </CurrencyBox>
  );
};

const MainPage: FC<IMainPage> = ({
  callback,
  autoConvertSwitchValue,
  setAutoConvertSwitchValue,
  currencyList,
  autoConvertCurrencyName,
  disableChange,
}) => {
  const { t } = useTranslation();

  const currencyName = () => {
    if (autoConvertSwitchValue && autoConvertCurrencyName) {
      const selectedCurrency = currencyList.find(
        (item) => item.name === autoConvertCurrencyName || item.id === autoConvertCurrencyName
      );
      const formattedLabel = selectedCurrency
        ? getFormattedCurrencyLabel(selectedCurrency)
        : autoConvertCurrencyName;

      return (
        <Typography
          variant="xLarge"
          color={(theme) => (theme.palette.primary as ArzSepaarColor)['main']}
        >
          {formattedLabel}
        </Typography>
      );
    } else if (autoConvertCurrencyName === undefined && autoConvertSwitchValue) {
      return (
        <Box sx={{ marginTop: '15px' }}>
          <Typography
            variant="xMedium"
            color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['100']}
          >
            {t('global.NoDataYet')}
          </Typography>
        </Box>
      );
    }
    return (
      <Box
        style={{
          width: '50px',
          height: '10px',
          backgroundColor: '#D2D3D7',
          borderRadius: '8px',
          marginTop: '5px',
        }}
      />
    );
  };
  const currencyBox = () => {
    if (autoConvertSwitchValue) {
      const hasAutoConvert = currencyList.some((item) => item.auto_convert);

      if (hasAutoConvert) {
        return (
          <>
            {currencyList.map((item) =>
              item.auto_convert ? (
                <CurrencyItemBox key={item.name} currencyTitle={item.name} currencyLabel={getFormattedCurrencyLabel(item)} />
              ) : null
            )}
          </>
        );
      } else {
        return (
          <Typography
            variant="xMedium"
            color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['100']}
          >
            {t('global.NoDataYet')}
          </Typography>
        );
      }
    }
    return (
      <Box
        style={{
          width: '50px',
          height: '10px',
          backgroundColor: '#D2D3D7',
          borderRadius: '8px',
          marginTop: '5px',
        }}
      />
    );
  };

  return (
    <Box mb="40px">
      <MainContainer>
        <Box padding={2} display="flex" flexDirection="column">
          <Box>
            <Typography variant="xLarge">
              {t('settings.autoConvert.title')}
            </Typography>
            <br />
            <Typography
              variant="smallMedium"
              color={(theme) =>
                (theme.palette.primary as ArzSepaarColor)['contrastText']
              }
            >
              {t('settings.autoConvert.description')}
              <Typography
                variant="smallSemiBold"
                color={(theme) => (theme.palette.success as ArzSepaarColor)['400']}
              >
                &nbsp;{t('settings.autoConvert.moreDescribe')}
              </Typography>
            </Typography>
          </Box>
          <Box display="flex" justifyContent="flex-start" mt={2}>
            <ArzSepaarSwitch
              label={autoConvertSwitchValue ? 'On' : 'Off'}
              callback={(event) => setAutoConvertSwitchValue(event)}
              isChecked={autoConvertSwitchValue}
              value={autoConvertSwitchValue}
              isDisabled={false}
            />
          </Box>
          <Box display="flex" flexDirection="column" mt={2}>
            <Typography variant="largeBold">
              {t('settings.autoConvert.autoConvertCurrency')}
            </Typography>
            <Typography variant="smallMedium" sx={{ opacity: '0.6' }}>
              {t('settings.autoConvert.autoConvertCurrencyDescribe')}
            </Typography>
            <Box width="200px">{currencyName()}</Box>
          </Box>
          <Box display="flex" flexDirection="column" mt={4}>
            <Typography variant="largeBold">
              {t('settings.autoConvert.coinsConvert')}
            </Typography>
            <Typography variant="smallMedium" sx={{ opacity: '0.6' }}>
              {t('settings.autoConvert.coinConvertDescribe')}
            </Typography>
          </Box>
          <Box display="flex" flexWrap="wrap" gap={1} mt={2}>
            {currencyBox()}
          </Box>
          <Box mt={2}>
            {autoConvertSwitchValue && (
              <Button
                variant="text"
                disableRipple
                size="small"
                sx={{ display: 'block', textAlign: 'start' }}
                onClick={callback}
                disabled={disableChange}
              >
                {t('global.edit')}
              </Button>
            )}
          </Box>
        </Box>
      </MainContainer>
    </Box>
  );
};

export default MainPage;
