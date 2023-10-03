import {FC, lazy, Suspense} from 'react'
import {Route, Routes, Navigate} from 'react-router-dom'
import {WithChildren} from "@merchant/src/core/models";
import {Box} from "@mui/material";

const PrivateRoutes = () => {
    const WalletRoutes = lazy(() => import("../modules/wallet/WalletRoutes"))

    return (
        <Routes>
            <Route>
                {/* Redirect to Dashboard after success chat/registartion */}
                {/* Pages */}
                <Route path='wallet/*' element={
                    <SuspensedView>
                        <WalletRoutes/>
                    </SuspensedView>
                }/>
                {/*<Route path='dashboard' element={<DashboardWrapper />} />*/}
                {/* Page Not Found */}
                <Route path='*' element={<Navigate to='/error/404'/>}/>
            </Route>
        </Routes>
    )
}

const Loading = () => {
    return (
        <Box>loading....</Box>
    )
}

const SuspensedView: FC<WithChildren> = ({children}) => {
    return <Suspense fallback={<Loading/>}>{children}</Suspense>
}

export {PrivateRoutes}
