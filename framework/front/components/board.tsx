"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { api, Department, friendlyDate, Post } from "@/lib/api";

export function Board() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentId, setDepartmentId] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingPost, setEditingPost] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const [token, setToken] = useState("");
  const [myId, setMyId] = useState(0);

  async function loadPosts(id = departmentId) {
    setLoading(true);
    setError("");
    try {
      const query = id ? `?departmentId=${encodeURIComponent(id)}` : "";
      setPosts(await api<Post[]>(`/posts${query}`));
    } catch (cause) {
      setError((cause as Error).message);
    } finally { setLoading(false); }
  }

  useEffect(() => {
    setToken(localStorage.getItem("sisa-token") ?? "");
    setMyId(Number(localStorage.getItem("sisa-user-id") ?? 0));
    api<Department[]>("/departments").then(setDepartments).catch(() => undefined);
    loadPosts("");
  }, []);

  async function submitPost(event: FormEvent) {
    event.preventDefault();
    setPosting(true); setError("");
    try {
      await api<Post>("/posts", { method: "POST", body: JSON.stringify({ title, content, ...(departmentId ? { departmentId: Number(departmentId) } : {}) }) });
      setTitle(""); setContent("");
      await loadPosts();
    } catch (cause) { setError((cause as Error).message); }
    finally { setPosting(false); }
  }

  async function deletePost(id: number) {
    if (!window.confirm("이 게시글을 삭제할까요?")) return;
    try { await api(`/posts/${id}`, { method: "DELETE" }); await loadPosts(); }
    catch (cause) { setError((cause as Error).message); }
  }

  async function saveEdit(event: FormEvent) {
    event.preventDefault();
    if (!editingPost) return;
    setPosting(true); setError("");
    try {
      await api<Post>(`/posts/${editingPost}`, { method: "PATCH", body: JSON.stringify({ title: editTitle, content: editContent }) });
      setEditingPost(null);
      await loadPosts();
    } catch (cause) { setError((cause as Error).message); }
    finally { setPosting(false); }
  }

  return <div className="board-layout">
    <div className="board-toolbar"><span className="board-count">게시글 <strong>{posts.length}</strong></span><label className="select-wrap"><span className="sr-only">학과 필터</span><select value={departmentId} onChange={(event) => { setDepartmentId(event.target.value); loadPosts(event.target.value); }}><option value="">전체 게시판</option>{departments.map((dept) => <option value={dept.id} key={dept.id}>{dept.name}</option>)}</select></label></div>
    {error && <div className="notice-error" role="alert">{error}</div>}
    {loading ? <div className="list-state"><span className="spinner" />게시글을 불러오는 중이에요.</div> :
      posts.length === 0 ? <div className="empty-state board-empty"><span>✎</span><h2>아직 게시글이 없어요</h2><p>첫 번째 이야기의 주인공이 되어보세요.</p></div> :
      <div className="post-list">{posts.map((post) => <article className="post-row" key={post.id}><Link href={`/board/${post.id}`} className="post-main"><div className="post-tags">{post.department && <span className="post-department">{post.department.name}</span>}<time>{friendlyDate(post.createdAt)}</time></div><h2>{post.title}</h2><p>{post.content}</p><span className="post-author">{post.author.name}</span></Link>{token && myId === post.author.id && <div className="post-actions"><button className="edit-button" onClick={() => { setEditingPost(post.id); setEditTitle(post.title); setEditContent(post.content); }}>수정</button><button className="delete-button" onClick={() => deletePost(post.id)} aria-label={`${post.title} 삭제`}>삭제</button></div>}</article>)}</div>}
    {editingPost !== null && <form className="write-panel edit-panel" onSubmit={saveEdit}><div className="write-heading"><span className="write-icon">✎</span><div><h2>게시글 수정</h2><p>내가 작성한 게시글만 수정할 수 있어요.</p></div></div><div className="write-fields"><input aria-label="수정할 제목" maxLength={120} required value={editTitle} onChange={(event) => setEditTitle(event.target.value)} /><textarea aria-label="수정할 내용" maxLength={5000} required value={editContent} onChange={(event) => setEditContent(event.target.value)} /></div><div className="write-submit"><button type="button" className="button button-outline" onClick={() => setEditingPost(null)}>취소</button><button className="button button-dark" disabled={posting}>{posting ? "저장 중..." : "수정 저장하기"} <span>↗</span></button></div></form>}
    <aside className="write-panel"><div className="write-heading"><span className="write-icon">✎</span><div><h2>새 이야기 나누기</h2><p>게시글 작성은 로그인한 학생만 할 수 있어요.</p></div></div>
      {token ? <form onSubmit={submitPost} className="write-form"><div className="write-fields"><input aria-label="게시글 제목" placeholder="제목을 입력해 주세요" maxLength={120} required value={title} onChange={(event) => setTitle(event.target.value)} /><textarea aria-label="게시글 내용" placeholder="함께 나누고 싶은 이야기를 적어주세요." maxLength={5000} required value={content} onChange={(event) => setContent(event.target.value)} /></div><div className="write-submit"><select aria-label="학과 선택" value={departmentId} onChange={(event) => setDepartmentId(event.target.value)}><option value="">전체 게시판</option>{departments.map((dept) => <option key={dept.id} value={dept.id}>{dept.name}</option>)}</select><button className="button button-dark" disabled={posting}>{posting ? "등록 중..." : "글 등록하기"} <span>↗</span></button></div></form> : <div className="login-prompt"><Link href="/login" className="button button-dark">로그인하고 글쓰기 <span>↗</span></Link><span>아직 계정이 없나요? <Link href="/register">회원가입</Link></span></div>}
    </aside>
  </div>;
}
