import React from 'react';
import ReactDOM from 'react-dom/client';
import { ThemeProvider } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from 'react-query';
import './index.css';
import './styles/app.scss';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import Router from './routes';
import store from './redux/store';
import customTheme from './helpers/theme';
import './i18n/config';

const queryClient = new QueryClient();
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <QueryClientProvider client={queryClient}>
    <ThemeProvider theme={customTheme}>
      <Provider store={store}>
        <ToastContainer closeButton={false} style={{ width: 'auto' }} />
        <BrowserRouter>
          <Router />
        </BrowserRouter>
      </Provider>
    </ThemeProvider>
  </QueryClientProvider>,
);
