import {FC} from 'react';
import {ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import {currencyList} from '@merchant/src/app/modules/settings/pages/coins-settings/core/constant';
import WidgetCoinSetting
  from '@merchant/src/app/modules/settings/pages/coins-settings/core/components/WidgetCoinSetting';
import {useTranslation} from 'react-i18next';

const CoinsSettings:FC = ()  => {
  const { t } = useTranslation();
  return (
    <>
      <ZionBaseCard
        isLine={false}
        moreDescription={t('settings.coinSetting.moreDescribe')}
        description={t('settings.coinSetting.describe')}
      />
      <Box mt={3}>
        <WidgetCoinSetting activeCoinCategory={true} currencyList={currencyList} title={t('settings.coinSetting.popular')} activeSwitch={true} />
        <WidgetCoinSetting activeCoinCategory={false} currencyList={currencyList} title={t('settings.coinSetting.stable')} activeSwitch={false} />
        <WidgetCoinSetting activeCoinCategory={true} currencyList={currencyList} title={t('settings.coinSetting.other')} activeSwitch={true} />
      </Box>
    </>
  )
}

export default CoinsSettings;
