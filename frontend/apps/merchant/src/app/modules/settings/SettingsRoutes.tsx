import {Navigate, Route, Routes} from 'react-router-dom';
import SettingPage from '@merchant/app/modules/settings/pages';
import General from '@merchant/app/modules/settings/pages/general';
import Payments from '@merchant/app/modules/settings/pages/payments';
import AutoConvert from '@merchant/app/modules/settings/pages/auto-convert';
import CoinsSettings from '@merchant/app/modules/settings/pages/coins-settings';


const SettingsRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to='/settings/general' />} />
      <Route>
        <Route path="/" element={<SettingPage />}>
          <Route path="general" element={<General/>} />
          <Route path="payments" element={<Payments />} />
          <Route path="auto-convert" element={<AutoConvert />} />
          <Route path="coin-settings" element={<CoinsSettings />} />
          <Route />
        </Route>
      </Route>
      <Route path='*' element={<Navigate to={'/error/404'} />} />
    </Routes>

  )
}

export default SettingsRoutes;
