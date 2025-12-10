import { createBrowserClient } from "@supabase/ssr";

/**
 * Supabase 브라우저 클라이언트 (Client Component용 - 공개 데이터)
 *
 * Supabase 공식 문서의 모범 사례를 따릅니다:
 * - @supabase/ssr의 createBrowserClient 사용
 * - 쿠키 기반 세션 관리 자동 처리
 * - 인증이 필요 없는 공개 데이터 접근용
 *
 * 참고:
 * - Clerk 인증이 필요한 경우: useClerkSupabaseClient() 사용
 * - RLS 정책이 'to anon'인 데이터만 접근 가능
 *
 * @example
 * ```tsx
 * 'use client';
 *
 * import { createClient } from '@/lib/supabase/client';
 *
 * export default function PublicDataComponent() {
 *   const supabase = createClient();
 *
 *   async function fetchPublicData() {
 *     const { data, error } = await supabase
 *       .from('public_posts')
 *       .select('*');
 *
 *     return data;
 *   }
 *
 *   return <div>...</div>;
 * }
 * ```
 */
export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing Supabase environment variables. Please check your .env file."
    );
  }

  // Supabase 공식 문서의 모범 사례: @supabase/ssr 사용
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
