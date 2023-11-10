import { createContext, FC, lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Box from '@mui/material/Box';
import { WithChildren } from '../../core/models';
import { IShopInformation } from '@merchant/core/models/dto';
import { getShops } from '@merchant/core/services/shopApi';
import { useMutation } from '@tanstack/react-query';
import CurrentShopProvider from '@merchant/core/context';

export const Shop = createContext<IShopInformation | undefined>(undefined);
export const AllShops = createContext<IShopInformation[] | undefined>(
  undefined
);

function PrivateRoutes () {
  const WalletRoutes = lazy(() => import('../modules/wallet/WalletRoutes'));
  const InvoiceRoutes = lazy(() => import('../modules/invoice/InvoiceRoutes'));
  const AccountRoutes = lazy(() => import('../modules/account/AccountRoutes'));
  const TestRoutes = lazy(() => import('../modules/test/TestRoutes'));
  const AffiliateRoute = lazy(
    () => import('../modules/affiliate/AffiliateRoute')
  );
  const TransactionRoute = lazy(
    () => import('../modules/transactions/TransactionRoutes')
  );
  const SettingsRoutes = lazy(
    () => import('../modules/settings/SettingsRoutes')
  );
  const AnalyticsRoutes = lazy(
    () => import('../modules/analytics/AnalyticsRoutes')
  );
  const { mutate: getShop } = useMutation(getShops.useGetShops);
  const [shopInfo, setShopInfo] = useState<IShopInformation | undefined>(
    undefined
  );
  const [allShopsInfo, setAllShopInfo] = useState<
    IShopInformation[] | undefined
  >(undefined);
  useEffect(() => {
    getShop(undefined, {
      onSuccess: (data) => {
        setAllShopInfo(data.data.results);
        data.data.results.map((item: any) => {
          if (item.default === true) {
            setShopInfo(item);
          }
        });
      },
    });
  }, []);
  if (shopInfo === undefined) {
    return <Loading />;
  }
  return (
    <CurrentShopProvider>
      <AllShops.Provider value={allShopsInfo || undefined}>
        <Shop.Provider value={shopInfo || undefined}>
          <Routes>
            <Route>
              {/* Redirect to Dashboard after success chat/registartion */}
              {/* Pages */}
              <Route
                path="wallet/*"
                element={
                  <SuspensedView>
                    <WalletRoutes />
                  </SuspensedView>
                }
              />
              <Route
                path="invoice-tools/*"
                element={
                  <SuspensedView>
                    <InvoiceRoutes />
                  </SuspensedView>
                }
              />
              <Route
                path="analytics/*"
                element={
                  <SuspensedView>
                    <AnalyticsRoutes />
                  </SuspensedView>
                }
              />
              <Route
                path="account/*"
                element={
                  <SuspensedView>
                    <AccountRoutes />
                  </SuspensedView>
                }
              />
              <Route
                path="transactions/*"
                element={
                  <SuspensedView>
                    <TransactionRoute />
                  </SuspensedView>
                }
              />
              <Route
                path="affiliate/*"
                element={
                  <SuspensedView>
                    <AffiliateRoute />
                  </SuspensedView>
                }
              />
              <Route
                path="settings/*"
                element={
                  <SuspensedView>
                    <SettingsRoutes />
                  </SuspensedView>
                }
              />
              <Route
                path="test/*"
                element={
                  <SuspensedView>
                    <TestRoutes />
                  </SuspensedView>
                }
              />
              {/* <Route path='dashboard' element={<DashboardWrapper />} />*/}
              {/* Page Not Found */}
              <Route path="*" element={<Navigate to="/error/404" />} />
            </Route>
          </Routes>
        </Shop.Provider>
      </AllShops.Provider>
    </CurrentShopProvider>
  );
}

function Loading () {
  return <Box>loading....</Box>;
}

const SuspensedView: FC<WithChildren> = ({ children }) => (
  <Suspense fallback={<Loading />}>{children}</Suspense>
);

export { PrivateRoutes };
