import { createClient } from "@supabase/supabase-js";
import { auth } from "@clerk/nextjs/server";

/**
 * Clerk + Supabase 네이티브 통합 클라이언트 (Server Component/Server Action용)
 *
 * Supabase 공식 문서의 모범 사례를 따르되, Clerk 통합을 위해 accessToken 방식 사용:
 * - JWT 템플릿 불필요 (네이티브 통합 사용)
 * - Clerk 세션 토큰을 Supabase에 자동 전달
 * - auth().getToken()으로 현재 세션 토큰 사용
 * - Server Component와 Server Action에서 사용 가능
 *
 * 참고:
 * - 일반적인 Supabase Auth를 사용하는 경우: @supabase/ssr의 createServerClient 사용
 * - Clerk 통합의 경우: accessToken() 함수로 Clerk 토큰 전달 (현재 방식)
 * - Clerk Dashboard에서 Supabase 통합을 활성화해야 합니다
 * - Supabase Dashboard에서 Clerk를 Third-Party Auth로 추가해야 합니다
 * - RLS 정책에서 auth.jwt()->>'sub'로 Clerk user ID 확인 가능
 *
 * @example
 * ```tsx
 * // Server Component
 * import { createClerkSupabaseClient } from '@/lib/supabase/server';
 * import { auth } from '@clerk/nextjs/server';
 * import { redirect } from 'next/navigation';
 *
 * export default async function MyPage() {
 *   const { userId } = await auth();
 *
 *   if (!userId) {
 *     redirect('/sign-in');
 *   }
 *
 *   const supabase = createClerkSupabaseClient();
 *   const { data, error } = await supabase
 *     .from('tasks')
 *     .select('*');
 *
 *   if (error) {
 *     console.error('Error fetching data:', error);
 *     return <div>Error loading data</div>;
 *   }
 *
 *   return <div>{/* render data */}</div>;
 * }
 * ```
 *
 * @example
 * ```ts
 * // Server Action
 * 'use server';
 *
 * import { createClerkSupabaseClient } from '@/lib/supabase/server';
 * import { auth } from '@clerk/nextjs/server';
 *
 * export async function createTask(name: string) {
 *   const { userId } = await auth();
 *
 *   if (!userId) {
 *     throw new Error('Unauthorized');
 *   }
 *
 *   const supabase = createClerkSupabaseClient();
 *   const { data, error } = await supabase
 *     .from('tasks')
 *     .insert({ name, user_id: userId });
 *
 *   if (error) {
 *     throw new Error(`Failed to create task: ${error.message}`);
 *   }
 *
 *   return data;
 * }
 * ```
 */
export function createClerkSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "Missing Supabase environment variables. Please check your .env file."
    );
  }

  return createClient(supabaseUrl, supabaseKey, {
    async accessToken() {
      // Clerk 세션 토큰을 Supabase 요청에 자동으로 포함
      // null을 반환하면 인증되지 않은 요청으로 처리됨
      return (await auth()).getToken();
    },
  });
}
