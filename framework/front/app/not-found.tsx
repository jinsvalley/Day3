import Link from "next/link";

export default function NotFound() {
  return <div className="container state-page"><span className="not-found-number">404</span><h2>찾으시는 페이지가 없어요</h2><p>주소가 잘못되었거나 페이지가 이동되었을 수 있어요.</p><Link className="button button-dark" href="/">홈으로 돌아가기</Link></div>;
}
