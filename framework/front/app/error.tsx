"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="container state-page"><span className="state-icon">!</span><h2>페이지를 불러오지 못했어요</h2><p>잠시 후 다시 시도해 주세요.</p><button className="button button-dark" onClick={reset}>다시 시도하기</button></div>;
}
