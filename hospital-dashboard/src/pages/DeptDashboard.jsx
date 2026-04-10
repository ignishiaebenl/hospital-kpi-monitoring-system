import React, { useState } from 'react';
import { useHospitalData } from '../context/HospitalContext';
import { useNavigate } from 'react-router-dom';
import { Users, UserPlus, Briefcase, Bed, AlertCircle, LogOut, Send, Trash2, Plus, UserMinus } from 'lucide-react';

export default function DeptDashboard() {
  // 1. Notice we pull 'dischargePatient' instead of 'deletePatient'
  const { userRole, patients, addPatient, updatePatient, dischargePatient, doctors, addDoctor, updateDoctor, removeDoctor, beds, updateBedCapacity, addAlert, setUserRole } = useHospitalData();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('patients'); 
  const [alertMsg, setAlertMsg] = useState('');
  
  // Forms
  const [pName, setPName] = useState('');
  const [pWard, setPWard] = useState('Normal Ward');
  const [pCost, setPCost] = useState('');
  const [dName, setDName] = useState('');
  const [dExp, setDExp] = useState('');

  // 2. Filter to ONLY show 'Active' patients for this specific department
  const myPatients = patients.filter(p => p.dept === userRole && p.status === 'Active');
  const myDocs = doctors.filter(d => d.dept === userRole);
  const myBeds = beds[userRole] || { icu: 0, normal: 0, surgery: 0, occupied: 0 };

  const handleAdmit = (e) => {
    e.preventDefault();
    addPatient({ name: pName, dept: userRole, ward: pWard, condition: 'Stable', cost: parseInt(pCost), payType: "Cash" });
    setPName(''); setPCost('');
  };

  const handleAddDoctor = (e) => {
    e.preventDefault();
    addDoctor({ name: dName, dept: userRole, experience: parseInt(dExp), status: 'Available' });
    setDName(''); setDExp('');
  };

  const handleSendAlert = (e) => {
    e.preventDefault();
    if (alertMsg.trim() === '') return;
    addAlert(alertMsg, userRole);
    setAlertMsg(''); 
  };

  return (
    <div className="min-h-screen bg-[#1e1e2d] text-white flex flex-col font-sans">
      {/* Header Matches your screenshot */}
      <header className="bg-[#2b2b40] border-b border-gray-700 p-6 flex justify-between items-center shadow-lg">
        <div>
          <h1 className="text-3xl font-bold capitalize text-blue-400 tracking-wide">{userRole} Dept.</h1>
        </div>
        
        {/* Alert Box */}
        <form onSubmit={handleSendAlert} className="flex bg-[#1e1e2d] border border-red-500/50 rounded-lg overflow-hidden w-96 shadow-lg shadow-red-900/10">
          <div className="bg-red-500/20 p-3 border-r border-red-500/50 flex items-center justify-center">
            <AlertCircle className="text-red-500" size={18} />
          </div>
          <input type="text" placeholder="Type alert to Admin..." value={alertMsg} onChange={e => setAlertMsg(e.target.value)} className="flex-1 bg-transparent p-3 text-sm outline-none text-white placeholder-gray-500" />
          <button type="submit" className="bg-red-600 hover:bg-red-500 px-4 transition-colors"><Send size={16} /></button>
        </form>

        <button onClick={() => { setUserRole(null); navigate('/'); }} className="bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg border border-gray-600 flex items-center transition-all">
          <LogOut size={18} className="mr-2"/> Logout
        </button>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-[#232334] border-b border-gray-800 px-8 py-4 flex space-x-4">
        <NavButton active={activeTab === 'patients'} onClick={() => setActiveTab('patients')} icon={<Users size={18}/>} label="Patients" />
        <NavButton active={activeTab === 'doctors'} onClick={() => setActiveTab('doctors')} icon={<Briefcase size={18}/>} label="Doctors" />
        <NavButton active={activeTab === 'beds'} onClick={() => setActiveTab('beds')} icon={<Bed size={18}/>} label="Beds" />
      </div>

      <main className="flex-1 p-8 overflow-y-auto">
        
        {/* PATIENTS TAB */}
        {activeTab === 'patients' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Admit Form */}
            <div className="bg-[#2b2b40] p-6 rounded-xl border border-gray-700 h-fit shadow-lg">
              <h2 className="text-lg font-bold mb-6 text-blue-400 tracking-wide">Admit Patient</h2>
              <form onSubmit={handleAdmit} className="space-y-4">
                <input type="text" placeholder="Patient Name" value={pName} onChange={e => setPName(e.target.value)} className="w-full p-3 bg-[#1e1e2d] border border-gray-600 rounded-lg outline-none focus:border-blue-500 transition-colors" required />
                <select value={pWard} onChange={e => setPWard(e.target.value)} className="w-full p-3 bg-[#1e1e2d] border border-gray-600 rounded-lg outline-none focus:border-blue-500 transition-colors">
                  <option>Normal Ward</option><option>ICU Ward</option><option>Surgery Room</option>
                </select>
                <input type="number" placeholder="Fee ($)" value={pCost} onChange={e => setPCost(e.target.value)} className="w-full p-3 bg-[#1e1e2d] border border-gray-600 rounded-lg outline-none focus:border-blue-500 transition-colors" required />
                <button className="w-full bg-blue-600 py-3 rounded-lg font-bold hover:bg-blue-500 transition-colors shadow-lg shadow-blue-900/20">Admit</button>
              </form>
            </div>

            {/* Patient Registry */}
            <div className="lg:col-span-2 bg-[#2b2b40] p-6 rounded-xl border border-gray-700 shadow-lg">
              <h2 className="text-lg font-bold mb-6 tracking-wide">Patient Registry</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="text-gray-400 text-sm font-semibold border-b border-gray-700">
                    <tr><th className="pb-3">Name</th><th className="pb-3">Ward</th><th className="pb-3">Condition</th><th className="pb-3">Action</th></tr>
                  </thead>
                  <tbody>
                    {myPatients.length === 0 && <tr><td colSpan="4" className="py-6 text-center text-gray-500 italic">No active patients in this department.</td></tr>}
                    {myPatients.map(p => (
                      <tr key={p.id} className="border-b border-gray-800 hover:bg-[#1e1e2d]/50 transition-colors">
                        <td className="py-4 font-medium text-white">{p.name}</td>
                        <td className="py-4 text-gray-300">{p.ward}</td>
                        <td className="py-4">
                          <select className="bg-[#1e1e2d] text-sm p-2 rounded outline-none border border-gray-600 focus:border-blue-500" value={p.condition} onChange={(e) => updatePatient(p.id, { condition: e.target.value })}>
                            <option>Stable</option><option>Critical</option><option>Observation</option>
                          </select>
                        </td>
                        <td className="py-4">
                          {/* 3. Changed from Trash to a Discharge Button */}
                          <button 
                            onClick={() => dischargePatient(p.id, userRole)} 
                            className="flex items-center text-orange-400 bg-orange-900/20 px-3 py-2 rounded-lg text-xs font-bold hover:bg-orange-900/40 border border-orange-900/30 transition-all"
                          >
                            <UserMinus size={14} className="mr-2" /> Discharge
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* DOCTORS TAB */}
        {activeTab === 'doctors' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-[#2b2b40] p-6 rounded-xl border border-gray-700 h-fit shadow-lg">
              <h2 className="text-lg font-bold mb-6 flex items-center text-blue-400"><Plus className="mr-2"/> Hire Doctor</h2>
              <form onSubmit={handleAddDoctor} className="space-y-4">
                <input type="text" placeholder="Dr. Name" value={dName} onChange={e => setDName(e.target.value)} className="w-full p-3 bg-[#1e1e2d] border border-gray-600 rounded-lg outline-none" required />
                <input type="number" placeholder="Years of Experience" value={dExp} onChange={e => setDExp(e.target.value)} className="w-full p-3 bg-[#1e1e2d] border border-gray-600 rounded-lg outline-none" required />
                <button type="submit" className="w-full bg-blue-600 py-3 rounded-lg font-bold hover:bg-blue-500">Add to Roster</button>
              </form>
            </div>

            <div className="lg:col-span-2 bg-[#2b2b40] p-6 rounded-xl border border-gray-700 shadow-lg">
              <h2 className="text-lg font-bold mb-6 text-blue-400">Department Doctors</h2>
              <div className="space-y-4">
                {myDocs.length === 0 && <p className="text-gray-500 italic">No doctors assigned.</p>}
                {myDocs.map(d => (
                  <div key={d.id} className="flex justify-between items-center p-4 bg-[#1e1e2d] rounded-xl border border-gray-700">
                    <div><h3 className="font-bold text-lg">{d.name}</h3><p className="text-sm text-gray-400">{d.experience} Years Exp.</p></div>
                    <div className="flex items-center space-x-4">
                      <button onClick={() => updateDoctor(d.id, d.status === 'Available' ? 'Busy' : 'Available')} className={`px-4 py-2 rounded-lg text-sm font-bold w-28 ${d.status === 'Available' ? 'bg-green-600/20 text-green-400 border border-green-600/30' : 'bg-yellow-600/20 text-yellow-400 border border-yellow-600/30'}`}>
                        {d.status}
                      </button>
                      <button onClick={() => removeDoctor(d.id)} className="text-red-400 hover:text-red-300 p-2"><Trash2 size={18}/></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* BEDS TAB */}
        {activeTab === 'beds' && (
          <div className="bg-[#2b2b40] p-6 rounded-xl border border-gray-700 shadow-lg">
            <h2 className="text-lg font-bold mb-6 text-blue-400">Manage Bed Capacity</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <BedEditor label="ICU Beds" val={myBeds.icu} onChange={(val) => updateBedCapacity(userRole, 'icu', val)} color="blue" />
              <BedEditor label="Normal Beds" val={myBeds.normal} onChange={(val) => updateBedCapacity(userRole, 'normal', val)} color="green" />
              <BedEditor label="Surgery Beds" val={myBeds.surgery} onChange={(val) => updateBedCapacity(userRole, 'surgery', val)} color="purple" />
            </div>
            <div className="bg-[#1e1e2d] p-6 rounded-xl border border-gray-700 text-center">
              <div className="text-red-400 font-bold text-xl mb-2">Currently Occupied: {myBeds.occupied} Beds</div>
              <p className="text-sm text-gray-500">Occupancy increases automatically when a patient is admitted and decreases when discharged.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// Sub-components
function NavButton({ active, onClick, icon, label }) {
  return <button onClick={onClick} className={`flex items-center px-4 py-2 rounded-lg font-semibold transition-all ${active ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:bg-[#2b2b40]'}`}><span className="mr-2">{icon}</span> {label}</button>;
}

function BedEditor({ label, val, onChange, color }) {
  return (
    <div className="p-6 rounded-xl border border-gray-700 bg-[#1e1e2d] flex flex-col items-center">
      <div className="text-sm font-bold uppercase text-gray-400 mb-4">{label}</div>
      <input 
        type="number" 
        value={val} 
        onChange={(e) => onChange(e.target.value)}
        className="w-24 text-center bg-[#2b2b40] text-3xl font-bold p-3 rounded-xl outline-none border border-gray-600 focus:border-blue-500 transition-colors"
      />
    </div>
  );
}