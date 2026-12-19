"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";

const slides = [
  { eyebrow: "SISA IT UNIVERSITY", title: <>함께 배우고,<br />더 크게 연결되는 곳</>, desc: "시사IT대학교의 캠퍼스 라이프를 함께 나눠요.", tint: "hero-blue", tag: "우리의 캠퍼스, 우리의 이야기" },
  { eyebrow: "FIND YOUR PEOPLE", title: <>관심사로 만나<br />동료가 되는 순간</>, desc: "학과와 관심사를 넘어 새로운 친구를 만나보세요.", tint: "hero-lilac", tag: "학생 커뮤니티" },
  { eyebrow: "MAKE IT HAPPEN", title: <>오늘의 아이디어가<br />내일의 가능성으로</>, desc: "함께 나눈 작은 질문이 큰 배움으로 이어집니다.", tint: "hero-peach", tag: "배움은 함께할 때 더 커져요" },
];

export default function HomePage() {
  return (
    <>
      <section className="hero-wrap">
        <div className="container">
          <Swiper className="hero-swiper" modules={[Autoplay, Pagination, Navigation]} loop autoplay={{ delay: 5000, disableOnInteraction: false }} pagination navigation>
            {slides.map((slide, index) => <SwiperSlide key={slide.eyebrow}>
              <div className={`hero ${slide.tint}`}>
                <motion.div className="hero-copy" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55 }}>
                  <span className="eyebrow">{slide.eyebrow}</span>
                  <span className="hero-tag">{slide.tag}</span>
                  <h1>{slide.title}</h1>
                  <p>{slide.desc}</p>
                  <Link href={index === 1 ? "/departments" : "/board"} className="button button-dark">캠퍼스 둘러보기 <span>↗</span></Link>
                </motion.div>
                <div className={`hero-art art-${index + 1}`} aria-hidden="true">
                  <span className="art-orbit orbit-one" /><span className="art-orbit orbit-two" />
                  <div className="art-card"><span>오늘의 캠퍼스</span><strong>{["함께라서 좋은 하루", "관심사를 나누는 시간", "우리의 다음 가능성"][index]}</strong><div className="art-avatars"><i>지</i><i>민</i><i>서</i><b>+12</b></div></div>
                  <span className="art-spark">✳</span><span className="art-dot" />
                </div>
              </div>
            </SwiperSlide>)}
          </Swiper>
        </div>
      </section>
      <section className="container section-block">
        <div className="section-heading"><div><span className="eyebrow muted">CAMPUS LIFE</span><h2>우리 학교의 오늘</h2><p>지금 이 순간, 캠퍼스에서 오가는 이야기를 만나보세요.</p></div><Link href="/board" className="arrow-link">커뮤니티 바로가기 <span>↗</span></Link></div>
        <div className="feature-grid">
          <Link href="/departments" className="feature-card feature-dept"><span className="feature-icon">⌘</span><span className="eyebrow">01 · DEPARTMENTS</span><h3>나에게 맞는<br />전공 찾기</h3><span className="feature-bottom">학과 둘러보기 <b>↗</b></span></Link>
          <Link href="/board" className="feature-card feature-board"><span className="feature-icon">✎</span><span className="eyebrow">02 · COMMUNITY</span><h3>질문하고 나누는<br />캠퍼스 이야기</h3><span className="feature-bottom">게시판 둘러보기 <b>↗</b></span></Link>
          <div className="quote-card"><span className="quote-mark">“</span><p>좋은 아이디어는<br />함께 나눌 때<br /><strong>더 멀리 나아가요.</strong></p><span className="quote-note">시사IT대학교 커뮤니티</span><span className="quote-flower">✳</span></div>
        </div>
      </section>
      <section className="bottom-cta"><div className="container cta-inner"><div><span className="eyebrow">YOUR CAMPUS, YOUR COMMUNITY</span><h2>시사IT대학교의 이야기에<br />지금 함께해요.</h2></div><Link href="/register" className="button button-light">커뮤니티 시작하기 <span>↗</span></Link></div></section>
    </>
  );
}
