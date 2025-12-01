import React, { useState, useEffect, useRef } from 'react';
import { Clock, Camera, Users, LogOut, Save, X, Eye, Lock, RefreshCw, Settings, Key, Download, FileSpreadsheet } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, addDoc, updateDoc, doc, onSnapshot, setDoc } from 'firebase/firestore';

// --- TU CONFIGURACIÓN (REEMPLAZA ESTO) ---
const firebaseConfig = {
  apiKey: "AIzaSyD.... (TU API KEY)",
  authDomain: "tu-proyecto.firebaseapp.com",
  projectId: "tu-proyecto",
  storageBucket: "tu-proyecto.appspot.com",
  messagingSenderId: "123456...",
  appId: "1:123456..."
};
// ------------------------------------------

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
// Usamos una colección fija para tu negocio
const MAIN_COLLECTION = "gestion_asistencia"; 

// --- ESTILOS SIMPLES (Para que funcione sin Tailwind complejo) ---
const styles = {
  container: { minHeight: '100vh', fontFamily: 'sans-serif', backgroundColor: '#f1f5f9', display: 'flex', flexDirection: 'column' },
  card: { backgroundColor: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', marginBottom: '15px' },
  input: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '16px', marginBottom: '10px', boxSizing: 'border-box' },
  btn: { width: '100%', padding: '12px', borderRadius: '8px', border: 'none', color: 'white', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' },
  btnPrimary: { backgroundColor: '#2563eb' },
  btnSuccess: { backgroundColor: '#16a34a' },
  btnDanger: { backgroundColor: '#dc2626' },
  btnSec: { backgroundColor: '#e2e8f0', color: '#334155' },
};

// --- UTILIDAD COMPRESION ---
const compressImage = (videoElement) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 320; canvas.height = 240;
    ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.6);
};

// --- PANTALLAS ---

const LoginScreen = ({ onLogin, onCancel, storedPassword }) => {
  const [pass, setPass] = useState('');
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (pass === (storedPassword || '1234')) onLogin();
    else { alert("Clave incorrecta"); setPass(''); }
  };

  return (
    <div style={{...styles.container, justifyContent: 'center', alignItems: 'center', padding: '20px'}}>
      <div style={{...styles.card, width: '100%', maxWidth: '400px', textAlign: 'center'}}>
        <h2 style={{fontSize: '24px', marginBottom: '10px'}}>Acceso Gerencial</h2>
        <form onSubmit={handleSubmit}>
          <input type="password" style={{...styles.input, textAlign: 'center', fontSize: '24px', letterSpacing: '5px'}} 
            placeholder="••••" value={pass} onChange={e => setPass(e.target.value)} autoFocus />
          <button style={{...styles.btn, ...styles.btnPrimary}}>INGRESAR</button>
          <button type="button" onClick={onCancel} style={{marginTop: '15px', background:'none', border:'none', color:'#666', cursor:'pointer', textDecoration:'underline'}}>Volver</button>
        </form>
      </div>
    </div>
  );
};

const KioskScreen = ({ employees, onRegister, onAdminRequest }) => {
  const [pin, setPin] = useState('');
  const [mode, setMode] = useState('pin'); 
  const [tempEmp, setTempEmp] = useState(null);
  const [msg, setMsg] = useState(null);
  const [time, setTime] = useState(new Date());
  const videoRef = useRef(null);

  useEffect(() => { const t = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(t); }, []);

  useEffect(() => {
    if (mode === 'camera') {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } })
        .then(s => { if(videoRef.current) videoRef.current.srcObject = s; });
    }
  }, [mode]);

  const handlePin = (e) => {
    e.preventDefault();
    const found = employees.find(emp => emp.pin === pin);
    if (found) { setTempEmp(found); setMode('camera'); } 
    else { alert("DNI no encontrado"); setPin(''); }
  };

  const handleCapture = async () => {
    let photo = null;
    if (videoRef.current) photo = compressImage(videoRef.current);
    const res = await onRegister(tempEmp, photo);
    setMsg(res); setMode('result');
    setTimeout(() => { setMode('pin'); setPin(''); setMsg(null); }, 4000);
  };

  if (mode === 'result') return (
    <div style={{...styles.container, justifyContent:'center', alignItems:'center', background: msg.type==='bye'?'#4f46e5':msg.type==='warning'?'#f97316':'#16a34a', color:'white'}}>
      <h1>{msg.msg}</h1><p>{msg.sub}</p>
    </div>
  );

  if (mode === 'camera') return (
    <div style={{...styles.container, background:'black', padding:'20px'}}>
      <h2 style={{color:'white', textAlign:'center'}}>Hola, {tempEmp.name}</h2>
      <div style={{flex:1, background:'#333', borderRadius:'12px', overflow:'hidden', position:'relative'}}>
         <video ref={videoRef} autoPlay playsInline muted style={{width:'100%', height:'100%', objectFit:'cover', transform:'scaleX(-1)'}} />
      </div>
      <div style={{display:'flex', gap:'10px', marginTop:'20px'}}>
        <button onClick={() => setMode('pin')} style={{...styles.btn, ...styles.btnSec}}>Cancelar</button>
        <button onClick={handleCapture} style={{...styles.btn, ...styles.btnSuccess}}><Camera /> MARCAR</button>
      </div>
    </div>
  );

  return (
    <div style={{...styles.container, justifyContent:'center', alignItems:'center', background:'#0f172a', padding:'20px'}}>
      <div style={{textAlign:'center', color:'white', marginBottom:'40px'}}>
        <div style={{fontSize:'60px', fontWeight:'bold', fontFamily:'monospace'}}>
            {time.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
        </div>
        <p style={{letterSpacing:'2px', textTransform:'uppercase', fontSize:'12px', color:'#94a3b8'}}>Sistema Biometrico Activo</p>
      </div>
      <div style={{...styles.card, width:'100%', maxWidth:'400px'}}>
        <form onSubmit={handlePin}>
          <label style={{display:'block', fontSize:'12px', fontWeight:'bold', color:'#94a3b8', marginBottom:'5px'}}>INGRESA DNI</label>
          <input type="tel" value={pin} onChange={e => setPin(e.target.value)} autoFocus style={{...styles.input, textAlign:'center', fontSize:'32px', letterSpacing:'5px', fontWeight:'bold'}} placeholder="••••••" />
          <button style={{...styles.btn, ...styles.btnPrimary}}>CONTINUAR</button>
        </form>
      </div>
      <button onClick={onAdminRequest} style={{marginTop:'40px', background:'none', border:'none', color:'#475569', fontSize:'12px', cursor:'pointer'}}>Configuración</button>
    </div>
  );
};

const AdminScreen = ({ employees, logs, onAdd, onDelete, onExit, passData, onPassUpdate }) => {
  const [tab, setTab] = useState('logs');
  const [newEmp, setNewEmp] = useState({ name: '', pin: '', role: '', schedule: '09:00' });
  const [newPass, setNewPass] = useState('');
  
  const downloadReport = () => {
    const headers = ["ID,Nombre,Fecha,Entrada,Salida,Horas,Estado"];
    const rows = logs.map(l => `${l.employeeId},"${l.employeeName}",${new Date(l.entryTime).toLocaleDateString()},${new Date(l.entryTime).toLocaleTimeString()},${l.exitTime?new Date(l.exitTime).toLocaleTimeString():'En curso'},${(l.duration||0).toString().replace('.',',')},${l.isLate?'TARDE':'PUNTUAL'}`);
    const blob = new Blob(["\ufeff" + [headers, ...rows].join("\n")], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Reporte_${new Date().toISOString().slice(0,10)}.csv`;
    link.click();
  };

  return (
    <div style={styles.container}>
      <div style={{background:'white', padding:'15px', borderBottom:'1px solid #ddd', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h2 style={{margin:0, fontSize:'18px'}}>Panel Gerencial</h2>
        <button onClick={onExit} style={{...styles.btn, ...styles.btnSec, width:'auto', padding:'8px 15px'}}>Salir</button>
      </div>
      <div style={{padding:'15px', maxWidth:'1000px', margin:'0 auto', width:'100%', boxSizing:'border-box'}}>
        <div style={{display:'flex', gap:'10px', marginBottom:'20px'}}>
            <button onClick={() => setTab('logs')} style={{...styles.btn, ...(tab==='logs'?styles.btnPrimary:styles.btnSec)}}>Reportes</button>
            <button onClick={() => setTab('employees')} style={{...styles.btn, ...(tab==='employees'?styles.btnPrimary:styles.btnSec)}}>Empleados</button>
            <button onClick={() => setTab('security')} style={{...styles.btn, ...(tab==='security'?styles.btnPrimary:styles.btnSec)}}>Seguridad</button>
        </div>

        {tab === 'security' && (
            <div style={styles.card}>
                <h3>Cambiar Contraseña</h3>
                <input type="password" placeholder="Nueva clave" value={newPass} onChange={e=>setNewPass(e.target.value)} style={styles.input} />
                <button onClick={()=>{if(newPass.length>3){onPassUpdate(newPass); alert('Actualizada'); setNewPass('')}else alert('Mínimo 4 caracteres')}} style={{...styles.btn, ...styles.btnPrimary}}>Actualizar</button>
            </div>
        )}

        {tab === 'employees' && (
            <div>
                <div style={styles.card}>
                    <h3>Nuevo Empleado</h3>
                    <input placeholder="Nombre" value={newEmp.name} onChange={e=>setNewEmp({...newEmp, name:e.target.value})} style={styles.input} />
                    <div style={{display:'flex', gap:'10px'}}>
                        <input placeholder="DNI" value={newEmp.pin} onChange={e=>setNewEmp({...newEmp, pin:e.target.value})} style={styles.input} />
                        <input type="time" value={newEmp.schedule} onChange={e=>setNewEmp({...newEmp, schedule:e.target.value})} style={styles.input} />
                    </div>
                    <button onClick={()=>{if(newEmp.name && newEmp.pin){onAdd(newEmp); alert('Guardado'); setNewEmp({name:'', pin:'', role:'', schedule:'09:00'})}else alert('Faltan datos')}} style={{...styles.btn, ...styles.btnPrimary}}>Guardar</button>
                </div>
                {employees.map(e => (
                    <div key={e.id} style={{...styles.card, padding:'10px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                        <div><strong>{e.name}</strong><br/><span style={{fontSize:'12px', color:'#666'}}>DNI: {e.pin} | Hora: {e.schedule}</span></div>
                        <button onClick={()=>alert('Use la consola Firebase para borrar')} style={{border:'none', background:'none', color:'red', cursor:'pointer'}}><X/></button>
                    </div>
                ))}
            </div>
        )}

        {tab === 'logs' && (
            <div>
                <button onClick={downloadReport} style={{...styles.btn, ...styles.btnSuccess, marginBottom:'15px'}}><FileSpreadsheet/> Descargar Excel</button>
                {logs.map(l => (
                    <div key={l.id} style={{...styles.card, borderLeft: `5px solid ${l.isLate?'orange':'green'}`}}>
                        <strong>{l.employeeName}</strong>
                        <div style={{fontSize:'12px', color:'#666'}}>{new Date(l.entryTime).toLocaleDateString()}</div>
                        <div style={{marginTop:'5px', fontFamily:'monospace'}}>
                            IN: {new Date(l.entryTime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                            {l.exitTime && ` | OUT: ${new Date(l.exitTime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}`}
                        </div>
                        {l.entryPhoto && <button onClick={()=>window.open(l.entryPhoto)} style={{marginTop:'10px', padding:'5px', fontSize:'10px', border:'1px solid #ccc', borderRadius:'4px', cursor:'pointer'}}>Ver Foto</button>}
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};

export default function App() {
  const [view, setView] = useState('kiosk');
  const [user, setUser] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [logs, setLogs] = useState([]);
  const [config, setConfig] = useState({ password: '1234' });

  useEffect(() => {
    signInAnonymously(auth);
    onAuthStateChanged(auth, setUser);
  }, []);

  useEffect(() => {
    if(!user) return;
    // Escuchar Empleados
    onSnapshot(collection(db, MAIN_COLLECTION, 'data', 'employees'), s => setEmployees(s.docs.map(d=>({id:d.id, ...d.data()}))));
    // Escuchar Logs
    onSnapshot(collection(db, MAIN_COLLECTION, 'data', 'logs'), s => {
        const d = s.docs.map(doc=>({id:doc.id, ...doc.data()}));
        d.sort((a,b)=>new Date(b.entryTime)-new Date(a.entryTime));
        setLogs(d);
    });
    // Config
    onSnapshot(doc(db, MAIN_COLLECTION, 'config'), s => { if(s.exists()) setConfig(s.data()); else setDoc(doc(db, MAIN_COLLECTION, 'config'), {password:'1234'}); });
  }, [user]);

  const handleReg = async (emp, photo) => {
    const now = new Date();
    const active = logs.find(l => l.employeeId === emp.pin && !l.exitTime && (now - new Date(l.entryTime)) < 64800000);
    const ref = collection(db, MAIN_COLLECTION, 'data', 'logs');
    
    if(active) {
        const dur = ((now - new Date(active.entryTime))/3600000).toFixed(2);
        await updateDoc(doc(db, MAIN_COLLECTION, 'data', 'logs', active.id), { exitTime: now.toISOString(), duration: dur, exitPhoto: photo });
        return { type:'bye', msg:`Adiós, ${emp.name}`, sub:`Horas: ${dur}` };
    } else {
        const isLate = checkLate(now, emp.schedule);
        await addDoc(ref, { employeeId: emp.pin, employeeName: emp.name, entryTime: now.toISOString(), exitTime: null, entryPhoto: photo, scheduleRef: emp.schedule, isLate, duration: 0 });
        return { type: isLate?'warning':'success', msg: isLate?'Entrada Tarde':'Bienvenido', sub: 'Éxito' };
    }
  };

  const checkLate = (date, sch) => {
      if(!sch) return false;
      const [h,m] = sch.split(':');
      const l = new Date(date); l.setHours(h, parseInt(m)+5, 0);
      return date > l;
  };

  if (view === 'login') return <LoginScreen onLogin={()=>setView('admin')} onCancel={()=>setView('kiosk')} storedPassword={config.password} />;
  if (view === 'admin') return <AdminScreen employees={employees} logs={logs} onAdd={e=>addDoc(collection(db, MAIN_COLLECTION, 'data', 'employees'), e)} onExit={()=>setView('kiosk')} passData={config} onPassUpdate={p=>setDoc(doc(db, MAIN_COLLECTION, 'config'), {password:p})} onDelete={()=>{}} />;
  return <KioskScreen employees={employees} onRegister={handleReg} onAdminRequest={()=>setView('login')} />;
}