import * as ReactDOM from 'react-dom/client';
import AppRoutes from './app/routing/AppRoutes';
import {MuiTheme} from '@new-zion/theme-ui';
import '@new-zion/assets/font';
import './i18n/Config';
import {ReactQuery} from '@new-zion/react-query';
import {ToastContainer} from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <ReactQuery>
    <MuiTheme>
      <ToastContainer hideProgressBar closeButton={false} />
      <AppRoutes />
    </MuiTheme>
  </ReactQuery>
);
