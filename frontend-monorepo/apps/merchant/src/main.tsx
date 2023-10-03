import * as ReactDOM from 'react-dom/client';
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import CssBaseline from '@mui/material/CssBaseline';
import {AppRoutes} from "./app/routing/AppRoutes";
import {Provider} from "react-redux";
import {store} from "./core/store";
// eslint-disable-next-line @nx/enforce-module-boundaries
import MuiTheme from "../../../libs/mui-theme/src/lib/mui-theme";
// eslint-disable-next-line @nx/enforce-module-boundaries
import FontFamily from "../../../libs/font-family/src/lib/font-family";
import './i18n/config'

const queryClient = new QueryClient();
const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <QueryClientProvider client={queryClient}>
    <FontFamily>
      <MuiTheme>
        <CssBaseline/>
        <Provider store={store}>
          <AppRoutes/>
        </Provider>
      </MuiTheme>
    </FontFamily>
  </QueryClientProvider>
);
