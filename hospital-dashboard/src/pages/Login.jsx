import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHospitalData } from '../context/HospitalContext';
import { Activity } from 'lucide-react';

export default function Login() {
  const [loginType, setLoginType] = useState('admin');
  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');
  const { setUserRole } = useHospitalData();
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    const depts = ['cardiology', 'neurology', 'gastroenterology', 'dermatology', 'orthopeadics', 'emergency'];
    
    if (loginType === 'admin') {
      if (user === 'admin' && password === '123') {
        setUserRole('admin'); navigate('/admin');
      } else { alert("Wrong Admin Credentials"); }
    } else {
      if (depts.includes(user.toLowerCase()) && password === '143') {
        setUserRole(user.toLowerCase()); navigate('/department');
      } else { alert("Invalid Dept Name or Password (143)"); }
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#1e1e2d] text-white">
      <div className="flex items-center mb-8 text-blue-500"><Activity size={40} className="mr-3" /><h1 className="text-3xl font-bold text-white">Hospital KPI System</h1></div>
      <div className="bg-[#2b2b40] p-8 rounded-xl shadow-2xl w-96 border border-gray-700">
        <div className="flex mb-6 space-x-2 bg-gray-800 p-1 rounded-lg">
          <button className={`flex-1 py-2 rounded-md font-semibold ${loginType === 'admin' ? 'bg-blue-600 text-white' : 'text-gray-400'}`} onClick={() => setLoginType('admin')}>Admin</button>
          <button className={`flex-1 py-2 rounded-md font-semibold ${loginType === 'dept' ? 'bg-blue-600 text-white' : 'text-gray-400'}`} onClick={() => setLoginType('dept')}>Department</button>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <input type="text" placeholder={loginType === 'admin' ? "Admin Username" : "Dept Name username"} value={user} onChange={e => setUser(e.target.value)} className="w-full p-3 bg-[#1e1e2d] rounded border border-gray-600 text-white outline-none focus:border-blue-500" required />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3 bg-[#1e1e2d] rounded border border-gray-600 text-white outline-none focus:border-blue-500" required />
          <button type="submit" className="w-full bg-blue-600 py-3 rounded font-bold hover:bg-blue-500 mt-4 shadow-lg shadow-blue-900/40 transition-all active:scale-95">Secure Access</button>
        </form>
      </div>
    </div>
  );
}