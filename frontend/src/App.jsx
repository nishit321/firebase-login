import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from './firebase';
import './App.css'; // Import the CSS file

export default function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');
  const [userJson, setUserJson] = useState(null);

  const login = async (e) => {
    e.preventDefault();
    setStatus('Signing in...');
    setUserJson(null);

    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const idToken = await cred.user.getIdToken();

      const res = await fetch(`${import.meta.env.VITE_API_BASE}/api/user`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${idToken}`,
          Accept: 'application/json',
        },
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`API ${res.status}: ${errText}`);
      }

      const data = await res.json();
      setUserJson(data);
      setStatus('Success!');
    } catch (err) {
      setStatus(err.message);
    }
  };

  return (
    <div className="app-container">
      <h2 className="app-title">Firebase Auth</h2>

      <form onSubmit={login} className="auth-form">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="auth-input"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="auth-input"
        />

        <button type="submit" className="auth-button">
          Login & Call /api/user
        </button>
      </form>

      <p className="status-text">
        <strong>Status:</strong> {status}
      </p>

      {userJson && (
        <pre className="user-json">
          {JSON.stringify(userJson, null, 2)}
        </pre>
      )}
    </div>
  );
}
