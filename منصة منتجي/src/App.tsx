import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AuthDialog } from './components/AuthDialog';
import { AwniChat } from './components/AwniChat';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Spinner } from './components/ui';
import { AuthProvider, useAuth } from './lib/auth';
import { CartProvider } from './lib/cart';
import { LangProvider } from './lib/i18n';
import Home from './pages/Home';
import Market from './pages/Market';
import ProductPage from './pages/ProductPage';

const StorePage = lazy(() => import('./pages/StorePage'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const CheckoutResult = lazy(() => import('./pages/CheckoutResult'));
const Orders = lazy(() => import('./pages/Orders'));
const Saved = lazy(() => import('./pages/Saved'));
const Sell = lazy(() => import('./pages/Sell'));
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const Admin = lazy(() => import('./pages/Admin'));
const Legal = lazy(() => import('./pages/Legal'));
const NotFound = lazy(() => import('./pages/NotFound'));

function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:rounded-lg focus:bg-paper focus:p-3">
        تخطَّ إلى المحتوى
      </a>
      <Header />
      <main id="main" className="min-h-[70vh]">
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<Spinner />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <AuthDialog />
      <AwniChat />
    </>
  );
}

/** Waits for auth, then asks to sign in instead of showing a page the rules would refuse anyway. */
function Private({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { ready, user, isAdmin, openAuth } = useAuth();
  if (!ready) return <Spinner />;
  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <p className="mb-4 text-lg">سجّل دخولك للمتابعة. / Sign in to continue.</p>
        <button className="btn btn-primary" onClick={openAuth}>دخول / Sign in</button>
      </div>
    );
  }
  if (admin && !isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <LangProvider>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="market" element={<Market />} />
                <Route path="p/:id" element={<ProductPage />} />
                <Route path="s/:id" element={<StorePage />} />
                <Route path="cart" element={<Cart />} />
                <Route path="checkout" element={<Private><Checkout /></Private>} />
                <Route path="checkout/result" element={<Private><CheckoutResult /></Private>} />
                <Route path="orders" element={<Private><Orders /></Private>} />
                <Route path="saved" element={<Private><Saved /></Private>} />
                <Route path="sell" element={<Sell />} />
                <Route path="dashboard/*" element={<Private><Dashboard /></Private>} />
                <Route path="admin" element={<Private admin><Admin /></Private>} />
                <Route path="legal" element={<Legal />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </LangProvider>
  );
}
