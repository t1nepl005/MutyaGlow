import React, { useState } from 'react';
import {
  IonPage,
  IonContent,
  IonInput,
  IonButton,
  IonSpinner,
  IonItem,
  IonLabel,
} from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { useAuthStore } from '../stores/useAuthStore';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { signIn, loading, user } = useAuthStore();
  const history = useHistory();

  React.useEffect(() => {
    // Redirect if already authenticated
    if (user) {
      history.replace('/tabs/home');
    }
  }, [user, history]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    try {
      await signIn(email.trim(), password);
      history.push('/tabs/home');
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Sign in failed. Please try again.';
      setError(message);
    }
  };

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <div className="flex flex-col items-center justify-center min-h-full px-6 py-12">
          <h1
            className="font-serif text-4xl text-on-surface mb-2"
            style={{ fontWeight: 400 }}
          >
            Welcome Back
          </h1>
          <p className="text-on-surface-variant mb-8 font-sans text-sm tracking-wide">
            Sign in to your account
          </p>

          {error && (
            <div className="w-full max-w-sm mb-4 px-4 py-3 rounded-md bg-error-container text-on-error-container text-sm">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="w-full max-w-sm flex flex-col gap-5"
          >
            <IonItem className="login-input" lines="none">
              <IonLabel position="stacked" className="text-xs uppercase tracking-widest font-sans">
                Email
              </IonLabel>
              <IonInput
                type="email"
                value={email}
                onIonInput={(e) => setEmail(e.detail.value ?? '')}
                placeholder="you@example.com"
                autocomplete="email"
                className="font-sans"
              />
            </IonItem>

            <IonItem className="login-input" lines="none">
              <IonLabel position="stacked" className="text-xs uppercase tracking-widest font-sans">
                Password
              </IonLabel>
              <IonInput
                type="password"
                value={password}
                onIonInput={(e) => setPassword(e.detail.value ?? '')}
                placeholder="Enter your password"
                autocomplete="current-password"
                className="font-sans"
              />
            </IonItem>

            <IonButton
              expand="block"
              type="submit"
              disabled={loading}
              className="mt-4"
              style={{
                '--background': '#755848',
                '--background-hover': '#836959',
                '--color': '#ffffff',
                '--border-radius': '0.25rem',
                '--box-shadow': 'none',
                fontFamily: "'Manrope', system-ui, sans-serif",
                textTransform: 'uppercase' as const,
                letterSpacing: '0.1em',
                fontSize: '0.875rem',
                fontWeight: 600,
              }}
            >
              {loading ? <IonSpinner name="crescent" /> : 'Sign In'}
            </IonButton>
          </form>

          <p className="mt-8 text-sm text-on-surface-variant font-sans">
            Don&apos;t have an account?{' '}
            <a
              href="/register"
              className="text-primary font-semibold hover:underline"
              onClick={(e) => {
                e.preventDefault();
                history.push('/register');
              }}
            >
              Sign Up
            </a>
          </p>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default LoginPage;