"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, friendlyDate, Post } from "@/lib/api";

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => { api<Post>(`/posts/${id}`).then(setPost).catch((cause: Error) => setError(cause.message)).finally(() => setLoading(false)); }, [id]);

  if (loading) return <div className="container state-page"><span className="spinner" /><p>게시글을 불러오고 있어요.</p></div>;
  if (error || !post) return <div className="container state-page"><span className="state-icon">!</span><h2>게시글을 찾을 수 없어요</h2><p>{error || "삭제되었거나 주소가 잘못되었어요."}</p><Link className="button button-dark" href="/board">게시판으로 돌아가기</Link></div>;
  return <article className="container post-detail"><Link href="/board" className="back-link">← 게시판으로</Link><div className="detail-meta">{post.department && <span className="post-department">{post.department.name}</span>}<time>{friendlyDate(post.createdAt)}</time></div><h1>{post.title}</h1><p className="detail-author">작성자 · {post.author.name}</p><div className="detail-content">{post.content}</div><Link href="/board" className="button button-outline">목록으로</Link></article>;
}
