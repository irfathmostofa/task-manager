import { useState } from 'react';
import { api, fieldErrors } from '../api.js';
import Button from './Button.jsx';

export default function AuthForm({ onAuthed }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setFormError('');
    try {
      const payload = mode === 'login'
        ? { email: form.email, password: form.password }
        : form;
      const data = await api(mode === 'login' ? '/login' : '/register', { method: 'POST', body: payload });
      onAuthed(data.token);
    } catch (err) {
      if (err.status === 422) setErrors(fieldErrors(err));
      else setFormError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={submit}>
        <h2 style={{ marginTop: 0 }}>{mode === 'login' ? 'Log in' : 'Create account'}</h2>
        {formError && <div className="error-banner">{formError}</div>}

        {mode === 'register' && (
          <div className="field">
            <label>Name</label>
            <input value={form.name} onChange={update('name')} />
            {errors.name && <div className="error-text">{errors.name}</div>}
          </div>
        )}

        <div className="field">
          <label>Email</label>
          <input type="email" value={form.email} onChange={update('email')} />
          {errors.email && <div className="error-text">{errors.email}</div>}
        </div>

        <div className="field">
          <label>Password</label>
          <input type="password" value={form.password} onChange={update('password')} />
          {errors.password && <div className="error-text">{errors.password}</div>}
        </div>

        {mode === 'register' && (
          <div className="field">
            <label>Confirm password</label>
            <input type="password" value={form.password_confirmation} onChange={update('password_confirmation')} />
          </div>
        )}

        <Button type="submit" variant="primary" size="lg" block loading={submitting}>
          {submitting ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
        </Button>

        <p style={{ textAlign: 'center', fontSize: '0.9rem', marginBottom: 0 }}>
          {mode === 'login' ? "No account? " : 'Already registered? '}
          <button
            type="button"
            style={{ border: 'none', padding: 0, background: 'none', color: 'var(--accent)', fontWeight: 500 }}
            onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErrors({}); }}
          >
            {mode === 'login' ? 'Register' : 'Log in'}
          </button>
        </p>
      </form>
    </div>
  );
}
