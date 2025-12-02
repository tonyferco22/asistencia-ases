import React, { useState, useEffect, memo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, addDoc, updateDoc, doc, onSnapshot, setDoc, deleteDoc, getDocs } from 'firebase/firestore';

// ==========================================
// 1. CONFIGURACIÓN
// ==========================================

const LOGO_URL = "https://i.ibb.co/3YyjkRkh/Logo-Ases-ok-A41661620975817.png"; 

// TUS CREDENCIALES
const firebaseConfig = {
  apiKey: "AIzaSyC4ZLVEbBMeF4y4oTnByiVB0XoRwwnkTC8",
  authDomain: "asistencia---ases.firebaseapp.com",
  projectId: "asistencia---ases",
  storageBucket: "asistencia---ases.firebasestorage.app",
  messagingSenderId: "808891101476",
  appId: "1:808891101476:web:626c54fba6ecfc14a283b1"
};

// Inicialización de Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ==========================================
// 2. ICONOS (SVG Manuales - Sin errores)
// ==========================================
const Icon = ({ path, className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {path}
  </svg>
);

const Icons = {
  Lock: (p) => <Icon {...p} className={`w-6 h-6 ${p.className}`} path={<><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></>} />,
  User: (p) => <Icon {...p} className={`w-6 h-6 ${p.className}`} path={<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></>} />,
  Settings: (p) => <Icon {...p} className={`w-6 h-6 ${p.className}`} path={<><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></>} />,
  LogOut: (p) => <Icon {...p} className={`w-6 h-6 ${p.className}`} path={<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></>} />,
  Camera: (p) => <Icon {...p} className={`w-6 h-6 ${p.className}`} path={<><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></>} />,
  Clock: (p) => <Icon {...p} className={`w-6 h-6 ${p.className}`} path={<><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></>} />,
  Shield: (p) => <Icon {...p} className={`w-6 h-6 ${p.className}`} path={<><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></>} />,
  FileText: (p) => <Icon {...p} className={`w-6 h-6 ${p.className}`} path={<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></>} />,
  UserPlus: (p) => <Icon {...p} className={`w-6 h-6 ${p.className}`} path={<><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></>} />,
  Eye: (p) => <Icon {...p} className={`w-6 h-6 ${p.className}`} path={<><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></>} />,
  X: (p) => <Icon {...p} className={`w-6 h-6 ${p.className}`} path={<><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></>} />,
  Refresh: (p) => <Icon {...p} className={`w-6 h-6 ${p.className}`} path={<><path d="M23 4v6h-6"></path><path d="M1 20v-6h6"></path><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></>} />,
  Trash: (p) => <Icon {...p} className={`w-6 h-6 ${p.className}`} path={<><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></>} />,
};

// --- UTILIDADES ---
const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-2xl shadow-xl border border-slate-100 ${className}`}>
    {children}
  </div>
);

const Button = ({ children, onClick, variant = "primary", className = "", disabled = false, type="button" }) => {
  const styles = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-lg",
    secondary: "bg-slate-100 text-slate-700 hover:bg-slate-200",
    danger: "bg-red-50 text-red-600 hover:bg-red-100",
    success: "bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg",
    excel: "bg-green-600 text-white hover:bg-green-700 shadow-lg"
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} 
      className={`rounded-xl font-bold transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 px-6 py-3 ${styles[variant]} ${className}`}>
      {children}
    </button>
  );
};

const compressImage = (videoElement) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 320; 
    canvas.height = 240;
    ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.6);
};

// --- PANTALLAS ---

const LoginScreen = memo(({ onLogin, onCancel, storedPassword }) => {
  const [pass, setPass] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const validPass = storedPassword || '1234';
    if (pass === validPass) onLogin();
    else { setError(true); setPass(''); setTimeout(() => setError(false), 2000); }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-sm p-8 text-center animate-in fade-in zoom-in duration-300">
        <div className="mx-auto w-14 h-14 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
          <Icons.Lock className="w-7 h-7 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Acceso Gerencial</h2>
        <p className="text-slate-500 mb-6 text-sm">Ingrese su clave de seguridad</p>
        <form onSubmit={handleSubmit}>
          <input type="password" autoFocus className={`w-full text-center text-3xl py-3 border-2 rounded-xl mb-4 outline-none transition-colors tracking-widest ${error ? 'border-red-300 bg-red-50' : 'border-slate-200 focus:border-blue-500'}`}
            placeholder="••••" value={pass} onChange={e => setPass(e.target.value)} />
          {error && <p className="text-red-500 text-sm mb-4 font-bold animate-pulse">Contraseña incorrecta</p>}
          <Button type="submit" className="w-full">INGRESAR AL PANEL</Button>
          <button type="button" onClick={onCancel} className="mt-6 text-slate-400 text-xs uppercase tracking-widest hover:text-slate-600">Volver al Kiosco</button>
        </form>
      </Card>
    </div>
  );
});

const KioskScreen = ({ employees, onRegister, onAdminRequest, status }) => {
  const [pin, setPin] = useState('');
  const [mode, setMode] = useState('pin'); 
  const [tempEmp, setTempEmp] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const videoRef = useRef(null);
  const [camError, setCamError] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let stream = null;
    if (mode === 'camera') {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } })
        .then(s => { stream = s; if(videoRef.current) videoRef.current.srcObject = s; })
        .catch(() => setCamError(true));
    }
    return () => { if(stream) stream.getTracks().forEach(t => t.stop()); };
  }, [mode]);

  const handlePin = (e) => {
    e.preventDefault();
    const found = employees.find(emp => emp.pin === pin);
    if (found) { setTempEmp(found); setMode('camera'); } 
    else { alert("DNI no encontrado. Intente nuevamente."); setPin(''); }
  };

  const handleCapture = async () => {
    let photo = null;
    if (!camError && videoRef.current) photo = compressImage(videoRef.current);
    const result = await onRegister(tempEmp, photo);
    setFeedback(result); setMode('result');
    setTimeout(() => { setMode('pin'); setPin(''); setTempEmp(null); setFeedback(null); }, 4000);
  };

  if (mode === 'result') return (
    <div className={`min-h-screen flex flex-col items-center justify-center p-6 text-white text-center animate-in fade-in duration-300 ${feedback.type === 'bye' ? 'bg-indigo-600' : feedback.type === 'warning' ? 'bg-orange-500' : 'bg-emerald-600'}`}>
      <div className="bg-white/20 p-6 rounded-full mb-6 backdrop-blur-sm">
        {feedback.type === 'bye' ? <Icons.LogOut className="w-16 h-16"/> : feedback.type === 'warning' ? <Icons.Clock className="w-16 h-16"/> : <Icons.Camera className="w-16 h-16"/>}
      </div>
      <h1 className="text-5xl font-bold mb-4">{feedback.msg}</h1>
      <p className="text-2xl opacity-90">{feedback.sub}</p>
    </div>
  );

  if (mode === 'camera') return (
    <div className="min-h-screen bg-black flex flex-col p-6 animate-in slide-in-from-bottom duration-500">
      <h2 className="text-white text-center text-2xl mb-4 font-light">Hola, <span className="font-bold">{tempEmp.name}</span></h2>
      <div className="flex-1 bg-zinc-900 rounded-3xl overflow-hidden relative border border-zinc-800 shadow-2xl mb-6">
          {camError ? <div className="flex items-center justify-center h-full text-zinc-500 flex-col gap-4"><Icons.Camera className="w-16 h-16"/><p>Cámara no detectada</p></div> : <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform scale-x-[-1]" />}
      </div>
      <div className="flex gap-4">
        <Button variant="secondary" className="flex-1 py-6 text-xl" onClick={() => setMode('pin')}>Cancelar</Button>
        <Button variant="success" className="flex-1 py-6 text-xl" onClick={handleCapture}><Icons.Camera className="mr-2 w-6 h-6"/> CONFIRMAR</Button>
      </div>
    </div>
  );

  return (
    // DISEÑO: FONDO AZUL OSCURO, LOGO PEQUEÑO, RELOJ GRANDE
    <div className="min-h-screen bg-[#0f172a] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-600 rounded-full blur-[120px]"></div>
      </div>

      <div className="w-full max-w-md z-10 flex flex-col items-center flex-1 justify-center min-h-[600px]">
        {/* LOGO REDUCIDO */}
        <div className="mb-6 animate-in fade-in zoom-in duration-700">
             <img src={LOGO_URL} alt="Logo ASES" className="h-20 object-contain drop-shadow-2xl" />
        </div>

        {/* RELOJ GIGANTE */}
        <div className="text-center text-white mb-10">
          <div className="text-[5.5rem] leading-none font-black tracking-tighter font-mono tabular-nums text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-400 drop-shadow-lg">
            {currentTime.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
          </div>
          <p className="text-blue-300/80 uppercase tracking-[0.2em] text-xs font-medium mt-2">Sistema Biométrico Online</p>
        </div>
        
        <Card className="p-8 bg-white/95 backdrop-blur-xl border-white/20 shadow-2xl w-full transform transition-all hover:scale-[1.02]">
          <form onSubmit={handlePin}>
            <label className="text-xs font-bold text-slate-400 uppercase mb-3 block tracking-wider">Ingresa tu DNI</label>
            <input type="tel" value={pin} onChange={e => setPin(e.target.value)} autoFocus
              className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl py-4 text-center text-3xl font-bold tracking-[0.5em] outline-none focus:border-blue-500 focus:bg-white transition-all mb-6 text-slate-800 placeholder-slate-300"
              placeholder="••••••" />
            <Button type="submit" className="w-full py-4 text-lg shadow-blue-500/30">CONTINUAR</Button>
          </form>
        </Card>

        {/* BOTÓN ADMIN SIEMPRE VISIBLE */}
        <button onClick={onAdminRequest} className="mt-12 group flex items-center gap-3 px-5 py-2 rounded-full border border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer">
          <div className="bg-slate-700 p-1.5 rounded-full text-slate-300 group-hover:text-white transition-colors"><Icons.Settings className="w-4 h-4" /></div>
          <span className="text-slate-400 text-xs font-medium tracking-widest group-hover:text-white transition-colors">ADMINISTRAR</span>
        </button>
      </div>

      {/* ESTADO CONEXIÓN */}
      <div className="absolute bottom-4 right-4 flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${status === 'online' ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-red-500'}`}></div>
          <span className="text-xs text-white/30 font-mono">{status === 'online' ? 'CONECTADO' : 'OFFLINE'}</span>
      </div>
    </div>
  );
};

// 3. ADMIN SCREEN
const AdminScreen = ({ employees, logs, onAddEmployee, onDeleteEmployee, onDeleteLog, onExit, onUpdatePassword, currentPassword, onClearLogs }) => {
  const [tab, setTab] = useState('logs');
  const [newEmp, setNewEmp] = useState({ name: '', pin: '', role: '', schedule: '09:00' });
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [preview, setPreview] = useState(null);

  const downloadReport = () => {
    const headers = ["ID Empleado", "Nombre", "Cargo", "Fecha", "Hora Entrada", "Hora Salida", "Horas Trabajadas", "Estado"];
    const rows = logs.map(log => {
      const entry = new Date(log.entryTime);
      const exit = log.exitTime ? new Date(log.exitTime) : null;
      // Buscamos el cargo si no está en el log
      const empData = employees.find(e => e.pin === log.employeeId);
      const role = log.role || (empData ? empData.role : "Personal");

      return [
        `'${log.employeeId}`, // Comilla para forzar texto en Excel
        `"${log.employeeName}"`,
        `"${role}"`,
        entry.toLocaleDateString(),
        entry.toLocaleTimeString(),
        exit ? exit.toLocaleTimeString() : "En curso",
        (log.duration || 0).toString().replace('.', ','),
        log.isLate ? "TARDE" : "PUNTUAL"
      ].join(",");
    });
    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `Asistencia_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePassChange = () => {
    if (newPass.length < 4 || newPass !== confirmPass) return alert("Contraseñas no válidas");
    onUpdatePassword(newPass); setNewPass(''); setConfirmPass(''); alert("Contraseña actualizada");
  };

  const handleAdd = () => {
    if (!newEmp.name || !newEmp.pin) return alert("Complete los datos");
    onAddEmployee(newEmp); setNewEmp({ name: '', pin: '', role: '', schedule: '09:00' }); alert("Guardado");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b px-6 py-4 flex justify-between items-center sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg text-white shadow-lg shadow-blue-500/30"><Icons.User className="w-5 h-5"/></div>
          <div><h1 className="font-bold text-slate-800 text-lg leading-tight">Panel Gerencial</h1><p className="text-xs text-slate-400">Sistema de Control</p></div>
        </div>
        <Button variant="secondary" onClick={onExit} className="text-sm py-2 px-4"><Icons.LogOut className="w-4 h-4"/> Salir</Button>
      </header>

      <div className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-2">
          {['logs', 'employees', 'settings'].map(t => (
            <button key={t} onClick={() => setTab(t)} className={`w-full text-left p-4 rounded-xl font-medium transition-all flex items-center gap-3 ${tab===t ? 'bg-white text-blue-600 shadow-md border border-blue-100' : 'text-slate-500 hover:bg-white hover:text-slate-700'}`}>
              {t === 'logs' && <><Icons.FileText className="w-5 h-5"/> Reportes</>}
              {t === 'employees' && <><Icons.UserPlus className="w-5 h-5"/> Empleados</>}
              {t === 'settings' && <><Icons.Shield className="w-5 h-5"/> Seguridad</>}
            </button>
          ))}
        </div>

        <div className="lg:col-span-3">
          {tab === 'settings' && (
            <Card className="p-8 max-w-md mx-auto">
              <h3 className="font-bold text-xl mb-6 flex items-center gap-2 text-slate-800"><Icons.Settings className="w-6 h-6 text-blue-500"/> Configuración</h3>
              <div className="bg-blue-50 p-4 rounded-lg mb-6 border border-blue-100">
                <p className="text-xs text-blue-600 uppercase font-bold mb-1">Clave Actual</p>
                <p className="font-mono text-lg text-slate-700">{currentPassword || '1234'}</p>
              </div>
              <div className="space-y-4 mb-8">
                <h4 className="font-bold text-sm text-slate-600">Cambiar Contraseña</h4>
                <input type="password" value={newPass} onChange={e => setNewPass(e.target.value)} className="w-full border p-3 rounded-lg" placeholder="Nueva contraseña" />
                <input type="password" value={confirmPass} onChange={e => setConfirmPass(e.target.value)} className="w-full border p-3 rounded-lg" placeholder="Confirmar contraseña" />
                <Button onClick={handlePassChange} className="w-full mt-2">Actualizar</Button>
              </div>
              
              <div className="border-t pt-6">
                <h4 className="font-bold text-sm text-red-600 mb-2">Zona de Peligro</h4>
                <Button variant="danger" onClick={onClearLogs} className="w-full py-2 text-sm"><Icons.Trash className="w-4 h-4"/> Borrar TODO el Historial</Button>
              </div>
            </Card>
          )}

          {tab === 'employees' && (
            <div className="space-y-8">
              <Card className="p-6">
                <h3 className="font-bold text-lg mb-6 flex items-center gap-2"><Icons.UserPlus className="w-5 h-5 text-blue-500"/> Registrar Nuevo Personal</h3>
                <div className="grid gap-6 md:grid-cols-2">
                  <input className="w-full border p-3 rounded-lg" value={newEmp.name} onChange={e => setNewEmp({...newEmp, name: e.target.value})} placeholder="Nombre Completo" />
                  <input className="w-full border p-3 rounded-lg" value={newEmp.pin} onChange={e => setNewEmp({...newEmp, pin: e.target.value})} placeholder="DNI (Acceso)" />
                  <input type="time" className="w-full border p-3 rounded-lg" value={newEmp.schedule} onChange={e => setNewEmp({...newEmp, schedule: e.target.value})} />
                  <input className="w-full border p-3 rounded-lg" value={newEmp.role} onChange={e => setNewEmp({...newEmp, role: e.target.value})} placeholder="Cargo" />
                </div>
                <div className="mt-6 flex justify-end"><Button onClick={handleAdd}>Guardar</Button></div>
              </Card>
              <div className="grid gap-3">
                {employees.map(emp => (
                  <div key={emp.id} className="bg-white p-4 rounded-xl border border-slate-100 flex justify-between items-center shadow-sm">
                    <div><div className="font-bold text-slate-800 text-lg">{emp.name}</div><div className="text-xs text-slate-500 mt-1 flex gap-2 items-center"><span className="bg-slate-100 px-2 py-1 rounded font-mono">DNI: {emp.pin}</span><span className="bg-blue-50 text-blue-600 px-2 py-1 rounded flex items-center gap-1">{emp.schedule}</span></div></div>
                    <button onClick={() => onDeleteEmployee(emp.id)} className="text-slate-300 hover:text-red-500 p-2"><Icons.X className="w-5 h-5"/></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'logs' && (
             <div className="space-y-6">
               <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-indigo-600 p-6 rounded-2xl shadow-lg text-white mb-6">
                   <div><h3 className="font-bold text-xl">Registro de Asistencia</h3></div>
                   <Button variant="success" onClick={downloadReport} className="text-sm py-2 px-4 bg-white text-indigo-700 hover:bg-indigo-50 shadow-none mt-4 sm:mt-0"><Icons.FileText className="w-4 h-4 text-indigo-600 mr-2"/> Descargar Excel</Button>
               </div>
               <div className="grid gap-4">
               {logs.map(log => (
                 <Card key={log.id} className={`p-0 overflow-hidden flex flex-col sm:flex-row ${log.isLate ? 'border-l-8 border-l-orange-400' : 'border-l-8 border-l-emerald-500'}`}>
                    <div className="p-5 flex-1">
                      <div className="flex justify-between items-start">
                        <div><div className="font-bold text-slate-800 text-lg">{log.employeeName}</div><div className="text-xs text-slate-400 mt-1">{new Date(log.entryTime).toLocaleDateString()}</div></div>
                        <div className="flex gap-2">
                            {log.isLate && <span className="bg-orange-100 text-orange-700 text-xs font-bold px-2 py-1 rounded uppercase">Tarde</span>}
                            {/* BOTÓN ELIMINAR INDIVIDUAL */}
                            <button onClick={() => onDeleteLog(log.id)} className="text-slate-300 hover:text-red-500 transition-colors" title="Borrar este registro">
                                <Icons.Trash className="w-5 h-5"/>
                            </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-4">
                        <div className="bg-slate-50 p-2 rounded border border-slate-100"><span className="text-xs text-slate-400 uppercase font-bold block">Entrada</span><span className="text-emerald-600 font-mono font-bold text-lg">{new Date(log.entryTime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span></div>
                        <div className="bg-slate-50 p-2 rounded border border-slate-100"><span className="text-xs text-slate-400 uppercase font-bold block">Salida</span><span className="text-slate-700 font-mono font-bold text-lg">{log.exitTime ? new Date(log.exitTime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : '--:--'}</span></div>
                      </div>
                    </div>
                    <div className="bg-slate-50 p-4 border-l border-slate-100 flex sm:flex-col gap-2 justify-center items-center">
                        {log.entryPhoto && <button onClick={() => setPreview(log.entryPhoto)} className="w-full py-2 px-4 bg-white border border-slate-200 rounded text-xs font-medium text-slate-600 hover:border-blue-400 hover:text-blue-500 transition-colors flex items-center justify-center gap-2"><Icons.Eye className="w-4 h-4"/> Entrada</button>}
                        {log.exitPhoto && <button onClick={() => setPreview(log.exitPhoto)} className="w-full py-2 px-4 bg-white border border-slate-200 rounded text-xs font-medium text-slate-600 hover:border-blue-400 hover:text-blue-500 transition-colors flex items-center justify-center gap-2"><Icons.Eye className="w-4 h-4"/> Salida</button>}
                    </div>
                 </Card>
               ))}
               </div>
             </div>
          )}
        </div>
      </div>
      {preview && <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setPreview(null)}><img src={preview} className="max-w-full max-h-[85vh] rounded-lg shadow-2xl border-4 border-white" /><button className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors"><Icons.X className="w-10 h-10"/></button></div>}
    </div>
  );
};

// --- APP PRINCIPAL ---
export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('kiosk'); 
  const [employees, setEmployees] = useState([]);
  const [logs, setLogs] = useState([]);
  const [adminConfig, setAdminConfig] = useState({ password: '1234' });
  const [loading, setLoading] = useState(true);
  const [connStatus, setConnStatus] = useState('offline');

  // AUTH
  useEffect(() => {
    if (!app) return;
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (e) {
        console.error("Auth Error:", e);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setConnStatus(u ? 'online' : 'offline');
    });
    return () => unsubscribe();
  }, []);

  // DATA LISTENERS
  useEffect(() => {
    if (!user || !db) return;
    
    // USAMOS COLECCIONES RAÍZ SIMPLES
    const empRef = collection(db, 'employees');
    const unsubEmp = onSnapshot(empRef, (snap) => {
      setEmployees(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => console.error("Error empleados:", err));

    const logRef = collection(db, 'logs');
    const unsubLog = onSnapshot(logRef, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      data.sort((a, b) => new Date(b.entryTime) - new Date(a.entryTime));
      setLogs(data);
    }, (err) => console.error("Error logs:", err));

    const configDoc = doc(db, 'config', 'settings');
    const unsubConfig = onSnapshot(configDoc, (snap) => {
      if(snap.exists()) setAdminConfig(snap.data());
      else setDoc(configDoc, { password: '1234' }); 
      setLoading(false);
    });
    
    return () => { unsubEmp(); unsubLog(); unsubConfig(); };
  }, [user]);

  const handleRegister = async (employee, photo) => {
    const now = new Date();
    const limit = 18 * 60 * 60 * 1000;
    const activeLog = logs.find(l => l.employeeId === employee.pin && !l.exitTime && (now - new Date(l.entryTime)) < limit);
    const logsCollection = collection(db, 'logs');

    try {
      if (activeLog) {
        const entryTime = new Date(activeLog.entryTime);
        const duration = ((now - entryTime) / (1000 * 60 * 60)).toFixed(2);
        await updateDoc(doc(db, 'logs', activeLog.id), {
          exitTime: now.toISOString(), duration, exitPhoto: photo
        });
        return { type: 'bye', msg: `¡Hasta mañana, ${employee.name.split(' ')[0]}!`, sub: `Horas trabajadas: ${duration}` };
      } else {
        const isLate = checkLate(now, employee.schedule);
        await addDoc(logsCollection, {
          employeeId: employee.pin, 
          employeeName: employee.name, 
          role: employee.role,
          entryTime: now.toISOString(),
          exitTime: null, 
          entryPhoto: photo, 
          scheduleRef: employee.schedule, 
          isLate, 
          duration: 0
        });
        return { type: isLate ? 'warning' : 'success', msg: isLate ? 'Entrada Registrada (TARDE)' : '¡Bienvenido!', sub: 'Registro exitoso' };
      }
    } catch (e) {
      console.error("Error guardando:", e);
      return { type: 'warning', msg: 'Error de Red', sub: 'Revisa tu conexión a internet' };
    }
  };

  const checkLate = (date, schedule) => {
    if (!schedule) return false;
    const [h, m] = schedule.split(':').map(Number);
    const limit = new Date(date);
    limit.setHours(h, m + 5, 0); 
    return date > limit;
  };

  const updateAdminPassword = async (newPass) => {
    await setDoc(doc(db, 'config', 'settings'), { password: newPass });
  };

  const addEmployee = async (emp) => {
    try {
      await addDoc(collection(db, 'employees'), emp);
    } catch (e) {
      alert("Error al guardar: Revisa los permisos en Firebase Console (Reglas)");
    }
  };
  
  const deleteEmployee = async (id) => {
      if(confirm("¿Eliminar empleado?")) await deleteDoc(doc(db, 'employees', id));
  };

  const deleteLog = async (id) => {
      if(confirm("¿Eliminar este registro específico?")) await deleteDoc(doc(db, 'logs', id));
  };

  const clearAllLogs = async () => {
      if(confirm("¡ATENCIÓN! ¿Borrar TODO el historial?")) {
          const q = collection(db, 'logs');
          const snapshot = await getDocs(q);
          snapshot.forEach(async (docSnapshot) => await deleteDoc(doc(db, 'logs', docSnapshot.id)));
      }
  }

  if (loading) return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-400 font-mono uppercase tracking-widest"><Icons.Refresh className="animate-spin mr-3 w-6 h-6"/> Cargando sistema...</div>;
  
  if (view === 'login') return <LoginScreen onLogin={() => setView('admin')} onCancel={() => setView('kiosk')} storedPassword={adminConfig.password} />;
  
  if (view === 'admin') return <AdminScreen employees={employees} logs={logs} onAddEmployee={addEmployee} onDeleteEmployee={deleteEmployee} onDeleteLog={deleteLog} onExit={() => setView('kiosk')} onUpdatePassword={updateAdminPassword} currentPassword={adminConfig.password} onClearLogs={clearAllLogs} />;
  
  return <KioskScreen employees={employees} onRegister={handleRegister} onAdminRequest={() => setView('login')} status={connStatus} />;
}