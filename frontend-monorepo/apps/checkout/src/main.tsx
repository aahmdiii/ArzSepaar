import * as ReactDOM from 'react-dom/client';
import AppRoutes from './app/routing/AppRoutes';
import { Provider } from 'react-redux';
import { store } from './core/store';
import './i18n/Config';
import { ReactQuery } from '@new-zion/react-query';
import { MuiTheme } from '@new-zion/theme-ui';
import '@new-zion/assets/font';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { LoadingProvider } from '@checkout/core/context/Loading';
import { PaymentProvider } from '@checkout/core/context/Payment';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <ReactQuery>
    <MuiTheme>
      <ToastContainer hideProgressBar closeButton={false} />
      <Provider store={store}>
        <LoadingProvider>
          <PaymentProvider>
            <AppRoutes />
          </PaymentProvider>
        </LoadingProvider>
      </Provider>
    </MuiTheme>
  </ReactQuery>
);
