import React, { useState } from 'react';
import { useHospitalData } from '../context/HospitalContext';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, Bed, AlertTriangle, Activity, LayoutGrid, UserCircle, LogOut, Briefcase, CheckCircle, Clock, ClipboardList } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const { patients, doctors, beds, alerts, resolveAlert, setUserRole } = useHospitalData();
  const navigate = useNavigate();
  
  // Navigation State
  const [activeView, setActiveView] = useState('dashboard'); 
  const [patientFilter, setPatientFilter] = useState('All'); 

  // --- Dynamic Data Calculations ---
  const activePatients = patients.filter(p => p.status === 'Active');
  const dischargedPatients = patients.filter(p => p.status === 'Discharged');
  
  const totalBeds = Object.values(beds).reduce((acc, b) => acc + (b.icu + b.normal + b.surgery), 0);
  const occupiedBeds = Object.values(beds).reduce((acc, b) => acc + b.occupied, 0);
  const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;
  const availableDocs = doctors.filter(d => d.status === 'Available').length;
  const emergencyCases = activePatients.filter(p => p.condition === 'Critical').length;

  // Flow Chart Data
  const flowData = [
    { name: 'mon', patients: Math.max(0, activePatients.length - 12) },
    { name: 'Tue', patients: Math.max(0, activePatients.length - 12) }, 
    { name: 'Wed', patients: Math.max(0, activePatients.length - 8) }, 
    { name: 'Thu', patients: Math.max(0, activePatients.length - 5) }, 
    { name: 'Fri', patients: Math.max(0, activePatients.length - 2) },
    { name: 'sat', patients: Math.max(0, activePatients.length - 2) }, 
      
    { name: 'Sun', patients: activePatients.length }
  ];

  const deptData = Object.keys(beds).map(key => ({ name: key, patients: beds[key].occupied }));
  
  // Filter for the new Registry Tab
  const filteredPatients = patientFilter === 'All' ? patients : patients.filter(p => p.status === patientFilter);

  // Donut Chart Data Calculation
  const conditionCounts = { Stable: 0, Critical: 0, Observation: 0 };
  activePatients.forEach(p => {
    if (p.condition === 'Stable') conditionCounts.Stable++;
    else if (p.condition === 'Critical') conditionCounts.Critical++;
    else conditionCounts.Observation++; 
  });
  
  const pieData = [
    { name: 'Stable', value: conditionCounts.Stable || 1, color: '#10b981' }, 
    { name: 'Critical', value: conditionCounts.Critical || 1, color: '#ef4444' }, 
    { name: 'Observation', value: conditionCounts.Observation || 1, color: '#f59e0b' } 
  ];

  const handleLogout = () => {
    setUserRole(null);
    localStorage.removeItem('userRole');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#151923] text-white flex font-sans">
      
      {/* SIDE NAVIGATION */}
      <aside className="w-64 bg-[#1a1e29] border-r border-gray-800 flex flex-col shrink-0">
        <div className="p-6 flex items-center text-blue-400 text-xl font-bold border-b border-gray-800">
          <Activity className="mr-3" /> Hospital KPI
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <SidebarBtn active={activeView === 'dashboard'} onClick={() => setActiveView('dashboard')} icon={<HomeIcon size={20}/>} label="Dashboard" />
          <SidebarBtn active={activeView === 'patients'} onClick={() => setActiveView('patients')} icon={<LayoutGrid size={20}/>} label="Patient Module" />
          {/* NEW PATIENT REGISTRY BUTTON */}
          <SidebarBtn active={activeView === 'registry'} onClick={() => setActiveView('registry')} icon={<ClipboardList size={20}/>} label="Patient Registry" />
          <SidebarBtn active={activeView === 'doctors'} onClick={() => setActiveView('doctors')} icon={<Briefcase size={20}/>} label="Doctor Availability" />
          <SidebarBtn active={activeView === 'alerts'} onClick={() => setActiveView('alerts')} icon={<AlertTriangle size={20}/>} label="Alert Management" />
        </nav>
        <div className="p-4 border-t border-gray-800">
          <button onClick={handleLogout} className="flex items-center text-gray-400 hover:text-red-400 transition-colors w-full p-2">
            <LogOut size={18} className="mr-3"/> Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Top Header */}
        <header className="h-16 border-b border-gray-800 bg-[#1a1e29] flex justify-between items-center px-8 shrink-0 shadow-sm z-10">
          <h1 className="text-xl font-bold tracking-wide">Hospital KPI Monitoring System</h1>
          <div className="flex items-center space-x-6 text-sm">
            <div className="flex items-center text-gray-400"><span className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></span> Live Updates</div>
            <div className="flex items-center border-l border-gray-700 pl-6 cursor-pointer group">
              <UserCircle size={28} className="text-blue-400 mr-2 group-hover:text-blue-300 transition-colors" />
              <div>
                <p className="font-bold leading-none text-white group-hover:text-gray-200 transition-colors">System Admin</p>
                <p className="text-xs text-gray-400">Master Control</p>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <div className="p-8 overflow-y-auto flex-1">
          
          {/* ========================================= */}
          {/* MODULE 1: DASHBOARD OVERVIEW */}
          {/* ========================================= */}
          {activeView === 'dashboard' && (
            <div className="space-y-6 max-w-7xl animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <MetricCard icon={<Users/>} title="Patients Today" value={activePatients.length} subtitle="↗ 5.2% vs last day" subColor="text-green-400" />
                <MetricCard icon={<Bed/>} title="Beds Occupied" value={`${occupancyRate}%`} subtitle={`■ ${occupiedBeds} / ${totalBeds} Occupied`} subColor="text-blue-400" />
                <MetricCard icon={<Activity/>} title="Doctors Available" value={availableDocs} subtitle="↗ 2 since last update" subColor="text-green-400" />
                <MetricCard icon={<AlertTriangle/>} title="Emergency Cases" value={emergencyCases} subtitle="↘ 3 in 1 hour" subColor="text-red-400" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-[#1e2230] p-6 rounded-xl border border-gray-800 shadow-lg">
                    <h3 className="font-bold text-lg mb-4 text-white flex items-center justify-between">Alerts</h3>
                    <div className="space-y-3">
                      {alerts.length === 0 ? <p className="text-gray-500 text-sm">No active alerts.</p> : 
                        alerts.slice(0,2).map(a => (
                          <div key={a.id} className="flex items-center text-yellow-500 text-sm">
                            <AlertTriangle size={16} className="mr-3 shrink-0" />
                            <span className="mr-2 pr-2">{a.message}</span> 
                          </div>
                        ))
                      }
                    </div>
                  </div>

                  <div className="bg-[#1e2230] p-6 rounded-xl border border-gray-800 shadow-lg h-80">
                    <h3 className="font-bold text-lg mb-6 text-white">Patient Flow (Last 7 Days)</h3>
                    <ResponsiveContainer width="100%" height="80%">
                      <LineChart data={flowData}>
                        <XAxis dataKey="name" stroke="#4b5563" axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{backgroundColor: '#151923', border: '1px solid #374151', borderRadius: '8px'}} />
                        <Line type="monotone" dataKey="patients" stroke="#3b82f6" strokeWidth={4} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#1e2230' }} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-[#1e2230] p-6 rounded-xl border border-gray-800 shadow-lg">
                  <h3 className="font-bold text-lg mb-6 text-white">Department Stats</h3>
                  <div className="space-y-6">
                    {deptData.map((dept, index) => {
                      const colors = ['bg-teal-400', 'bg-blue-500', 'bg-yellow-400', 'bg-purple-500', 'bg-pink-500', 'bg-red-400'];
                      const barColor = colors[index % colors.length];
                      const maxPatients = Math.max(...deptData.map(d => d.patients), 20);
                      const percent = Math.min(100, (dept.patients / maxPatients) * 100);
                      
                      return (
                        <div key={dept.name} className="flex items-center justify-between">
                          <div className="w-24 text-sm text-gray-400 capitalize flex items-center">
                            <span className={`w-2 h-2 rounded-full ${barColor} mr-2`}></span>{dept.name}
                          </div>
                          <div className="flex-1 mx-4 h-2 bg-[#252b3b] rounded-full overflow-hidden">
                            <div className={`h-full ${barColor} rounded-full`} style={{ width: `${percent}%` }}></div>
                          </div>
                          <div className="text-sm text-gray-400 w-16 text-right">{dept.patients} Patients</div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================= */}
          {/* MODULE 2: PATIENT MODULE (Analytics) */}
          {/* ========================================= */}
          {activeView === 'patients' && (
            <div className="space-y-6 max-w-7xl animate-fade-in">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-white tracking-wide">Patient Flow & Condition Analytics</h2>
                <p className="text-gray-400 text-sm mt-1">Real-time tracking of patient status and discharges</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-[#1e2230] rounded-xl border border-gray-800 shadow-lg overflow-hidden">
                  <div className="p-6 border-b border-gray-800">
                    <h3 className="font-bold text-lg flex items-center"><Users className="mr-2 text-blue-400"/> Active Patients</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-[#1a1e29] text-xs uppercase text-gray-500 font-bold border-b border-gray-800">
                        <tr><th className="p-4 pl-6">Patient</th><th className="p-4">Ward</th><th className="p-4">Condition</th></tr>
                      </thead>
                      <tbody className="divide-y divide-gray-800 text-sm">
                        {activePatients.length === 0 && <tr><td colSpan="3" className="p-8 text-center text-gray-500 italic">No active patients right now.</td></tr>}
                        {activePatients.map((p, index) => (
                          <tr key={p.id} className={`hover:bg-[#252b3b] transition-colors ${index % 2 === 0 ? 'bg-[#1e2230]' : 'bg-[#1a1e29]/30'}`}>
                            <td className="p-4 pl-6 font-semibold text-white">{p.name}</td>
                            <td className="p-4 text-gray-400 capitalize">{p.dept}</td>
                            <td className="p-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                                p.condition === 'Critical' ? 'bg-red-900/20 text-red-400 border-red-900/50' : 
                                p.condition === 'Stable' ? 'bg-green-900/20 text-green-400 border-green-900/50' : 
                                'bg-yellow-900/20 text-yellow-400 border-yellow-900/50'
                              }`}>
                                {p.condition}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="bg-[#1e2230] p-6 rounded-xl border border-gray-800 shadow-lg flex flex-col">
                  <h3 className="font-bold text-lg flex items-center mb-6"><Activity className="mr-2 text-green-400"/> Health Stability</h3>
                  <div className="flex-1 relative min-h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={5} dataKey="value" stroke="none">
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{backgroundColor: '#151923', border: '1px solid #374151', borderRadius: '8px'}} itemStyle={{color: '#fff'}}/>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-4xl font-bold text-white">{activePatients.length}</span>
                    </div>
                  </div>
                  <div className="flex justify-center space-x-6 mt-4">
                    {pieData.map(entry => (
                      <div key={entry.name} className="flex items-center text-xs text-gray-400">
                        <span className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: entry.color }}></span>
                        {entry.name}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="bg-[#1e2230] p-6 rounded-xl border border-gray-800 shadow-lg">
                 <h3 className="font-bold text-lg mb-6 flex items-center text-pink-400"><LogOut className="mr-2" size={20}/> Recent Discharges</h3>
                 {dischargedPatients.length === 0 ? (
                    <p className="text-gray-500 text-sm italic py-4 text-center">No recent discharges found in history.</p>
                 ) : (
                   <div className="flex space-x-4 overflow-x-auto pb-4 scrollbar-hide">
                      {[...dischargedPatients].reverse().map((p, i) => (
                        <div key={p.id} className="min-w-[220px] bg-[#1a1e29] p-5 rounded-lg border border-gray-700 shrink-0 hover:border-gray-500 transition-colors">
                          <div className="font-bold text-white mb-1 text-lg">{p.name}</div>
                          <div className="text-xs text-gray-400 capitalize">{p.dept} • {p.dischargeDate || 'Recently'}</div>
                        </div>
                      ))}
                   </div>
                 )}
                 <div className="mt-2 w-full h-1 bg-gray-800 rounded-full relative overflow-hidden">
                    <div className="absolute top-0 left-0 h-full bg-gray-500 w-3/4 rounded-full"></div>
                 </div>
              </div>
            </div>
          )}

          {/* ========================================= */}
          {/* MODULE 3: NEW PATIENT REGISTRY (Financial & History Ledger) */}
          {/* ========================================= */}
          {activeView === 'registry' && (
            <div className="bg-[#1e2230] rounded-xl border border-gray-800 shadow-lg overflow-hidden animate-fade-in max-w-6xl">
              <div className="p-6 border-b border-gray-800 flex justify-between items-center bg-[#1a1e29]">
                <h3 className="font-bold text-xl flex items-center"><ClipboardList className="mr-3 text-blue-400"/> Financial & Patient Registry</h3>
                <select value={patientFilter} onChange={(e) => setPatientFilter(e.target.value)} className="bg-[#151923] border border-gray-700 text-white p-2 rounded outline-none text-sm font-semibold focus:border-blue-500">
                  <option value="All">All Records</option>
                  <option value="Active">Currently Admitted</option>
                  <option value="Discharged">Discharged History</option>
                </select>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-[#1a1e29] text-xs uppercase text-gray-500 font-bold border-b border-gray-800">
                    <tr>
                      <th className="p-4 pl-6">Patient Name</th>
                      <th className="p-4">Department / Ward</th>
                      <th className="p-4">Admission Fee</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right pr-6">Timeline Log</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800 text-sm">
                    {filteredPatients.length === 0 && <tr><td colSpan="5" className="p-8 text-center text-gray-500 italic">No patient records found in this category.</td></tr>}
                    {filteredPatients.map((p, index) => (
                      <tr key={p.id} className={`hover:bg-[#252b3b] transition-colors ${index % 2 === 0 ? 'bg-[#1e2230]' : 'bg-[#1a1e29]/30'}`}>
                        <td className="p-4 pl-6 font-bold text-white">{p.name}</td>
                        <td className="p-4 text-gray-400 capitalize">{p.dept} <span className="text-xs ml-2 opacity-50">({p.ward})</span></td>
                        <td className="p-4 text-green-400 font-mono font-bold">${p.cost || 0}</td>
                        <td className="p-4">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase border ${p.status === 'Active' ? 'bg-blue-900/20 text-blue-400 border-blue-900/50' : 'bg-gray-800 text-gray-400 border-gray-700'}`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="p-4 text-right pr-6 text-xs text-gray-500">
                          {p.status === 'Active' ? `Admitted: ${p.admitDate || 'Recently'}` : `Discharged: ${p.dischargeDate || 'Recently'}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ========================================= */}
          {/* MODULE 4: DOCTOR AVAILABILITY */}
          {/* ========================================= */}
          {activeView === 'doctors' && (
            <div className="bg-[#1e2230] rounded-xl border border-gray-800 shadow-lg p-6 animate-fade-in max-w-5xl">
              <h3 className="font-bold text-xl flex items-center mb-6 border-b border-gray-800 pb-4"><Briefcase className="mr-3 text-blue-400"/> Department Doctors Directory</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {doctors.map(d => (
                  <div key={d.id} className="bg-[#1a1e29] border border-gray-700 p-5 rounded-xl hover:border-gray-500 transition-colors">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-bold text-lg">{d.name}</h4>
                        <span className="text-xs text-blue-400 font-bold uppercase tracking-wider">{d.dept}</span>
                      </div>
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${d.status === 'Available' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-500'}`}>
                        {d.status}
                      </span>
                    </div>
                    <div className="flex items-center text-gray-400 text-sm mt-4 pt-4 border-t border-gray-800">
                      <Clock size={14} className="mr-2" /> {d.experience} Years Experience
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================= */}
          {/* MODULE 5: ALERT MANAGEMENT */}
          {/* ========================================= */}
          {activeView === 'alerts' && (
            <div className="bg-[#1e2230] rounded-xl border border-gray-800 shadow-lg p-6 animate-fade-in max-w-4xl">
              <h3 className="font-bold text-xl flex items-center mb-6 border-b border-gray-800 pb-4"><AlertTriangle className="mr-3 text-red-400"/> Hospital Alert Management</h3>
              <div className="space-y-4">
                {alerts.length === 0 ? (
                  <div className="p-8 text-center text-gray-500 border border-dashed border-gray-700 rounded-xl bg-[#1a1e29]">
                    <CheckCircle size={32} className="mx-auto mb-3 text-green-900/50" />
                    All hospital operations are normal. No active alerts.
                  </div>
                ) : (
                  alerts.map(a => (
                    <div key={a.id} className="flex flex-col md:flex-row justify-between items-start md:items-center p-5 bg-[#1a1e29] border-l-4 border-yellow-500 rounded-r-xl border-t border-r border-b border-gray-800">
                      <div className="mb-4 md:mb-0">
                        <div className="flex items-center mb-1">
                          <span className="uppercase font-bold text-[10px] text-yellow-500 bg-yellow-500/10 px-2 py-1 rounded mr-3 tracking-wider">{a.dept}</span>
                          <span className="text-xs text-gray-500">{a.time}</span>
                        </div>
                        <div className="font-semibold text-white mt-1">{a.message}</div>
                      </div>
                      <button onClick={() => resolveAlert(a.id)} className="flex items-center bg-gray-800 hover:bg-green-600 hover:text-white text-gray-300 px-4 py-2 rounded-lg font-bold transition-all border border-gray-700 hover:border-green-500 shrink-0">
                        <CheckCircle size={16} className="mr-2"/> Resolve Issue
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

// Custom Icons & Buttons
function HomeIcon(props) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
}

function SidebarBtn({ active, onClick, icon, label }) {
  return (
    <button onClick={onClick} className={`w-full flex items-center p-3 rounded-xl transition-all ${active ? 'bg-[#252b3b] text-blue-400 font-semibold' : 'text-gray-400 hover:bg-[#252b3b] hover:text-white font-medium'}`}>
      <span className="mr-3">{icon}</span> {label}
    </button>
  );
}

function MetricCard({ icon, title, value, subtitle, subColor }) {
  return (
    <div className="bg-[#1e2230] p-6 rounded-xl border border-gray-800 shadow-lg relative overflow-hidden group hover:border-gray-600 transition-colors">
      <div className="flex items-center text-gray-400 mb-4">
        <span className="mr-2">{icon}</span>
        <span className="text-sm font-medium">{title}</span>
      </div>
      <div className="text-4xl font-bold text-white mb-2">{value}</div>
      <div className={`text-xs ${subColor}`}>{subtitle}</div>
    </div>
  );
}