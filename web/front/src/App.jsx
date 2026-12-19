import { useState } from "react";

const initialForm = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

function App() {
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setMessage({ type: "", text: "" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (form.password !== form.confirmPassword) {
      setMessage({ type: "error", text: "비밀번호가 서로 일치하지 않습니다." });
      return;
    }

    setIsSubmitting(true);
    setMessage({ type: "", text: "" });

    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "회원가입 요청에 실패했습니다.");
      }

      setForm(initialForm);
      setMessage({ type: "success", text: result.message });
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "서버와 통신하는 중 문제가 발생했습니다.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="signup-page">
      <section className="signup-card" aria-labelledby="signup-title">
        <div className="brand-mark" aria-hidden="true">
          M
        </div>
        <p className="eyebrow">MEMBER ACCOUNT</p>
        <h1 id="signup-title">회원가입</h1>
        <p className="intro">간단한 정보를 입력하고 새로운 계정을 만들어 보세요.</p>

        <form className="signup-form" onSubmit={handleSubmit}>
          <label htmlFor="name">이름</label>
          <input
            autoComplete="name"
            id="name"
            maxLength={40}
            minLength={2}
            name="name"
            onChange={handleChange}
            placeholder="홍길동"
            required
            value={form.name}
          />

          <label htmlFor="email">이메일</label>
          <input
            autoComplete="email"
            id="email"
            name="email"
            onChange={handleChange}
            placeholder="you@example.com"
            required
            type="email"
            value={form.email}
          />

          <label htmlFor="password">비밀번호</label>
          <input
            autoComplete="new-password"
            id="password"
            maxLength={128}
            minLength={8}
            name="password"
            onChange={handleChange}
            placeholder="8자 이상 입력"
            required
            type="password"
            value={form.password}
          />

          <label htmlFor="confirmPassword">비밀번호 확인</label>
          <input
            autoComplete="new-password"
            id="confirmPassword"
            maxLength={128}
            minLength={8}
            name="confirmPassword"
            onChange={handleChange}
            placeholder="비밀번호를 다시 입력"
            required
            type="password"
            value={form.confirmPassword}
          />

          <button disabled={isSubmitting} type="submit">
            {isSubmitting ? "전송 중..." : "가입하기"}
          </button>

          <p aria-live="polite" className={`form-message ${message.type}`} role="status">
            {message.text}
          </p>
        </form>

        <p className="privacy-note">
          입력한 정보는 현재 데모 서버로 전송되며 데이터베이스에는 저장되지 않습니다.
        </p>
      </section>
    </main>
  );
}

export default App;
