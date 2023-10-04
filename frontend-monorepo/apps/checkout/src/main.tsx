import * as ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppRoutes } from './app/routing/AppRoutes';
import { Provider } from 'react-redux';
import { store } from './core/store';
import { MuiTheme } from '@new-zion/theme-ui';
import { FontFamily } from '@new-zion/font-family';

const queryClient = new QueryClient();
const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <QueryClientProvider client={queryClient}>
    <FontFamily>
     <MuiTheme>
        <Provider store={store}>
          <AppRoutes />
        </Provider>
     </MuiTheme>
    </FontFamily>
  </QueryClientProvider>
);
