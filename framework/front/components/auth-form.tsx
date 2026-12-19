"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const register = mode === "register";

  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const result = await api<{ accessToken: string; user: { id: number; name: string; email: string } }>(`/auth/${mode}`, { method: "POST", body: JSON.stringify({ ...(register ? { name } : {}), email, password }) });
      localStorage.setItem("sisa-token", result.accessToken);
      localStorage.setItem("sisa-user", result.user.name);
      localStorage.setItem("sisa-user-id", String(result.user.id));
      window.dispatchEvent(new Event("sisa-auth-change"));
      router.push("/board");
    } catch (cause) { setError((cause as Error).message); }
    finally { setBusy(false); }
  }

  return <section className="auth-page"><div className="auth-card"><Link className="brand auth-brand" href="/"><span className="brand-mark">S</span> 시사IT대학교</Link><span className="eyebrow muted">{register ? "JOIN OUR COMMUNITY" : "WELCOME BACK"}</span><h1>{register ? "함께할 준비가 되었나요?" : "다시 만나 반가워요"}</h1><p>{register ? "시사IT대학교 커뮤니티에 가입하고 이야기를 나눠보세요." : "로그인하고 캠퍼스 이야기를 이어가세요."}</p>
    <form className="auth-form" onSubmit={submit}>{register && <label>이름<input value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={40} autoComplete="name" required placeholder="이름을 입력해 주세요" /></label>}<label>이메일<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required placeholder="name@example.com" /></label><label>비밀번호<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} autoComplete={register ? "new-password" : "current-password"} required placeholder={register ? "8자 이상 입력해 주세요" : "비밀번호를 입력해 주세요"} /></label>
      {error && <div className="notice-error" role="alert">{error}</div>}<button className="button button-dark auth-submit" disabled={busy}>{busy ? "처리 중..." : register ? "회원가입하기" : "로그인하기"} <span>↗</span></button></form>
    <div className="auth-switch">{register ? <>이미 계정이 있나요? <Link href="/login">로그인</Link></> : <>처음 방문하셨나요? <Link href="/register">회원가입</Link></>}</div></div></section>;
}
