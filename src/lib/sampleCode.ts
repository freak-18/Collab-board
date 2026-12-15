// Sample frontend code for demo
export const SAMPLE_FRONTEND_CODE = `import React, { useState } from 'react';

function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      console.log(data);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input name="name" type="text" placeholder="Your Name" 
        value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
      <input name="email" type="email" placeholder="Email" 
        value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
      <textarea name="message" placeholder="Message"
        value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} />
      <button type="submit">Send Message</button>
    </form>
  );
}

function LoginForm() {
  const handleLogin = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: e.target.username.value, password: e.target.password.value })
    });
    return res.json();
  };

  return (
    <form onSubmit={handleLogin}>
      <input name="username" type="text" placeholder="Username" />
      <input name="password" type="password" placeholder="Password" />
      <button type="submit">Login</button>
    </form>
  );
}

export default function App() {
  return (
    <div>
      <ContactForm />
      <LoginForm />
    </div>
  );
}`;
