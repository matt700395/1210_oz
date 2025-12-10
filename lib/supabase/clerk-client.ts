"use client";

import { createClient } from "@supabase/supabase-js";
import { useAuth } from "@clerk/nextjs";
import { useMemo } from "react";

/**
 * Clerk + Supabase 네이티브 통합 클라이언트 (Client Component용)
 *
 * 2025년 4월부터 권장되는 방식:
 * - JWT 템플릿 불필요 (네이티브 통합 사용)
 * - Clerk 세션 토큰을 Supabase에 자동 전달
 * - useAuth().getToken()으로 현재 세션 토큰 사용
 * - React Hook으로 제공되어 Client Component에서 사용
 *
 * 참고:
 * - Clerk Dashboard에서 Supabase 통합을 활성화해야 합니다
 * - Supabase Dashboard에서 Clerk를 Third-Party Auth로 추가해야 합니다
 * - RLS 정책에서 auth.jwt()->>'sub'로 Clerk user ID 확인 가능
 *
 * @example
 * ```tsx
 * 'use client';
 *
 * import { useClerkSupabaseClient } from '@/lib/supabase/clerk-client';
 * import { useUser } from '@clerk/nextjs';
 *
 * export default function MyComponent() {
 *   const { isLoaded, user } = useUser();
 *   const supabase = useClerkSupabaseClient();
 *
 *   async function fetchData() {
 *     if (!isLoaded || !user) return;
 *
 *     const { data, error } = await supabase
 *       .from('tasks')
 *       .select('*');
 *
 *     if (error) {
 *       console.error('Error fetching data:', error);
 *       return;
 *     }
 *
 *     return data;
 *   }
 *
 *   return <div>...</div>;
 * }
 * ```
 */
export function useClerkSupabaseClient() {
  const { getToken } = useAuth();

  const supabase = useMemo(() => {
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
        return (await getToken()) ?? null;
      },
    });
  }, [getToken]);

  return supabase;
}
