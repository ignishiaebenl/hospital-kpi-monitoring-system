import React, { createContext, useState, useContext, useEffect } from 'react';

const HospitalContext = createContext();

export const HospitalProvider = ({ children }) => {
  const loadData = (key, defaultData) => {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : defaultData;
  };

  const [userRole, setUserRole] = useState(loadData('userRole', null));
  const [patients, setPatients] = useState(loadData('patients', []));
  const [doctors, setDoctors] = useState(loadData('doctors', [
    { id: 1, name: "Dr. Smith", dept: "cardiology", status: "Available", experience: 8 },
    { id: 2, name: "Dr. Sarah", dept: "neurology", status: "Busy", experience: 6 },
    { id: 3, name: "Dr. Lee", dept: "emergency", status: "Available", experience: 12 }
  ]));
  const [beds, setBeds] = useState(loadData('beds', {
    cardiology: { icu: 10, normal: 20, surgery: 5, occupied: 0 },
    neurology: { icu: 8, normal: 15, surgery: 3, occupied: 0 },
    gastroenterology: { icu: 5, normal: 10, surgery: 2, occupied: 0 },
    dermatology: { icu: 2, normal: 8, surgery: 1, occupied: 0 },
    orthopeadics: { icu: 12, normal: 25, surgery: 8, occupied: 0 },
    emergency: { icu: 15, normal: 10, surgery: 5, occupied: 0 }
  }));
  const [alerts, setAlerts] = useState(loadData('alerts', []));

  useEffect(() => { localStorage.setItem('userRole', JSON.stringify(userRole)); }, [userRole]);
  useEffect(() => { localStorage.setItem('patients', JSON.stringify(patients)); }, [patients]);
  useEffect(() => { localStorage.setItem('doctors', JSON.stringify(doctors)); }, [doctors]);
  useEffect(() => { localStorage.setItem('beds', JSON.stringify(beds)); }, [beds]);
  useEffect(() => { localStorage.setItem('alerts', JSON.stringify(alerts)); }, [alerts]);

  // --- Patient Logic ---
  const addPatient = (p) => {
    setPatients(prev => [{ ...p, id: Date.now(), status: 'Active', admitDate: new Date().toLocaleString() }, ...prev]);
    setBeds(prev => ({ ...prev, [p.dept]: { ...prev[p.dept], occupied: prev[p.dept].occupied + 1 } }));
  };
  
  const updatePatient = (id, updatedData) => setPatients(prev => prev.map(p => p.id === id ? { ...p, ...updatedData } : p));
  
  // NEW: Discharges instead of Deleting to keep history
  const dischargePatient = (id, dept) => {
    setPatients(prev => prev.map(p => p.id === id ? { ...p, status: 'Discharged', dischargeDate: new Date().toLocaleString() } : p));
    setBeds(prev => ({ ...prev, [dept]: { ...prev[dept], occupied: Math.max(0, prev[dept].occupied - 1) } }));
  };

  const addDoctor = (doc) => setDoctors(prev => [...prev, { ...doc, id: Date.now() }]);
  const updateDoctor = (id, status) => setDoctors(prev => prev.map(d => d.id === id ? { ...d, status } : d));
  const removeDoctor = (id) => setDoctors(prev => prev.filter(d => d.id !== id));

  const updateBedCapacity = (dept, bedType, newTotal) => setBeds(prev => ({ ...prev, [dept]: { ...prev[dept], [bedType]: parseInt(newTotal) || 0 } }));

  const addAlert = (message, dept) => setAlerts(prev => [{ id: Date.now(), message, dept, time: new Date().toLocaleTimeString() }, ...prev]);
  const resolveAlert = (id) => setAlerts(prev => prev.filter(a => a.id !== id));

  return (
    <HospitalContext.Provider value={{ 
      userRole, setUserRole, patients, doctors, beds, alerts, 
      addPatient, updatePatient, dischargePatient, 
      addDoctor, updateDoctor, removeDoctor, 
      updateBedCapacity, addAlert, resolveAlert 
    }}>
      {children}
    </HospitalContext.Provider>
  );
};

export const useHospitalData = () => useContext(HospitalContext);