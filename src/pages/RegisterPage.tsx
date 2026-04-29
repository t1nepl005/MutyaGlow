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
import { CheckCircle2 } from 'lucide-react';

const RegisterPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const { signUp, loading, user } = useAuthStore();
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

    if (!email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      await signUp(email.trim(), password);
      // If we reach here, Supabase auto-signs in after signup (email confirmation disabled)
      history.push('/tabs/home');
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Sign up failed. Please try again.';
      
      // If the error is our custom email verification message, show success UI
      if (message === 'Please check your email to verify your account.') {
        setIsSuccess(true);
      } else {
        setError(message);
      }
    }
  };

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <div className="flex flex-col items-center justify-center min-h-full px-6 py-12">
          {isSuccess ? (
            <div className="w-full max-w-sm flex flex-col items-center text-center animate-fade-in">
              <CheckCircle2 className="w-16 h-16 text-primary mb-6" strokeWidth={1.5} />
              <h1 className="font-serif text-3xl text-on-surface mb-4" style={{ fontWeight: 400 }}>
                Check Your Email
              </h1>
              <p className="text-on-surface-variant font-sans text-sm leading-relaxed mb-8">
                We've sent a verification link to <strong className="text-on-surface">{email}</strong>. Please click the link to activate your account.
              </p>
              <IonButton
                expand="block"
                className="w-full"
                onClick={() => history.push('/login')}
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
                Return to Login
              </IonButton>
            </div>
          ) : (
            <>
              <h1
                className="font-serif text-4xl text-on-surface mb-2"
                style={{ fontWeight: 400 }}
              >
                Create Account
              </h1>
              <p className="text-on-surface-variant mb-8 font-sans text-sm tracking-wide">
                Join MutyaGlow today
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
                    placeholder="At least 6 characters"
                    autocomplete="new-password"
                    className="font-sans"
                  />
                </IonItem>

                <IonItem className="login-input" lines="none">
                  <IonLabel position="stacked" className="text-xs uppercase tracking-widest font-sans">
                    Confirm Password
                  </IonLabel>
                  <IonInput
                    type="password"
                    value={confirmPassword}
                    onIonInput={(e) => setConfirmPassword(e.detail.value ?? '')}
                    placeholder="Re-enter your password"
                    autocomplete="new-password"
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
                  {loading ? <IonSpinner name="crescent" /> : 'Create Account'}
                </IonButton>
              </form>

              <p className="mt-8 text-sm text-on-surface-variant font-sans">
                Already have an account?{' '}
                <a
                  href="/login"
                  className="text-primary font-semibold hover:underline"
                  onClick={(e) => {
                    e.preventDefault();
                    history.push('/login');
                  }}
                >
                  Sign In
                </a>
              </p>
            </>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default RegisterPage;