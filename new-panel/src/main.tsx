import ReactDOM from 'react-dom/client'
import './core/assets/css/index.css'
import {AppRoutes} from "@/app/routing/AppRoutes";
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import theme from "@/core/theme";
import CssBaseline from "@mui/material/CssBaseline";
import ThemeProvider from '@mui/material/styles/ThemeProvider';
import {store} from "@/core/store";
import {Provider} from 'react-redux'

const queryClient = new QueryClient()
ReactDOM.createRoot(document.getElementById('root')!).render(
    <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
            <CssBaseline/>
            <Provider store={store}>
                <AppRoutes/>
            </Provider>
        </ThemeProvider>
    </QueryClientProvider>
)
