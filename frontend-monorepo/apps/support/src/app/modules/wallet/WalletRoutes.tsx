import {Route, Routes} from 'react-router-dom'
import Wallet from "@merchant/src/app/modules/wallet/pages";

const WalletRoutes = () => {
    return (
        <Routes>
            <Route>
                <Route path='/' element={
                    <Wallet/>
                }>
                </Route>
            </Route>
        </Routes>
    )
}
export default WalletRoutes
