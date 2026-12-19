"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function SiteHeader() {
  const [user, setUser] = useState("");

  useEffect(() => {
    const sync = () => setUser(localStorage.getItem("sisa-user") ?? "");
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("sisa-auth-change", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("sisa-auth-change", sync);
    };
  }, []);

  function signOut() {
    localStorage.removeItem("sisa-token");
    localStorage.removeItem("sisa-user");
    localStorage.removeItem("sisa-user-id");
    setUser("");
    window.dispatchEvent(new Event("sisa-auth-change"));
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/"><span className="brand-mark">S</span><span>시사IT대학교</span></Link>
        <nav className="main-nav" aria-label="주요 메뉴">
          <Link href="/departments">학과 소개</Link>
          <Link href="/board">커뮤니티</Link>
        </nav>
        <div className="header-account">
          {user ? <><span className="welcome">반가워요, {user}님</span><button className="text-button" onClick={signOut}>로그아웃</button></> :
            <><Link className="text-button" href="/login">로그인</Link><Link className="button button-small" href="/register">회원가입</Link></>}
        </div>
      </div>
    </header>
  );
}
