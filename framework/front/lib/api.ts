export type Department = { id: number; name: string; description: string; icon: string; students: string };
export type Post = {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  author: { id: number; name: string };
  department?: { id: number; name: string };
};

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("sisa-token") : null;
  const headers = new Headers(options.headers);
  if (options.body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`/api${path}`, { ...options, headers, cache: "no-store" });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = Array.isArray(result.message) ? result.message.join(", ") : result.message;
    throw new Error(message || "요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.");
  }
  return result as T;
}

export function friendlyDate(value: string) {
  return new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric" }).format(new Date(value));
}
