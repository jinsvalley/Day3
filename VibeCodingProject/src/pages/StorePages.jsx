import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, AudioLines, Check, ChevronDown, CircleHelp, Cpu, Filter, Heart, Plus, Search, ShieldCheck, Sparkles, X } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { apiRequest } from '../api/client.js'
import { useAuth } from '../auth/useAuth.js'
import RobotArtwork from '../components/RobotArtwork.jsx'
import RobotCard from '../components/RobotCard.jsx'
import SkillCard from '../components/SkillCard.jsx'
import { formatPrice, products, skills } from '../data/catalog.js'
import { useApiData } from '../hooks/useApiData.js'
import { useShopStore } from '../store/useShopStore.js'

function PageIntro({ eyebrow, title, description, count }) {
  return (
    <div className="page-intro">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {count && <span className="page-intro__count">{count}</span>}
    </div>
  )
}

export function Store() {
  const [category, setCategory] = useState('all')
  const [tier, setTier] = useState('all')
  const [query, setQuery] = useState('')
  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = category === 'all' || product.category === category
    const matchesTier = tier === 'all' || product.tier.toLowerCase() === tier
    const matchesQuery = `${product.name} ${product.model} ${product.categoryLabel}`.toLowerCase().includes(query.toLowerCase())
    return matchesCategory && matchesTier && matchesQuery
  }), [category, tier, query])

  return (
    <div className="page-wrap">
      <PageIntro
        eyebrow="THE ROBOT STORE / 01"
        title={<>새로운 친구를<br /><em>찾아보세요.</em></>}
        description="반려견 로봇부터 탐험가 사족 로봇까지. 서로 다른 매력을 가진 네 가지 모델을 만나보세요."
        count={`${visibleProducts.length.toString().padStart(2, '0')} MODELS`}
      />
      <div className="store-toolbar">
        <div className="filter-tabs" role="group" aria-label="로봇 제품군 필터">
          {[['all', '전체'], ['companion-dog', '반려견 로봇'], ['quadruped', '사족 로봇']].map(([value, label]) => (
            <button key={value} className={category === value ? 'filter-tab is-selected' : 'filter-tab'} onClick={() => setCategory(value)}>{label}</button>
          ))}
        </div>
        <div className="store-toolbar__right">
          <label className="search-field">
            <Search size={16} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="로봇 검색" aria-label="로봇 검색" />
            {query && <button onClick={() => setQuery('')} aria-label="검색 지우기"><X size={14} /></button>}
          </label>
          <label className="select-field">
            <Filter size={15} />
            <select value={tier} onChange={(event) => setTier(event.target.value)} aria-label="모델 등급 필터">
              <option value="all">모든 등급</option>
              <option value="basic">Basic</option>
              <option value="premium">Premium</option>
            </select>
            <ChevronDown size={14} />
          </label>
        </div>
      </div>
      {visibleProducts.length ? (
        <div className="product-grid product-grid--store">
          {visibleProducts.map((product) => <RobotCard key={product.id} product={product} />)}
        </div>
      ) : (
        <div className="empty-state"><Search size={22} /><h2>검색 결과가 없어요.</h2><p>다른 이름이나 필터로 다시 찾아보세요.</p><button className="button button--outline" onClick={() => { setQuery(''); setCategory('all'); setTier('all') }}>필터 초기화</button></div>
      )}
      <div className="demo-notice"><CircleHelp size={17} /><span>여기에 소개된 로봇과 사양은 모두 가상의 콘셉트입니다. 실제 판매 제품이 아닙니다.</span></div>
    </div>
  )
}

export function ProductDetail() {
  const { slug } = useParams()
  const product = products.find((item) => item.slug === slug)
  const addToCart = useShopStore((state) => state.addToCart)
  const [saved, setSaved] = useState(false)

  if (!product) return <Navigate to="/404" replace />
  const related = products.filter((item) => item.family === product.family && item.id !== product.id)
  const relatedSkills = skills.filter((skill) => product.skillGroups.includes(skill.category)).slice(0, 3)

  return (
    <div className="page-wrap detail-page">
      <Link className="back-link" to="/robots"><ArrowLeft size={15} /> 로봇 스토어</Link>
      <div className="product-detail">
        <div className="product-detail__visual">
          <RobotArtwork category={product.category} color={product.color} />
          <div className="product-detail__visual-note"><span>CONCEPT SERIES</span><strong>{product.model}</strong></div>
        </div>
        <div className="product-detail__copy">
          <div className="product-card__meta"><span>{product.categoryLabel}</span><span className={`tier tier--${product.tier.toLowerCase()}`}>{product.tier} MODEL</span></div>
          <h1>{product.name}<br /><em>{product.tier} Edition.</em></h1>
          <p className="product-detail__description">{product.description}</p>
          <div className="product-detail__price">{formatPrice(product.price)} <small>부가세 포함</small></div>
          <div className="product-detail__actions">
            <button className="button button--dark" onClick={() => addToCart(product)}><Plus size={17} /> 장바구니 담기</button>
            <button className={`icon-button${saved ? ' is-saved' : ''}`} onClick={() => setSaved((value) => !value)} aria-label={saved ? '관심 상품에서 삭제' : '관심 상품 저장'}><Heart size={18} fill={saved ? 'currentColor' : 'none'} /></button>
          </div>
          <div className="product-detail__availability"><span className="status-dot" /> 데모 재고 {product.stock}대 · 모의 주문만 가능하며 실제 결제는 없습니다</div>
          <div className="detail-divider" />
          <div className="feature-list">
            <h2>이 모델과 함께</h2>
            {product.features.map((feature) => <div key={feature}><Check size={15} />{feature}</div>)}
          </div>
          <div className="specs-grid">
            {product.specs.map((spec, index) => <div key={spec}><span>0{index + 1}</span><strong>{spec}</strong></div>)}
          </div>
          <Link className="text-link" to="/compare">Basic / Premium 비교하기 <ArrowRight size={15} /></Link>
        </div>
      </div>
      <div className="detail-skills">
        <div className="section-heading section-heading--compact">
          <div><div className="eyebrow">MAKE IT YOURS</div><h2>이 로봇과 잘 맞는 <em>스킬.</em></h2></div>
          <Link className="text-link" to="/skills">스킬 전체 보기 <ArrowRight size={15} /></Link>
        </div>
        <div className="skill-grid skill-grid--three">{relatedSkills.map((skill) => <SkillCard key={skill.id} skill={skill} />)}</div>
      </div>
      {related.length > 0 && (
        <div className="related-products">
          <div className="section-heading section-heading--compact"><div><div className="eyebrow">SAME FAMILY, DIFFERENT VIBE</div><h2>다른 <em>{product.family}도 있어요.</em></h2></div></div>
          <div className="product-grid product-grid--related">{related.map((item) => <RobotCard key={item.id} product={item} />)}</div>
        </div>
      )}
    </div>
  )
}

export function Compare() {
  const [category, setCategory] = useState('companion-dog')
  const basic = products.find((product) => product.category === category && product.tier === 'Basic')
  const premium = products.find((product) => product.category === category && product.tier === 'Premium')
  const comparisonRows = [
    ['이동 제어', '리모컨', '리모컨 + 음성 명령'],
    ['AI 음성 인식', '미지원', '지원'],
    ['장애물 감지', '기본 센서', '확장 센서'],
    ['자율 이동', '미지원', '지원 모델 한정'],
    ['공통 스킬', '호환', '호환'],
    ['Premium AI 스킬', '호환 불가', '모델 사양에 따라 호환'],
  ]

  return (
    <div className="page-wrap">
      <PageIntro eyebrow="FIND YOUR FIT / 02" title={<>더 가볍게, 더 똑똑하게.<br /><em>어떤 시작이 좋을까요?</em></>} description="로봇 제품군별 Basic과 Premium 모델의 차이를 한눈에 비교해보세요." />
      <div className="compare-switch">
        <button className={category === 'companion-dog' ? 'is-selected' : ''} onClick={() => setCategory('companion-dog')}>COMPANION DOG</button>
        <button className={category === 'quadruped' ? 'is-selected' : ''} onClick={() => setCategory('quadruped')}>QUADRUPED</button>
      </div>
      <div className="compare-models">
        {[basic, premium].map((product) => (
          <div key={product.id} className={`compare-model compare-model--${product.tier.toLowerCase()}`}>
            <RobotArtwork category={product.category} color={product.color} compact />
            <span className={`tier tier--${product.tier.toLowerCase()}`}>{product.tier} MODEL</span>
            <h2>{product.name} <em>{product.tier === 'Premium' ? 'Pro' : 'Core'}</em></h2>
            <p>{product.description}</p>
            <strong>{formatPrice(product.price)}</strong>
            <Link className="button button--dark" to={`/robots/${product.slug}`}>모델 자세히 보기 <ArrowRight size={15} /></Link>
          </div>
        ))}
      </div>
      <div className="comparison-table-wrap">
        <table className="comparison-table">
          <thead><tr><th>주요 기능</th><th>Basic</th><th>Premium</th></tr></thead>
          <tbody>{comparisonRows.map(([name, basicValue, premiumValue]) => <tr key={name}><th>{name}</th><td>{basicValue}</td><td>{premiumValue}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="table-footnote"><CircleHelp size={14} /> 기능 지원은 실제 모델별 하드웨어와 펌웨어 사양에 따라 달라질 수 있습니다.</p>
    </div>
  )
}

export function SkillStore() {
  const [filter, setFilter] = useState('all')
  const visibleSkills = skills.filter((skill) => filter === 'all' || skill.category === filter)

  return (
    <div className="page-wrap">
      <PageIntro eyebrow="THE SKILL STORE / 03" title={<>작은 기능 하나로<br /><em>달라지는 매일.</em></>} description="로봇의 성격과 능력을 조금 더 나답게. 설치 가능한 기능은 로봇 모델에 따라 달라집니다." count={`${visibleSkills.length.toString().padStart(2, '0')} SKILLS`} />
      <div className="skill-store-banner">
        <div className="skill-store-banner__icon"><AudioLines size={22} /></div>
        <div><strong>구매 전에 호환 모델을 확인하세요</strong><span>Premium AI 스킬은 호환되는 Premium 모델에서만 사용할 수 있습니다.</span></div>
        <Link to="/my-robots">내 로봇 확인 <ArrowRight size={15} /></Link>
      </div>
      <div className="store-toolbar store-toolbar--skills">
        <div className="filter-tabs" role="group" aria-label="스킬 유형 필터">
          {[['all', '전체 스킬'], ['common', '공통 기능'], ['premium', 'Premium AI']].map(([value, label]) => <button key={value} className={filter === value ? 'filter-tab is-selected' : 'filter-tab'} onClick={() => setFilter(value)}>{label}</button>)}
        </div>
        <span className="skill-store-banner__count">{visibleSkills.length} SKILLS AVAILABLE</span>
      </div>
      <div className="skill-grid skill-grid--store">{visibleSkills.map((skill) => <SkillCard key={skill.id} skill={skill} />)}</div>
      <div className="demo-notice"><ShieldCheck size={17} /><span>시뮬레이터에서 설치 상태를 미리 볼 수 있습니다. 실제 로봇에는 연결되지 않습니다.</span></div>
    </div>
  )
}

export function SkillDetail() {
  const { slug } = useParams()
  const skill = skills.find((item) => item.slug === slug)
  const { user } = useAuth()
  const { data: robotData, loading: robotsLoading, error: robotsError } = useApiData(user ? '/api/me/robots' : null)
  const robots = robotData?.robots ?? []
  const [selectedRobotId, setSelectedRobotId] = useState('')
  const [editedSettings, setEditedSettings] = useState(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const robotId = selectedRobotId || robots[0]?.id || ''
  const robotSkillsPath = user && robotId ? `/api/me/robots/${robotId}/skills` : null
  const { data: robotSkillsData, loading: skillsLoading, error: skillsError, refresh: refreshSkills } = useApiData(robotSkillsPath)
  const skillState = robotSkillsData?.skills.find((item) => item.id === skill?.id)
  const selectedRobot = robots.find((robot) => robot.id === robotId)
  const settingsKey = `${robotId}:${skill?.id}`
  const settings = editedSettings?.key === settingsKey
    ? editedSettings
    : skillState?.settings ?? { greeting: '', ledColor: '#c5ef67' }

  if (!skill) return <Navigate to="/404" replace />

  const runSkillAction = async () => {
    if (!user || !robotId || !skillState?.compatible) return
    setBusy(true)
    setMessage('')
    try {
      if (skillState.status === 'available') {
        await apiRequest(`/api/me/robots/${robotId}/skills/${skill.id}/purchase`, { method: 'POST', body: {} })
      } else if (skillState.status === 'purchased' || skillState.status === 'failed') {
        await apiRequest(`/api/me/robots/${robotId}/skills/${skill.id}/install`, { method: 'POST', body: {} })
      } else if (skillState.status === 'active' || skillState.status === 'disabled') {
        await apiRequest(`/api/me/robots/${robotId}/skills/${skill.id}/activation`, {
          method: 'PATCH',
          body: { active: skillState.status !== 'active' },
        })
      }
      refreshSkills()
    } catch (requestError) {
      setMessage(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  const saveSettings = async (event) => {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      await apiRequest(`/api/me/robots/${robotId}/skills/${skill.id}/settings`, {
        method: 'PUT',
        body: Object.fromEntries(Object.entries(settings).filter(([, value]) => value)),
      })
      setMessage('로봇별 스킬 설정을 저장했습니다.')
      refreshSkills()
    } catch (requestError) {
      setMessage(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  const isInstalled = skillState?.status === 'active' || skillState?.status === 'disabled'
  const actionLabel = {
    available: skill.price === 0 ? '무료 스킬 받기' : '모의 구매하기',
    revoked: '권한이 취소되었습니다',
    purchased: '설치 요청',
    'pending-installation': '설치 중…',
    installed: '설치됨',
    active: '활성화됨 · 비활성화하기',
    disabled: '설치됨 · 활성화하기',
    failed: '다시 설치',
  }[skillState?.status] ?? '로봇을 선택해 주세요'
  const statusLabel = skillState?.status ?? 'not-selected'

  return (
    <div className="page-wrap detail-page">
      <Link className="back-link" to="/skills"><ArrowLeft size={15} /> 스킬 스토어</Link>
      <div className="skill-detail">
        <div className={`skill-detail__poster skill-detail__poster--${skill.accent}`}>
          <div className="skill-detail__rings"><span /><span /><span /></div>
          <Sparkles className="skill-detail__spark" size={40} />
          <span>SKILL<br />NO. {String(skills.indexOf(skill) + 1).padStart(2, '0')}</span>
          <small>ROBO/ROOM LAB</small>
        </div>
        <div className="skill-detail__copy">
          <div className="product-card__meta"><span>{skill.category === 'premium' ? 'PREMIUM AI SKILL' : 'COMMON SKILL'}</span><span>VERSION {skill.version}</span></div>
          <h1>{skill.name}<br /><em>Make it yours.</em></h1>
          <p className="product-detail__description">{skill.detail}</p>
          <div className="product-detail__price">{formatPrice(skill.price)} {skill.price > 0 && <small>1회 구매 · 로봇별 라이선스</small>}</div>
          <div className="compatibility-box">
            <div className="compatibility-box__head"><ShieldCheck size={17} /><strong>호환성 확인</strong><span className={skill.category === 'premium' ? 'status-pill status-pill--premium' : 'status-pill'}>{skill.compatibility}</span></div>
            <p><Cpu size={15} /> 필요 사양: {skill.requirement}</p>
            <label className="select-field select-field--full">
              <span>설치할 로봇</span>
              <select value={robotId} onChange={(event) => setSelectedRobotId(event.target.value)} aria-label="설치할 로봇 선택" disabled={!user || robotsLoading}>
                <option value="">{robotsLoading ? '로봇을 불러오는 중…' : '로봇을 선택하세요'}</option>
                {robots.map((robot) => <option key={robot.id} value={robot.id}>{robot.name} · {robot.model}</option>)}
              </select>
              <ChevronDown size={14} />
            </label>
            {!user && <p className="compatibility-box__warning">계정에 로그인한 뒤 보유 로봇을 선택할 수 있습니다. <Link to="/login">로그인하기</Link></p>}
            {robotsError && <p className="compatibility-box__warning">{robotsError}</p>}
            {user && !robotsLoading && robots.length === 0 && <p className="compatibility-box__warning">보유 로봇이 없습니다. 로봇을 주문하면 스킬을 추가할 수 있습니다.</p>}
            {skillsLoading && robotId && <p>호환성을 확인하는 중…</p>}
            {skillsError && <p className="compatibility-box__warning">{skillsError}</p>}
            {skillState && !skillState.compatible && <p className="compatibility-box__warning">{skillState.unsupportedReason ?? '선택한 로봇은 이 스킬과 호환되지 않습니다.'}</p>}
            {skillState?.compatible && <p className="compatibility-box__success">{selectedRobot?.model}과 호환됩니다.</p>}
          </div>
          <div className="skill-install">
            <button className="button button--dark" onClick={runSkillAction} disabled={!user || !robotId || !skillState?.compatible || busy || skillsLoading || statusLabel === 'pending-installation' || statusLabel === 'revoked'}>
              {isInstalled ? <Check size={16} /> : <Plus size={16} />}
              {busy ? '처리 중…' : actionLabel}
            </button>
            <span className={`install-state${isInstalled ? ' install-state--done' : ''}`}>{statusLabel}</span>
          </div>
          <div className="simulator-note">구매는 모의 결제이며 실제 결제되지 않습니다. 설치와 설정 변경은 가상 시뮬레이터에만 기록됩니다.</div>
          {message && <div className="saved-inline" role="status">{message}</div>}
          {isInstalled && (
            <form className="skill-settings" onSubmit={saveSettings}>
              <h2>내 취향으로 설정</h2>
              <label>맞춤 인사말<input value={settings.greeting ?? ''} maxLength={80} onChange={(event) => setEditedSettings({ ...settings, key: settingsKey, greeting: event.target.value })} /></label>
              <label className="color-setting">표시 컬러<input type="color" value={settings.ledColor ?? '#c5ef67'} onChange={(event) => setEditedSettings({ ...settings, key: settingsKey, ledColor: event.target.value })} /></label>
              <button className="button button--small button--dark" disabled={busy}>설정 저장</button>
              <span className="field-note">설정은 선택한 로봇에 독립적으로 저장됩니다.</span>
            </form>
          )}
        </div>
      </div>
      <div className="detail-skills detail-skills--more">
        <div className="section-heading section-heading--compact"><div><div className="eyebrow">MORE TO EXPLORE</div><h2>함께 살펴볼 <em>스킬.</em></h2></div><Link className="text-link" to="/skills">스킬 스토어 <ArrowRight size={15} /></Link></div>
        <div className="skill-grid skill-grid--three">{skills.filter((item) => item.id !== skill.id).slice(0, 3).map((item) => <SkillCard key={item.id} skill={item} />)}</div>
      </div>
    </div>
  )
}

