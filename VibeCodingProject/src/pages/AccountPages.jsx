import { useState } from 'react'
import { ArrowLeft, ArrowRight, Bell, Check, ChevronDown, CircleHelp, Cpu, CreditCard, ExternalLink, LockKeyhole, Minus, PackageCheck, Play, Plus, Radio, Settings2, ShieldCheck, ShoppingBag, SlidersHorizontal, Sparkles, Trash2, UserRound, Wifi, WifiOff } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { apiRequest } from '../api/client.js'
import { useAuth } from '../auth/useAuth.js'
import RobotArtwork from '../components/RobotArtwork.jsx'
import { formatPrice, products, skills } from '../data/catalog.js'
import { useApiData } from '../hooks/useApiData.js'
import { useShopStore } from '../store/useShopStore.js'

function PageIntro({ eyebrow, title, description }) {
  return <div className="page-intro"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div></div>
}

export function Cart() {
  const cart = useShopStore((state) => state.cart)
  const setQuantity = useShopStore((state) => state.setQuantity)
  const removeFromCart = useShopStore((state) => state.removeFromCart)
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0)

  return (
    <div className="page-wrap">
      <PageIntro eyebrow="YOUR BAG / 04" title={<>좋은 선택은<br /><em>천천히 담아도 돼요.</em></>} description="장바구니는 이 브라우저에 저장됩니다. 주문은 계정과 SQLite에 기록되며 실제 결제는 없습니다." />
      {cart.length ? (
        <div className="cart-layout">
          <div className="cart-list">
            {cart.map((item) => {
              const product = products.find((entry) => entry.id === item.id)
              return (
                <article className="cart-item" key={item.id}>
                  <Link className="cart-item__art" to={`/robots/${product?.slug ?? ''}`}><RobotArtwork category={item.category} color={item.color} compact /></Link>
                  <div className="cart-item__info">
                    <span className="eyebrow">{item.categoryLabel} · {item.tier}</span>
                    <h2>{item.name}</h2><p>{item.model} / {item.tier} Edition</p>
                    <div className="quantity-control">
                      <button onClick={() => setQuantity(item.id, item.quantity - 1)} aria-label={`${item.name} 수량 줄이기`}><Minus size={13} /></button>
                      <span>{item.quantity}</span>
                      <button onClick={() => setQuantity(item.id, item.quantity + 1)} aria-label={`${item.name} 수량 늘리기`}><Plus size={13} /></button>
                    </div>
                  </div>
                  <div className="cart-item__price"><strong>{formatPrice(item.price * item.quantity)}</strong><button className="remove-button" onClick={() => removeFromCart(item.id)}><Trash2 size={15} /> 삭제</button></div>
                </article>
              )
            })}
            <Link className="back-link cart-back" to="/robots"><ArrowLeft size={15} /> 로봇 더 둘러보기</Link>
          </div>
          <aside className="order-summary">
            <div className="eyebrow">ORDER SUMMARY</div><h2>주문 요약</h2>
            <div className="order-summary__line"><span>상품 금액</span><strong>{formatPrice(subtotal)}</strong></div>
            <div className="order-summary__line"><span>배송비</span><strong>무료</strong></div>
            <div className="order-summary__total"><span>합계</span><strong>{formatPrice(subtotal)}</strong></div>
            <Link className="button button--dark button--wide" to="/checkout">모의 주문하기 <ArrowRight size={16} /></Link>
            <p className="order-summary__note"><ShieldCheck size={14} /> 모의 주문이며 실제 결제되지 않습니다.</p>
            <div className="order-summary__safe"><LockKeyhole size={15} /><span>실제 결제 정보는 입력하지 마세요.</span></div>
          </aside>
        </div>
      ) : (
        <div className="empty-state empty-state--cart"><span className="empty-state__icon"><ShoppingBag size={25} /></span><h2>아직 장바구니가 비어 있어요.</h2><p>마음에 드는 친구를 골라 담아보세요.</p><Link className="button button--dark" to="/robots">로봇 보러 가기 <ArrowRight size={16} /></Link></div>
      )}
    </div>
  )
}

export function Checkout() {
  const cart = useShopStore((state) => state.cart)
  const clearCart = useShopStore((state) => state.clearCart)
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [idempotencyKey] = useState(() => window.crypto.randomUUID())
  const [completed, setCompleted] = useState(false)
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0)

  if (!cart.length && !completed) return <Navigate to="/cart" replace />

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const { order } = await apiRequest('/api/orders/mock-checkout', {
        method: 'POST',
        body: {
          idempotencyKey,
          items: cart.map((item) => ({ modelId: item.id, quantity: item.quantity })),
        },
      })
      setCompleted(true)
      clearCart()
      navigate('/orders', { state: { newOrderId: order.id } })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page-wrap">
      <Link className="back-link" to="/cart"><ArrowLeft size={15} /> 장바구니</Link>
      <div className="page-intro page-intro--small"><div><div className="eyebrow">DEMO CHECKOUT / 05</div><h1>마지막으로 <em>확인해요.</em></h1><p>주문 및 보유 로봇은 계정과 SQLite 데이터베이스에 저장됩니다. 실제 결제나 배송은 없습니다.</p></div></div>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <div className="checkout-notice"><CircleHelp size={17} /><span><strong>모의 결제 안내</strong> 주문만 기록되며 실제 결제·배송은 없습니다. 카드나 주소를 입력하지 마세요.</span></div>
          <section className="form-section"><div className="form-section__title"><span>01</span><div><h2>주문 계정</h2><p>구매 내역과 로봇은 현재 로그인한 계정에 저장됩니다.</p></div></div><div className="mock-payment"><UserRound size={19} /><div><strong>계정 기반 소유권</strong><span>로그인한 사용자만 이 주문과 로봇을 조회할 수 있습니다.</span></div><Check size={17} /></div></section>
          <section className="form-section"><div className="form-section__title"><span>02</span><div><h2>결제 방식</h2><p>테스트용 모의 결제입니다.</p></div></div><div className="mock-payment"><CreditCard size={19} /><div><strong>모의 결제</strong><span>실제 결제 수단이나 금액 청구는 없습니다.</span></div><Check size={17} /></div></section>
          {error && <div className="saved-inline" role="alert">{error}</div>}
          <button className="button button--dark button--wide" type="submit" disabled={submitting}>{submitting ? '주문 저장 중…' : '모의 주문 완료'} <ArrowRight size={16} /></button>
        </form>
        <aside className="order-summary"><div className="eyebrow">YOUR ORDER</div><h2>주문 상품</h2>{cart.map((item) => <div className="checkout-line" key={item.id}><span>{item.name} · {item.tier} × {item.quantity}</span><strong>{formatPrice(item.price * item.quantity)}</strong></div>)}<div className="order-summary__total"><span>합계</span><strong>{formatPrice(subtotal)}</strong></div><p className="order-summary__note"><ShieldCheck size={14} /> 실제 결제 및 배송 없음</p></aside>
      </div>
    </div>
  )
}

export function Auth({ mode = 'login' }) {
  const isSignup = mode === 'signup'
  const { user, login, signup } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const destination = location.state?.from?.pathname ?? '/my-robots'

  if (user) return <Navigate to={destination} replace />

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    const formData = new FormData(event.currentTarget)
    const details = {
      email: formData.get('email'),
      password: formData.get('password'),
    }

    try {
      if (isSignup) {
        await signup({
          ...details,
          displayName: formData.get('displayName'),
        })
      } else {
        await login(details)
      }
      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-visual"><div className="auth-visual__noise" /><RobotArtwork category="companion-dog" color="mint" compact /><span>GOOD THINGS<br />COME IN ROBOTS.</span><small>ROBO / ROOM · CONCEPT EXPERIENCE</small></div>
      <div className="auth-panel">
        <Link className="back-link" to="/"><ArrowLeft size={15} /> 홈으로</Link>
        <div className="eyebrow">{isSignup ? 'YOUR NEW ADVENTURE STARTS HERE' : 'WELCOME BACK, HUMAN'}</div>
        <h1>{isSignup ? <>새로운 메이트가<br /><em>기다리고 있어요.</em></> : <>다시 만나서<br /><em>반가워요.</em></>}</h1>
        <p>{isSignup ? '계정을 만들고 나만의 로봇 경험을 시작해보세요.' : '계정에 로그인해 나의 로봇을 확인하세요.'}</p>
        <form className="auth-form" onSubmit={handleSubmit}>
            {isSignup && <label>이름<input name="displayName" required autoComplete="name" maxLength={50} placeholder="어떻게 불러드릴까요?" /></label>}
            <label>이메일<input name="email" required type="email" autoComplete="email" placeholder="hello@example.com" /></label>
            <label>비밀번호<input name="password" required type="password" autoComplete={isSignup ? 'new-password' : 'current-password'} minLength={isSignup ? 12 : 1} maxLength={128} placeholder={isSignup ? '12자 이상 입력하세요' : '비밀번호를 입력하세요'} /></label>
            {!isSignup && <div className="auth-form__options"><span className="field-note">비밀번호는 서버에서 Argon2id로 해시해 저장합니다.</span><button type="button" className="text-button" onClick={() => setError('비밀번호 재설정 이메일 기능은 아직 제공되지 않습니다.')}>비밀번호를 잊으셨나요?</button></div>}
            {error && <div className="saved-inline" role="alert">{error}</div>}
            <button className="button button--dark button--wide" type="submit" disabled={submitting}>{submitting ? '처리 중…' : isSignup ? '계정 만들기' : '로그인'} <ArrowRight size={16} /></button>
        </form>
        <div className="auth-switch">{isSignup ? '이미 계정이 있으신가요?' : '처음 오셨나요?'} <Link to={isSignup ? '/login' : '/signup'}>{isSignup ? '로그인' : '회원가입'}</Link></div>
        <div className="auth-legal"><LockKeyhole size={13} /> 계정 정보는 로컬 SQLite 데이터베이스에 저장됩니다.</div>
      </div>
    </div>
  )
}

export function MyRobots() {
  const { user } = useAuth()
  const { data, loading, error, refresh } = useApiData('/api/me/robots')
  const robots = data?.robots ?? []

  return (
    <div className="page-wrap">
      <PageIntro eyebrow="YOUR ROBOT ROOM / 06" title={<>내 친구들,<br /><em>잘 지내고 있어요.</em></>} description="로봇별 상태와 설치된 기능을 한곳에서 확인하세요." />
      <div className="dashboard-welcome"><div className="dashboard-welcome__avatar">{user?.displayName?.slice(0, 1) ?? 'R'}</div><div><span className="eyebrow">YOUR ACCOUNT</span><strong>안녕하세요, {user?.displayName}님 <span>✦</span></strong><p>오늘도 로봇 친구들과 좋은 하루 보내세요.</p></div><Link className="text-link" to="/account">프로필 설정 <ArrowRight size={15} /></Link></div>
      {loading && <div className="empty-state"><p>보유 로봇을 불러오는 중…</p></div>}
      {error && <div className="saved-inline" role="alert">{error} <button className="text-button" onClick={refresh}>다시 시도</button></div>}
      {!loading && !error && robots.length === 0 && <div className="empty-state"><h2>아직 등록된 로봇이 없어요.</h2><p>스토어에서 로봇을 주문하면 이곳에서 관리할 수 있습니다.</p><Link className="button button--dark" to="/robots">로봇 스토어 둘러보기 <ArrowRight size={16} /></Link></div>}
      {!loading && !error && robots.length > 0 && (
        <div className="robot-dashboard-grid">
          {robots.map((robot) => {
            const visual = products.find((product) => product.id === robot.modelId)
            return (
              <article className="my-robot-card" key={robot.id}>
                <Link className="my-robot-card__image" to={`/my-robots/${robot.id}`}><RobotArtwork category={robot.category} color={visual?.color ?? 'mint'} compact /><span className={`connection-pill connection-pill--${robot.status}`}>{robot.status === 'online' ? <Wifi size={13} /> : <WifiOff size={13} />}{robot.status.toUpperCase()}</span></Link>
                <div className="my-robot-card__body"><div className="my-robot-card__title"><div><span className="eyebrow">{robot.tier.toUpperCase()} MODEL</span><h2>{robot.name}</h2><p>{robot.model}</p></div><Link className="icon-button" to={`/my-robots/${robot.id}`} aria-label={`${robot.name} 상세 설정`}><ArrowRight size={17} /></Link></div>
                  <div className="my-robot-card__meta"><span><Cpu size={13} /> FW {robot.firmware}</span><span><Radio size={13} /> {robot.serial}</span></div>
                  <div className="my-robot-card__skills"><span>INSTALLED SKILLS</span><strong>{robot.installed.length.toString().padStart(2, '0')}</strong></div>
                  <div className="my-robot-card__skill-tags">{robot.installed.map((id) => <span key={id}>{skills.find((skill) => skill.id === id)?.name ?? id}</span>)}</div>
                  <Link className="button button--outline button--wide" to={`/my-robots/${robot.id}`}>로봇 관리하기 <ArrowRight size={15} /></Link>
                </div>
              </article>
            )
          })}
          <Link className="add-robot-card" to="/robots"><span className="add-robot-card__plus"><Plus size={21} /></span><strong>새로운 친구를<br />만나보세요.</strong><span>로봇 스토어 둘러보기 <ArrowRight size={14} /></span></Link>
        </div>
      )}
      <div className="demo-notice"><CircleHelp size={17} /><span>연결 상태와 펌웨어는 시뮬레이터용 데이터이며 실제 로봇과 연결되지 않습니다.</span></div>
    </div>
  )
}

export function RobotDetail() {
  const { id } = useParams()
  const { data: robotData, loading: robotLoading, error: robotError, refresh: refreshRobot } = useApiData(`/api/me/robots/${id}`)
  const { data: skillsData, loading: skillsLoading, error: skillsError, refresh: refreshSkills } = useApiData(`/api/me/robots/${id}/skills`)
  const robot = robotData?.robot
  const robotColor = products.find((product) => product.id === robot?.modelId)?.color ?? 'mint'
  const robotSkills = skillsData?.skills ?? []
  const [nicknameEdit, setNicknameEdit] = useState(null)
  const [greetingEdit, setGreetingEdit] = useState(null)
  const [message, setMessage] = useState('')
  const [skillRunMessage, setSkillRunMessage] = useState('')
  const [busyAction, setBusyAction] = useState('')
  const helloSkill = robotSkills.find((skill) => skill.id === 'hello-styles' && skill.installationStatus === 'installed')
  const nickname = nicknameEdit?.robotId === id ? nicknameEdit.value : robot?.name ?? ''
  const greeting = greetingEdit?.robotId === id
    ? greetingEdit.value
    : helloSkill?.settings.greeting ?? '안녕, 오늘도 반가워!'

  const refreshRobotData = () => {
    refreshRobot()
    refreshSkills()
  }

  const saveNickname = async () => {
    setBusyAction('nickname')
    setMessage('')
    try {
      await apiRequest(`/api/me/robots/${id}`, {
        method: 'PATCH',
        body: { nickname },
      })
      setMessage('로봇 이름을 저장했습니다.')
      refreshRobot()
    } catch (requestError) {
      setMessage(requestError.message)
    } finally {
      setBusyAction('')
    }
  }

  const saveGreeting = async (event) => {
    event.preventDefault()
    setBusyAction('settings')
    setMessage('')
    try {
      await apiRequest(`/api/me/robots/${id}/skills/hello-styles/settings`, {
        method: 'PUT',
        body: { greeting },
      })
      setMessage('맞춤 인사말을 저장했습니다.')
      refreshSkills()
    } catch (requestError) {
      setMessage(requestError.message)
    } finally {
      setBusyAction('')
    }
  }

  const handleSkillAction = async (skill) => {
    setBusyAction(skill.id)
    setMessage('')
    try {
      if (skill.status === 'available') {
        await apiRequest(`/api/me/robots/${id}/skills/${skill.id}/purchase`, { method: 'POST', body: {} })
      } else if (skill.status === 'purchased' || skill.status === 'failed') {
        await apiRequest(`/api/me/robots/${id}/skills/${skill.id}/install`, { method: 'POST', body: {} })
      } else if (skill.status === 'active' || skill.status === 'disabled') {
        await apiRequest(`/api/me/robots/${id}/skills/${skill.id}/activation`, {
          method: 'PATCH',
          body: { active: skill.status !== 'active' },
        })
      }
      refreshRobotData()
    } catch (requestError) {
      setMessage(requestError.message)
    } finally {
      setBusyAction('')
    }
  }

  const handleSkillRun = async (skill) => {
    setBusyAction(skill.id)
    setSkillRunMessage('')
    try {
      const result = await apiRequest(`/api/me/robots/${id}/skills/${skill.id}/run`, {
        method: 'POST',
        body: {},
      })
      setSkillRunMessage(result.message)
    } catch (requestError) {
      setSkillRunMessage(requestError.message)
    } finally {
      setBusyAction('')
    }
  }

  return (
    <div className="page-wrap">
      <Link className="back-link" to="/my-robots"><ArrowLeft size={15} /> 내 로봇</Link>
      {robotLoading && <div className="empty-state"><p>로봇 정보를 불러오는 중…</p></div>}
      {robotError && <div className="saved-inline" role="alert">{robotError} <button className="text-button" onClick={refreshRobot}>다시 시도</button></div>}
      {!robotLoading && !robotError && !robot && <div className="empty-state"><h2>보유 로봇을 찾을 수 없습니다.</h2><Link className="button button--dark" to="/my-robots">내 로봇으로 돌아가기</Link></div>}
      {robot && <>
      <div className="robot-manage">
        <div className="robot-manage__visual"><RobotArtwork category={robot.category} color={robotColor} /><div className={`connection-pill connection-pill--${robot.status}`}>{robot.status === 'online' ? <Wifi size={13} /> : <WifiOff size={13} />}{robot.status.toUpperCase()} · SIMULATED</div></div>
        <div className="robot-manage__content">
          <div className="eyebrow">MY ROBOT / {robot.serial}</div>
          <h1>{robot.name}<br /><em>{robot.model}</em></h1>
          <p>구매일 {new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium' }).format(new Date(robot.boughtAt))} · 펌웨어 {robot.firmware}</p>
          <div className="manage-card"><div className="manage-card__head"><UserRound size={17} /><div><strong>로봇 이름</strong><span>이 로봇에서만 표시됩니다.</span></div></div><div className="inline-edit"><input value={nickname} maxLength={24} onChange={(event) => setNicknameEdit({ robotId: id, value: event.target.value })} aria-label="로봇 이름" /><button className="button button--small button--dark" disabled={busyAction === 'nickname'} onClick={saveNickname}>저장</button></div></div>
          {helloSkill && <form className="manage-card" onSubmit={saveGreeting}><div className="manage-card__head"><Sparkles size={17} /><div><strong>맞춤 인사말</strong><span>이 로봇의 스킬 설정으로 저장됩니다.</span></div></div><div className="inline-edit"><input value={greeting} maxLength={80} onChange={(event) => setGreetingEdit({ robotId: id, value: event.target.value })} aria-label="맞춤 인사말" /><button className="button button--small button--dark" disabled={busyAction === 'settings'}>저장</button></div></form>}
          {message && <div className="saved-inline" role="status">{message}</div>}
          <div className="manage-meta"><span><Cpu size={14} /> FIRMWARE {robot.firmware}</span><span><Radio size={14} /> {robot.serial}</span></div>
        </div>
      </div>
      <div className="manage-skills">
        <div className="section-heading section-heading--compact"><div><div className="eyebrow">SKILLS ON THIS ROBOT</div><h2>기능을 골라 <em>관리해요.</em></h2></div><Link className="text-link" to="/skills">스킬 스토어 <ArrowRight size={15} /></Link></div>
        {skillsLoading && <p>호환 스킬을 확인하는 중…</p>}
        {skillsError && <div className="saved-inline" role="alert">{skillsError} <button className="text-button" onClick={refreshSkills}>다시 시도</button></div>}
        {!skillsLoading && !skillsError && <div className="manage-skill-list">{robotSkills.map((skill) => {
          const definition = skills.find((item) => item.id === skill.id)
          const installed = skill.status === 'active' || skill.status === 'disabled'
          const actionLabel = skill.status === 'available'
            ? skill.priceKrw === 0 ? '무료 추가' : `모의 구매 · ${formatPrice(skill.priceKrw)}`
            : skill.status === 'purchased' || skill.status === 'failed' ? '설치하기' : skill.status === 'pending-installation' ? '설치 중…' : ''
          const statusLabel = {
            available: 'AVAILABLE',
            unavailable: 'UNAVAILABLE',
            purchased: 'PURCHASED',
            'pending-installation': 'PENDING',
            installed: 'INSTALLED',
            active: 'ACTIVE',
            disabled: 'DISABLED',
            failed: 'FAILED',
            revoked: 'REVOKED',
          }[skill.status] ?? skill.status
          return <div className="manage-skill-row" key={skill.id}><div className={`skill-mini-icon skill-card__icon--${definition?.accent ?? 'lime'}`}><Sparkles size={17} /></div><div className="manage-skill-row__info"><strong>{skill.name}</strong><span>{skill.compatible ? `${skill.requirement} · v${skill.version}` : skill.unsupportedReason}</span></div><div className="manage-skill-row__controls"><span className={`status-pill${installed && skill.isActive ? ' status-pill--active' : ''}`}>{statusLabel}</span>{installed && <><button className={`toggle${skill.isActive ? ' toggle--on' : ''}`} role="switch" aria-checked={skill.isActive} aria-label={`${skill.name} ${skill.isActive ? '비활성화' : '활성화'}`} disabled={busyAction === skill.id} onClick={() => handleSkillAction(skill)}><span /></button><button className="manage-skill-run" disabled={!skill.isActive || busyAction === skill.id} title={skill.isActive ? '가상 로봇에서 이 기능을 실행합니다.' : '기능을 활성화한 후 실행할 수 있습니다.'} onClick={() => handleSkillRun(skill)}><Play size={12} />{busyAction === skill.id ? '실행 중…' : skill.isActive ? '실행해 보기' : '먼저 활성화'}</button></>}{!installed && skill.compatible && actionLabel && <button className="button button--small button--outline" disabled={Boolean(busyAction) || skill.status === 'pending-installation'} onClick={() => handleSkillAction(skill)}>{busyAction === skill.id ? '처리 중…' : actionLabel}</button>}{!installed && (!skill.compatible || !actionLabel) && <span className="field-note">호환되지 않음</span>}</div></div>
        })}</div>}
        {skillRunMessage && <div className="saved-inline" role="status">{skillRunMessage}</div>}
        <div className="demo-notice"><ShieldCheck size={17} /><span>구매 권한과 설치 상태는 SQLite에 저장됩니다. 설치·활성화 명령은 가상 시뮬레이터에만 기록됩니다.</span></div>
      </div>
      </>}
    </div>
  )
}

export function Orders() {
  const { data, loading, error, refresh } = useApiData('/api/orders')
  const orders = (data?.orders ?? []).map((order) => ({
    ...order,
    date: new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium' }).format(new Date(order.createdAt)),
    statusLabel: order.status === 'mock-paid' ? '모의 결제 완료' : '취소',
    itemLabel: order.items.map((item) => `${item.name}${item.model ? ` · ${item.model}` : ''} × ${item.quantity}`).join(', '),
  }))

  return (
    <div className="page-wrap">
      <PageIntro eyebrow="ORDER HISTORY / 07" title={<>함께한 순간을<br /><em>다시 살펴봐요.</em></>} description="이 계정으로 생성된 주문과 구매 로봇을 보여줍니다." />
      {loading && <div className="empty-state"><p>주문 내역을 불러오는 중…</p></div>}
      {error && <div className="saved-inline" role="alert">{error} <button className="text-button" onClick={refresh}>다시 시도</button></div>}
      {!loading && !error && !orders.length && <div className="empty-state"><h2>아직 주문 내역이 없어요.</h2><p>첫 번째 로봇 친구를 만나보세요.</p><Link className="button button--dark" to="/robots">로봇 보러 가기 <ArrowRight size={16} /></Link></div>}
      {!loading && !error && orders.length > 0 && <>
        <div className="orders-table-wrap"><table className="orders-table"><thead><tr><th>주문 번호 / 날짜</th><th>상품</th><th>상태</th><th>금액</th><th /></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><strong>{order.id.slice(0, 8).toUpperCase()}</strong><span>{order.date}</span></td><td>{order.itemLabel}</td><td><span className="order-status"><PackageCheck size={14} />{order.statusLabel}</span></td><td><strong>{formatPrice(order.totalKrw)}</strong></td><td><Link className="table-action" to="/my-robots" aria-label={`${order.id} 구매 로봇 확인`}><ArrowRight size={15} /></Link></td></tr>)}</tbody></table></div>
        <div className="orders-mobile-list">{orders.map((order) => <article key={order.id}><div><strong>{order.id.slice(0, 8).toUpperCase()}</strong><span>{order.date}</span></div><p>{order.itemLabel}</p><div className="orders-mobile-list__bottom"><span className="order-status"><PackageCheck size={14} />{order.statusLabel}</span><strong>{formatPrice(order.totalKrw)}</strong></div></article>)}</div>
      </>}
      <div className="demo-notice"><CircleHelp size={17} /><span>결제는 시뮬레이션이며 실제 청구되지 않습니다. 주문 정보는 SQLite에 저장됩니다.</span></div>
    </div>
  )
}

export function Settings() {
  const { user, updateProfile } = useAuth()
  const [notice, setNotice] = useState('')
  const [displayName, setDisplayName] = useState(user.displayName)
  const [saving, setSaving] = useState(false)

  const saveProfile = async (event) => {
    event.preventDefault()
    setSaving(true)
    setNotice('')
    try {
      await updateProfile(displayName)
      setNotice('프로필을 저장했습니다.')
    } catch (requestError) {
      setNotice(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-wrap">
      <PageIntro eyebrow="ACCOUNT / 08" title={<>나에게 맞게<br /><em>정리해볼까요?</em></>} description="프로필 정보를 확인하고 계정을 관리하세요." />
      <div className="settings-layout">
        <nav className="settings-nav"><a className="is-current" href="#profile"><UserRound size={16} /> 프로필</a><a href="#preferences"><SlidersHorizontal size={16} /> 기본 설정</a><a href="#notifications"><Bell size={16} /> 알림</a><a href="#security"><LockKeyhole size={16} /> 보안</a></nav>
        <div className="settings-content">
          <section id="profile" className="settings-section"><div><h2>프로필 정보</h2><p>계정에 표시될 기본 정보를 수정할 수 있습니다.</p></div><form onSubmit={saveProfile}><div className="profile-card"><div className="profile-avatar">{user.displayName.slice(0, 1)}</div><div><strong>{user.displayName}</strong><span>{user.email}</span></div></div><label>표시 이름<input value={displayName} maxLength={50} onChange={(event) => setDisplayName(event.target.value)} required /></label><label>이메일 주소<input value={user.email} type="email" readOnly /></label><button className="button button--small button--dark" disabled={saving}>{saving ? '저장 중…' : '프로필 저장'}</button></form></section>
          <section id="preferences" className="settings-section"><div><h2>기본 설정</h2><p>웹 경험의 기본값을 선택하세요.</p></div><label className="settings-select-label">기본 로봇<select defaultValue="robot-01"><option value="robot-01">Momo · Momo Pup Pro</option><option value="robot-02">Scout · Atlas Q</option></select><ChevronDown size={14} /></label><label className="settings-switch-row"><span><strong>한국어 알림</strong><small>제품 업데이트와 주문 상태를 알려드려요.</small></span><button className="toggle toggle--on" role="switch" aria-checked="true" aria-label="한국어 알림"><span /></button></label></section>
          <section id="notifications" className="settings-section"><div><h2>알림</h2><p>실제 이메일 알림은 아직 연결되지 않았습니다.</p></div><div className="setting-info"><Bell size={17} /><span>알림 설정은 Phase 2 이후 서버와 연결됩니다.</span></div></section>
          <section id="security" className="settings-section"><div><h2>보안</h2><p>계정 보호 설정을 확인하세요.</p></div><button className="button button--outline" onClick={() => setNotice('비밀번호 변경은 인증 기능 구현 후 사용할 수 있습니다.')}>비밀번호 변경 <ArrowRight size={14} /></button></section>
          {notice && <div className="saved-inline" role="status"><CircleHelp size={14} />{notice}</div>}
        </div>
      </div>
    </div>
  )
}

export function Admin() {
  const stats = [['등록 사용자', '1,284', '+12.8%'], ['판매 로봇', '96', '+8.2%'], ['활성 스킬', '2,408', '+18.4%'], ['확인 필요', '07', '3 new']]
  return (
    <div className="page-wrap admin-page">
      <div className="admin-topline"><div><span className="admin-live-dot" /> ADMIN CONSOLE <span>PREVIEW MODE</span></div><span>MONDAY, APRIL 20, 2026</span></div>
      <PageIntro eyebrow="ROBO/ROOM OPERATIONS" title={<>작은 아이디어가<br /><em>잘 자라고 있어요.</em></>} description="판매 현황과 카탈로그를 살펴보는 관리자 화면 미리보기입니다." />
      <div className="admin-stats">{stats.map(([label, value, trend]) => <div className="admin-stat" key={label}><span>{label}</span><strong>{value}</strong><small>{trend}</small></div>)}</div>
      <div className="admin-content-grid">
        <section className="admin-panel admin-panel--wide"><div className="admin-panel__heading"><div><span className="eyebrow">CATALOG / ROBOTS</span><h2>제품 카탈로그</h2></div><button className="button button--small button--dark" onClick={() => window.alert('데모 화면: 제품 등록은 Phase 6에서 연결됩니다.')}>제품 등록 <Plus size={14} /></button></div><div className="admin-product-list">{products.map((product) => <div className="admin-product-row" key={product.id}><span className={`admin-product-thumb admin-product-thumb--${product.color}`}><Cpu size={17} /></span><div><strong>{product.name} · {product.tier}</strong><span>{product.model} / {product.categoryLabel}</span></div><strong>{formatPrice(product.price)}</strong><span className="publish-status"><i /> 판매 중</span><button aria-label={`${product.model} 외부 상세`}><ExternalLink size={15} /></button></div>)}</div></section>
        <section className="admin-panel"><div className="admin-panel__heading"><div><span className="eyebrow">SKILL RELEASES</span><h2>스킬 배포 현황</h2></div><button className="icon-button" aria-label="스킬 설정"><Settings2 size={17} /></button></div><div className="release-list">{skills.slice(0, 4).map((skill) => <div className="release-row" key={skill.id}><span className={`release-row__dot release-row__dot--${skill.accent}`} /><div><strong>{skill.name}</strong><span>v{skill.version} · {skill.category === 'premium' ? 'Premium AI' : 'Common'}</span></div><Check size={15} /></div>)}</div></section>
        <section className="admin-panel admin-panel--wide admin-activity"><div className="admin-panel__heading"><div><span className="eyebrow">RECENT ACTIVITY</span><h2>최근 활동</h2></div><button className="table-action" aria-label="최근 활동 더 보기"><ArrowRight size={15} /></button></div>{[['NEW ORDER', 'Momo Pup Pro 주문이 생성되었습니다.', '방금 전'], ['SKILL UPDATE', 'Color Moods v2.1.0 배포 완료', '24분 전'], ['NEW USER', '새로운 메이트가 가입했습니다.', '1시간 전']].map(([type, text, time]) => <div className="activity-row" key={type}><span className="activity-row__icon"><Radio size={15} /></span><div><small>{type}</small><strong>{text}</strong></div><time>{time}</time></div>)}</section>
      </div>
      <div className="demo-notice"><ShieldCheck size={17} /><span>관리자 권한 확인과 데이터 변경 기능은 서버 측 인증을 구현한 뒤 추가합니다.</span></div>
    </div>
  )
}

export function NotFound() {
  return <div className="not-found"><span className="eyebrow">ERROR / 404</span><strong>404</strong><h1>길을 잠깐<br /><em>잃어버렸나 봐요.</em></h1><p>찾으시는 페이지가 없거나 주소가 바뀌었어요.</p><Link className="button button--dark" to="/">홈으로 돌아가기 <ArrowRight size={16} /></Link></div>
}

