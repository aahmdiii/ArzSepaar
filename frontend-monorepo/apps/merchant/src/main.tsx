import * as ReactDOM from 'react-dom/client';
import AppRoutes from './app/routing/AppRoutes';
import { Provider } from 'react-redux';
import { store } from './core/store';
import { MuiTheme } from '@new-zion/theme-ui';
import '@new-zion/assets/font';
import './i18n/Config';
import { ReactQuery } from '@new-zion/react-query';
import {ToastContainer} from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {ShopProvider} from '@merchant/core/context/ShopProvider';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <ReactQuery>
    <ShopProvider>
      <MuiTheme>
        <ToastContainer hideProgressBar closeButton={false} />
        <Provider store={store}>
          <AppRoutes />
        </Provider>
      </MuiTheme>
    </ShopProvider>
  </ReactQuery>
);
