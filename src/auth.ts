import type { Session } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { supabase } from './supabase';

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(!supabase);
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((e, s) => {
      setSession(s);
      if (e === 'PASSWORD_RECOVERY') setRecovering(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return { session, ready, configured: !!supabase, recovering, doneRecovering: () => setRecovering(false) };
}

/** Supabase 오류 메시지를 한국어로 */
export function authErrorText(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return '이메일 또는 비밀번호가 맞지 않아요.';
  if (m.includes('already registered') || m.includes('already been registered')) return '이미 가입된 이메일이에요. 로그인해 주세요.';
  if (m.includes('password should be at least') || m.includes('password is too short')) return '비밀번호는 6자 이상이어야 해요.';
  if (m.includes('email not confirmed')) return '메일함에서 가입 확인 링크를 먼저 눌러주세요.';
  if (m.includes('invalid email') || m.includes('unable to validate email')) return '이메일 주소를 확인해 주세요.';
  if (m.includes('rate limit')) return '잠시 후 다시 시도해 주세요.';
  if (m.includes('provider is not enabled')) return '구글 로그인이 아직 설정되지 않았어요.';
  return '문제가 생겼어요. 잠시 후 다시 시도해 주세요.';
}
