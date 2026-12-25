import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import './styles/App.css';
import { CategoryProvider } from './contexts/CategoryContext';
import { ProductProvider } from './contexts/ProductContext';
import { AdminAuthProvider } from './contexts/AdminAuthContext';
import { CartProvider } from './hooks/useCart';
import { syncUnsyncedLocalOrders } from './api/orderService';
import ErrorBoundary from './components/common/ErrorBoundary';
import WhatsAppButton from './components/common/WhatsAppButton';
import HomePage from './pages/HomePage';

const ShopPage = lazy(() => import('./pages/ShopPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const CustomCakePage = lazy(() => import('./pages/CustomCakePage'));
const ProductDetailsPage = lazy(() => import('./pages/ProductDetailsPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const SuccessPage = lazy(() => import('./pages/SuccessPage'));
const ProtectedRoute = lazy(() => import('./components/admin/ProtectedRoute'));
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminProductsListPage = lazy(() => import('./pages/admin/AdminProductsListPage'));
const AdminProductFormPage = lazy(() => import('./pages/admin/AdminProductFormPage'));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage'));
const AdminOrdersListPage = lazy(() => import('./pages/admin/AdminOrdersListPage'));
const AdminCreateOrderPage = lazy(() => import('./pages/admin/AdminCreateOrderPage'));
const AdminOrderReviewPage = lazy(() => import('./pages/admin/AdminOrderReviewPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { immediate: true });
    }
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PageFallback() {
  return (
    <div className="cod-page">
      <div className="cod-container" style={{ maxWidth: 460 }}>
        <div className="cod-card" style={{ textAlign: 'center' }}>
          Loading…
        </div>
      </div>
    </div>
  );
}

export default function App() {
  useEffect(() => {
    syncUnsyncedLocalOrders().catch(() => {});
  }, []);

  return (
    <ErrorBoundary>
      <CategoryProvider>
        <ProductProvider>
          <AdminAuthProvider>
            <CartProvider>
              <BrowserRouter basename={import.meta.env.BASE_URL}>
                <ScrollToTop />
                <Suspense fallback={<PageFallback />}>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/shop" element={<ShopPage />} />
                    <Route path="/gallery" element={<GalleryPage />} />
                    <Route path="/custom-cakes" element={<CustomCakePage />} />
                    <Route path="/product/:id" element={<ProductDetailsPage />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/success" element={<SuccessPage />} />

                    <Route path="/admin/login" element={<AdminLoginPage />} />
                    <Route
                      path="/admin"
                      element={
                        <ProtectedRoute>
                          <AdminLayout />
                        </ProtectedRoute>
                      }
                    >
                      <Route index element={<AdminDashboardPage />} />
                      <Route path="products" element={<AdminProductsListPage />} />
                      <Route path="products/new" element={<AdminProductFormPage />} />
                      <Route path="products/:id/edit" element={<AdminProductFormPage />} />
                      <Route path="categories" element={<AdminCategoriesPage />} />
                      <Route path="orders" element={<AdminOrdersListPage />} />
                      <Route path="orders/new" element={<AdminCreateOrderPage />} />
                      <Route path="orders/:id" element={<AdminOrderReviewPage />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Suspense>
                <WhatsAppButton />
              </BrowserRouter>
            </CartProvider>
          </AdminAuthProvider>
        </ProductProvider>
      </CategoryProvider>
    </ErrorBoundary>
  );
}
