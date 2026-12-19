import { useState } from 'react'
import { ArrowRight, Menu, ShoppingBag, Sparkles, X } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import { useShopStore } from '../store/useShopStore.js'

const navigation = [
  { to: '/robots', label: '로봇 스토어' },
  { to: '/skills', label: '스킬 스토어' },
  { to: '/compare', label: '모델 비교' },
  { to: '/my-robots', label: 'MY ROBOTS' },
]

export default function SiteLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const cartCount = useShopStore((state) =>
    state.cart.reduce((count, item) => count + item.quantity, 0),
  )
  const notice = useShopStore((state) => state.notice)
  const { user, logout } = useAuth()
  const [authNotice, setAuthNotice] = useState('')

  const closeMenu = () => setMenuOpen(false)
  const handleLogout = async () => {
    try {
      await logout()
      setAuthNotice('')
      closeMenu()
    } catch (error) {
      setAuthNotice(error.message)
    }
  }

  return (
    <div className="app-shell">
      <div className="announcement">
        <span><Sparkles size={13} /> THE FUTURE HAS FOUR PAWS</span>
        <span className="announcement__divider" />
        <span>가상의 로봇 콘셉트 스토어 · DEMO EXPERIENCE</span>
        <Link to="/robots">컬렉션 보기 <ArrowRight size={13} /></Link>
      </div>
      <header className="site-header">
        <div className="site-header__inner">
          <Link className="brand" to="/" onClick={closeMenu} aria-label="ROBO ROOM 홈">
            <span className="brand__mark"><span /><span /><span /><span /></span>
            <span>ROBO<span className="brand__slash">/</span>ROOM</span>
          </Link>
          <nav className={`main-nav${menuOpen ? ' main-nav--open' : ''}`} aria-label="주요 메뉴">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={closeMenu}
                className={({ isActive }) => `main-nav__link${isActive ? ' is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
            <div className="main-nav__mobile-account">
              {user ? (
                <>
                  <Link to="/account" onClick={closeMenu}>{user.displayName} 계정</Link>
                  <button type="button" onClick={handleLogout}>로그아웃</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={closeMenu}>로그인</Link>
                  <Link to="/signup" onClick={closeMenu}>회원가입</Link>
                </>
              )}
            </div>
          </nav>
          <div className="header-actions">
            {user ? (
              <>
                <Link className="header-account" to="/account">{user.displayName}</Link>
                <button className="header-account" type="button" onClick={handleLogout}>로그아웃</button>
              </>
            ) : <Link className="header-account" to="/login">로그인</Link>}
            <Link className="cart-button" to="/cart" aria-label={`장바구니, ${cartCount}개`}>
              <ShoppingBag size={18} />
              <span>장바구니</span>
              <b>{cartCount}</b>
            </Link>
            <button
              className="menu-toggle"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? '메뉴 닫기' : '메뉴 열기'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="site-footer__main">
          <div>
            <Link className="brand brand--footer" to="/">
              <span className="brand__mark"><span /><span /><span /><span /></span>
              <span>ROBO<span className="brand__slash">/</span>ROOM</span>
            </Link>
            <p>작은 호기심이 새로운 친구가 되는 곳.<br />Meet your new kind of companion.</p>
          </div>
          <div className="site-footer__links">
            <div><strong>EXPLORE</strong><Link to="/robots">로봇 둘러보기</Link><Link to="/skills">스킬 스토어</Link><Link to="/compare">모델 비교</Link></div>
            <div><strong>YOUR SPACE</strong><Link to="/my-robots">내 로봇</Link><Link to="/orders">주문 내역</Link><Link to="/account">계정 설정</Link></div>
            <div><strong>DEMO</strong><Link to="/admin">관리자 미리보기</Link><Link to="/login">로그인</Link><Link to="/signup">회원가입</Link></div>
          </div>
        </div>
        <div className="site-footer__bottom">
          <span>© 2026 ROBO/ROOM. A concept store for curious humans.</span>
          <span>MOCK COMMERCE · 실제 결제 및 물리 로봇 연결 없음.</span>
        </div>
      </footer>
      {notice && <div className="toast" role="status">{notice}</div>}
      {authNotice && <div className="toast" role="alert">{authNotice}</div>}
    </div>
  )
}
