import { ArrowDown, ArrowRight, ArrowUpRight, Check, CirclePlay, MoveRight, ShieldCheck, Sparkles, WandSparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { products, skills } from '../data/catalog.js'
import RobotArtwork from '../components/RobotArtwork.jsx'
import RobotCard from '../components/RobotCard.jsx'
import SkillCard from '../components/SkillCard.jsx'

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero__grain" />
        <div className="hero__content">
          <div className="eyebrow eyebrow--light"><span className="eyebrow__dot" /> A NEW KIND OF COMPANION</div>
          <h1>Good things<br />come in <em>robots.</em></h1>
          <p>기술은 더 다정해질 수 있으니까.<br />우리의 일상에 꼭 맞는 새로운 로봇 친구를 만나보세요.</p>
          <div className="hero__actions">
            <Link className="button button--lime" to="/robots">로봇 둘러보기 <ArrowRight size={17} /></Link>
            <Link className="hero__text-link" to="/compare">모델 비교하기 <MoveRight size={16} /></Link>
          </div>
          <div className="hero__proof"><span className="hero__avatars"><i>R</i><i>O</i><i>B</i></span><span>작은 호기심을 가진 <strong>2,400+</strong>명의 메이트</span></div>
        </div>
        <div className="hero__art">
          <div className="hero__halo" />
          <RobotArtwork category="companion-dog" color="mint" />
          <div className="hero-note hero-note--top"><Sparkles size={14} /><span>MADE FOR<br /><b>REAL LIFE</b></span></div>
          <div className="hero-note hero-note--bottom"><span className="hero-note__pulse" /><span>MEET <b>MOMO</b><small>YOUR LITTLE SIDEKICK</small></span><ArrowUpRight size={17} /></div>
          <span className="hero__serial">RR / CONCEPT 001</span>
        </div>
        <a className="hero__scroll" href="#collection"><span>SCROLL TO EXPLORE</span><ArrowDown size={14} /></a>
        <div className="hero__side-label">PEOPLE FIRST. ROBOTS TOO.</div>
      </section>

      <section className="trust-strip">
        <div><ShieldCheck size={18} /><span>가상의 콘셉트 제품</span></div>
        <span className="trust-strip__separator" />
        <div><WandSparkles size={18} /><span>나에게 맞는 기능만</span></div>
        <span className="trust-strip__separator" />
        <div><CirclePlay size={18} /><span>안전한 시뮬레이터 경험</span></div>
        <span className="trust-strip__note">DESIGNED FOR THE CURIOUS</span>
      </section>

      <section className="section collection-section" id="collection">
        <div className="section-heading">
          <div>
            <div className="eyebrow">01 / THE FIRST HELLO</div>
            <h2>먼저, <em>친구부터.</em></h2>
            <p>작은 인사부터 새로운 발견까지. 당신의 일상에 어울리는 로봇을 골라보세요.</p>
          </div>
          <Link className="text-link" to="/robots">전체 로봇 보기 <ArrowRight size={16} /></Link>
        </div>
        <div className="product-grid product-grid--home">
          {products.slice(0, 2).map((product) => <RobotCard key={product.id} product={product} featured />)}
        </div>
      </section>

      <section className="manifesto">
        <div className="manifesto__visual">
          <div className="manifesto__orbit manifesto__orbit--one" />
          <div className="manifesto__orbit manifesto__orbit--two" />
          <RobotArtwork category="quadruped" color="blue" compact />
          <span className="manifesto__label">SOMETHING NEW<br />IS WALKING IN.</span>
          <span className="manifesto__index">02 — ATLAS Q</span>
        </div>
        <div className="manifesto__copy">
          <div className="eyebrow">BUILT TO BE MORE THAN A GADGET</div>
          <h2>어떤 로봇을<br />만날지는 <em>당신이.</em></h2>
          <p>꼭 필요한 기능만 골라 더하고, 나만의 방식으로 설정하세요. 로봇은 정해진 답이 아니라, 함께 만들어가는 경험이니까요.</p>
          <ul>
            <li><Check size={15} /> Basic과 Premium, 두 가지 시작점</li>
            <li><Check size={15} /> 호환되는 스킬만 안전하게 추천</li>
            <li><Check size={15} /> 로봇마다 따로 저장되는 설정</li>
          </ul>
          <Link className="button button--outline" to="/skills">스킬 스토어 둘러보기 <ArrowRight size={16} /></Link>
        </div>
      </section>

      <section className="section skills-section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">03 / A LITTLE MORE YOU</div>
            <h2>성격도, 기능도<br /><em>업데이트 중.</em></h2>
          </div>
          <Link className="text-link" to="/skills">모든 스킬 보기 <ArrowRight size={16} /></Link>
        </div>
        <div className="skill-grid skill-grid--home">
          {skills.slice(0, 4).map((skill) => <SkillCard key={skill.id} skill={skill} />)}
        </div>
      </section>

      <section className="final-cta">
        <div className="final-cta__orb" />
        <span className="eyebrow eyebrow--light">YOUR NEXT HELLO IS CLOSER THAN YOU THINK</span>
        <h2>호기심이 생겼다면,<br /><em>잘 찾아오셨어요.</em></h2>
        <Link className="button button--lime" to="/robots">나의 로봇 찾기 <ArrowRight size={17} /></Link>
        <span className="final-cta__stamp">ROBO<br />/ROOM</span>
      </section>
    </>
  )
}
