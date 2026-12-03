import { useState } from 'react';
import { authErrorText } from '../auth';
import { supabase } from '../supabase';

type Mode = 'login' | 'signup';

export function Login() {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  if (!supabase) return null;
  const sb = supabase;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(''); setInfo('');
    if (mode === 'login') {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) setError(authErrorText(error.message));
    } else {
      const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
      if (error) setError(authErrorText(error.message));
      else if (!data.session) setInfo('가입 확인 메일을 보냈어요. 메일함에서 링크를 누르면 바로 시작할 수 있어요.');
    }
    setBusy(false);
  };

  const google = async () => {
    setError('');
    const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } });
    if (error) setError(authErrorText(error.message));
  };

  const reset = async () => {
    if (!email) { setError('비밀번호를 찾을 이메일을 먼저 입력해 주세요.'); return; }
    setError('');
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
    if (error) setError(authErrorText(error.message));
    else setInfo('비밀번호를 다시 정하는 메일을 보냈어요.');
  };

  return (
    <main className="login">
      <div className="login-card">
        <img src="/icon.svg" alt="" width={56} height={56} />
        <h1>하루판</h1>
        <p className="login-sub">일정과 할 일을 한 곳에서</p>

        <div className="segmented login-tabs" role="group" aria-label="로그인 또는 회원가입">
          <button aria-pressed={mode === 'login'} onClick={() => { setMode('login'); setError(''); setInfo(''); }}>로그인</button>
          <button aria-pressed={mode === 'signup'} onClick={() => { setMode('signup'); setError(''); setInfo(''); }}>회원가입</button>
        </div>

        <form onSubmit={submit} className="fields">
          <label className="field"><span>이메일</span>
            <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="field"><span>비밀번호{mode === 'signup' && ' (6자 이상)'}</span>
            <input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={6}
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          {info && <p className="form-info" role="status">{info}</p>}
          <button type="submit" className="primary-btn wide" disabled={busy}>
            {busy ? '잠시만요…' : mode === 'login' ? '로그인' : '가입하기'}
          </button>
        </form>

        <div className="divider"><span>또는</span></div>
        <button className="google-btn" onClick={google}>
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.3 5.7c4.3-3.9 7-9.8 7-17.1z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.3-5.7c-2.2 1.5-5 2.3-8.6 2.3-6.2 0-11.5-4.1-13.4-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>
          구글로 계속하기
        </button>
        {mode === 'login' && <button className="link-btn" onClick={reset}>비밀번호를 잊으셨나요?</button>}
      </div>
    </main>
  );
}

/** 비밀번호 재설정 메일의 링크로 들어왔을 때 */
export function NewPassword({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (!supabase) return null;
  const sb = supabase;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError('');
    const { error } = await sb.auth.updateUser({ password });
    setBusy(false);
    if (error) setError(authErrorText(error.message)); else onDone();
  };
  return (
    <main className="login">
      <div className="login-card">
        <h1>새 비밀번호</h1>
        <form onSubmit={submit} className="fields">
          <label className="field"><span>새 비밀번호 (6자 이상)</span>
            <input type="password" autoComplete="new-password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="primary-btn wide" disabled={busy}>{busy ? '잠시만요…' : '저장하고 시작하기'}</button>
        </form>
      </div>
    </main>
  );
}
