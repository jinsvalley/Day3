import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext.jsx'
import { useAuth } from './auth/useAuth.js'
import SiteLayout from './components/SiteLayout.jsx'
import {
  Admin,
  Auth,
  Cart,
  Checkout,
  MyRobots,
  NotFound,
  Orders,
  RobotDetail,
  Settings,
} from './pages/AccountPages.jsx'
import HomePage from './pages/HomePage.jsx'
import {
  Compare,
  ProductDetail,
  SkillDetail,
  SkillStore,
  Store,
} from './pages/StorePages.jsx'

function RequireUser() {
  const { user } = useAuth()
  const location = useLocation()
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />
}

function AppRoutes() {
  const { loading, error, refreshUser } = useAuth()

  if (loading) return <div className="empty-state"><p>계정 정보를 확인하고 있어요…</p></div>
  if (error) {
    return (
      <div className="empty-state">
        <h1>서버에 연결할 수 없습니다.</h1>
        <p>{error}</p>
        <button className="button button--dark" onClick={refreshUser}>다시 시도</button>
      </div>
    )
  }

  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="robots" element={<Store />} />
        <Route path="robots/:slug" element={<ProductDetail />} />
        <Route path="compare" element={<Compare />} />
        <Route path="skills" element={<SkillStore />} />
        <Route path="skills/:slug" element={<SkillDetail />} />
        <Route path="cart" element={<Cart />} />
        <Route path="login" element={<Auth mode="login" />} />
        <Route path="signup" element={<Auth mode="signup" />} />
        <Route element={<RequireUser />}>
          <Route path="checkout" element={<Checkout />} />
          <Route path="my-robots" element={<MyRobots />} />
          <Route path="my-robots/:id" element={<RobotDetail />} />
          <Route path="orders" element={<Orders />} />
          <Route path="account" element={<Settings />} />
        </Route>
        <Route path="admin" element={<Admin />} />
        <Route path="404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
