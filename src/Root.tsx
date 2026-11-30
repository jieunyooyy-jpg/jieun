import App from './App';
import { useSession } from './auth';
import { Login, NewPassword } from './components/Login';
import { supabase } from './supabase';

export default function Root() {
  const { session, ready, configured, recovering, doneRecovering } = useSession();
  if (!ready) return <div className="splash" aria-busy="true">하루판</div>;
  if (!configured) return <App userId={null} />;
  if (!session) return <Login />;
  if (recovering) return <NewPassword onDone={doneRecovering} />;
  return (
    <App
      key={session.user.id}
      userId={session.user.id}
      email={session.user.email ?? undefined}
      onSignOut={() => { supabase?.auth.signOut(); }}
    />
  );
}
