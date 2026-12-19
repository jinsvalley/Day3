import type { Metadata } from "next";
import "swiper/css";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "시사IT대학교 커뮤니티",
  description: "시사IT대학교 학생들을 위한 연결과 소통의 공간",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>
        <SiteHeader />
        <main>{children}</main>
        <footer className="site-footer">
          <div className="container footer-inner">
            <a className="brand footer-brand" href="/"><span className="brand-mark">S</span> 시사IT대학교</a>
            <span>배움과 일상이 연결되는 캠퍼스 커뮤니티</span>
            <span>© 2026 SISA IT UNIVERSITY</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
