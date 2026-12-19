"use client";

import { useEffect, useState } from "react";
import { api, Department } from "@/lib/api";

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Department[]>("/departments").then(setDepartments).catch((cause: Error) => setError(cause.message)).finally(() => setLoading(false));
  }, []);

  return <section className="container inner-page">
    <div className="page-intro"><span className="eyebrow muted">DISCOVER YOUR MAJOR</span><h1>학과 소개</h1><p>관심 있는 분야를 탐색하고, 나만의 가능성을 발견해 보세요.</p></div>
    {loading ? <div className="inline-state"><span className="spinner" />학과 정보를 불러오고 있어요.</div> :
      error ? <div className="inline-state error-state"><p>{error}</p><button className="button button-outline" onClick={() => location.reload()}>다시 시도하기</button></div> :
      departments.length === 0 ? <div className="empty-state"><span>⌘</span><h2>등록된 학과가 아직 없어요</h2><p>새로운 소식이 준비되면 이곳에 소개할게요.</p></div> :
      <div className="department-grid">{departments.map((dept, index) => <article className="department-card" key={dept.id}><span className={`dept-icon dept-tone-${index % 4}`}>{dept.icon}</span><span className="eyebrow muted">SISA · {String(index + 1).padStart(2, "0")}</span><h2>{dept.name}</h2><p>{dept.description}</p><span className="dept-meta">재학생 {dept.students}명 <b>↗</b></span></article>)}</div>}
  </section>;
}
