import * as ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppRoutes } from './app/routing/AppRoutes';
import { Provider } from 'react-redux';
import { store } from './core/store';
import './i18n/Config';
import { MuiTheme } from '@new-zion/theme-ui';
import '@new-zion/assets/font';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const queryClient = new QueryClient();
const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <QueryClientProvider client={queryClient}>
    <MuiTheme>
      <ToastContainer hideProgressBar closeButton={false} />
      <Provider store={store}>
        <AppRoutes />
      </Provider>
    </MuiTheme>
  </QueryClientProvider>
);
