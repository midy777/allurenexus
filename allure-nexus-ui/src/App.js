import 'bootstrap/dist/css/bootstrap.min.css';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Trash2, Edit3, Package, List, Plus, Save, X, Search, // Tambahkan Search di sini
  Shield, Activity, Camera, AlertTriangle, Clock, CheckCircle, User, LogOut
} from 'lucide-react';
import DOMPurify from 'dompurify';

function App() {
  // =========================================================
  // 1. STATE MANAGEMENT
  // =========================================================
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState(null); 
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [assets, setAssets] = useState([]); 
  const [searchTerm, setSearchTerm] = useState(""); // State untuk pencarian
  
  const [borrowLog, setBorrowLog] = useState(() => {
    const savedLogs = localStorage.getItem('allure_borrow_logs');
    return savedLogs ? JSON.parse(savedLogs) : [];
  });
  
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ idAset: '', namaBarang: '', statusKondisi: 'Baru' });
  const [isEdit, setIsEdit] = useState(false);

  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [borrowerName, setBorrowerName] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);


  const CommentBox = ({ userComment }) => {
  // Membersihkan input sebelum ditampilkan ke layar
  const cleanHTML = DOMPurify.sanitize(userComment);

  return <div dangerouslySetInnerHTML={{ __html: cleanHTML }} />;
  };

  
  // =========================================================
  // 2. LOGIKA DATA & SYNC
  // =========================================================
  useEffect(() => {
    localStorage.setItem('allure_borrow_logs', JSON.stringify(borrowLog));
  }, [borrowLog]);

  const fetchAssets = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/assets");
      setAssets(response.data);
    } catch (error) { console.error("Gagal sinkronisasi."); }
  };

  useEffect(() => { if (isLoggedIn) fetchAssets(); }, [isLoggedIn]);

  // Logika Filter untuk Search
  const filteredAssets = assets.filter(asset => 
    asset.namaBarang.toLowerCase().includes(searchTerm.toLowerCase()) ||
    asset.idAset.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Logika Filter untuk Admin
  const filteredAdminAssets = assets.filter(a => 
    a.namaBarang.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.idAset.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // =========================================================
  // 3. FUNGSI OPERASIONAL
  // =========================================================
  const handleLogin = (e) => {
    e.preventDefault();
    if (loginData.username === "admin" && loginData.password === "allure123") {
      setIsLoggedIn(true); setUserRole('admin');
    } else if (loginData.username === "user" && loginData.password === "nexus123") {
      setIsLoggedIn(true); setUserRole('user');
    } else { alert("Login Gagal!"); }
  };

  const confirmPinjam = () => {
    if (borrowerName.trim() === "") return alert("Isi nama!");
    const newLog = {
      idLog: Date.now(), idAset: selectedAsset.idAset,
      barang: selectedAsset.namaBarang, peminjam: borrowerName,
      waktuPinjam: new Date().toLocaleString()
    };
    setBorrowLog([...borrowLog, newLog]);
    axios.post("http://localhost:8080/api/assets", { ...selectedAsset, statusKondisi: 'Dipinjam' })
      .then(() => { fetchAssets(); setShowBorrowModal(false); setBorrowerName(""); });
  };

  const handleAIScan = (asset) => {
    setIsScanning(true);
    setScanResult(null);
    setTimeout(() => {
      const isDamaged = Math.random() > 0.7;
      setScanResult({
        status: isDamaged ? 'Rusak' : 'Sehat',
        confidence: (Math.random() * (99 - 92) + 92).toFixed(2),
        target: asset.namaBarang
      });
      setIsScanning(false);
      if (isDamaged) {
        axios.post("http://localhost:8080/api/assets", { ...asset, statusKondisi: 'Rusak' }).then(() => fetchAssets());
      }
    }, 2000);
  };

  // =========================================================
  // 4. RENDER UI
  // =========================================================

  if (!isLoggedIn) {
    return (
      <div className="container d-flex justify-content-center align-items-center vh-100 bg-light">
        <div className="card p-5 border-0 shadow-lg text-center rounded-5" style={{ width: '400px' }}>
          <Shield size={60} className="text-primary mx-auto mb-3"/>
          <h3 className="fw-bold">ALLURE NEXUS</h3>
          <form onSubmit={handleLogin}>
            <input type="text" className="form-control mb-3 rounded-pill text-center" placeholder="Username" onChange={e => setLoginData({...loginData, username: e.target.value})} required />
            <input type="password" className="form-control mb-4 rounded-pill text-center" placeholder="Password" onChange={e => setLoginData({...loginData, password: e.target.value})} required />
            <button className="btn btn-primary w-100 rounded-pill fw-bold py-2 shadow">LOG IN</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4 pb-5">
      {/* NAVBAR */}
      <div className="d-flex justify-content-between align-items-center mb-5 border-bottom pb-3">
        <div className="d-flex align-items-center">
          <Activity size={32} className="text-primary me-3"/>
          <h4 className="fw-bold mb-0">ALLURE NEXUS <span className="badge bg-primary ms-2 uppercase" style={{fontSize: '10px'}}>{userRole}</span></h4>
        </div>
        <button className="btn btn-outline-danger btn-sm rounded-pill px-4 fw-bold" onClick={() => setIsLoggedIn(false)}>SIGN OUT</button>
      </div>

      {/* FEEDBACK AI SCAN */}
      {isScanning && <div className="alert alert-info rounded-4 shadow-sm animate-pulse">🤖 AI memindai sensor fisik...</div>}
      {scanResult && (
        <div className={`alert ${scanResult.status === 'Rusak' ? 'alert-danger' : 'alert-success'} rounded-4 shadow-sm d-flex justify-content-between`}>
          <span><b>AI Scan:</b> {scanResult.target} - {scanResult.status} ({scanResult.confidence}%)</span>
          <button className="btn-close" onClick={() => setScanResult(null)}></button>
        </div>
      )}

      {userRole === 'admin' ? (
        /* ================= TAMPILAN ADMIN ================= */
        <>
          <div className="mb-5">
            <h5 className="fw-bold mb-3 d-flex align-items-center"><Clock size={20} className="me-2 text-warning"/> Log Peminjaman Aktif</h5>
            <div className="table-responsive bg-white rounded-4 shadow-sm border overflow-hidden text-center">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-warning">
                  <tr><th>Peminjam</th><th>Aset</th><th>Aksi</th></tr>
                </thead>
                <tbody>
                  {borrowLog.map((log) => (
                    <tr key={log.idLog}>
                      <td>{log.peminjam}</td><td>{log.barang}</td>
                      <td><button className="btn btn-sm btn-success rounded-pill px-3" onClick={() => {
                        const asset = assets.find(item => item.idAset === log.idAset);
                        if (asset) axios.post("http://localhost:8080/api/assets", { ...asset, statusKondisi: 'Baik' });
                        setBorrowLog(borrowLog.filter(item => item.idLog !== log.idLog));
                        fetchAssets();
                      }}>Selesai</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          
          {/* --- RINGKASAN STATISTIK ASET --- */}
          <div className="row mb-4 g-3 text-center text-white">
            <div className="col-md-3">
              <div className="card border-0 shadow-sm bg-primary p-3 rounded-4">
                <h6 className="small fw-bold text-uppercase opacity-75">Total Aset</h6>
                <h2 className="fw-black mb-0">{assets.length}</h2>
              </div>
            </div>
            
            <div className="col-md-3">
              <div className="card border-0 shadow-sm bg-info p-3 rounded-4 text-dark">
                <h6 className="small fw-bold text-uppercase opacity-75">Baru</h6>
                <h2 className="fw-black mb-0">
                  {assets.filter(a => a.statusKondisi === 'Baru').length}
                </h2>
              </div>
            </div>
            
            <div className="col-md-3">
              <div className="card border-0 shadow-sm bg-success p-3 rounded-4">
                <h6 className="small fw-bold text-uppercase opacity-75">Baik</h6>
                <h2 className="fw-black mb-0">
                  {assets.filter(a => a.statusKondisi === 'Baik').length}
                </h2>
              </div>
            </div>
            
            <div className="col-md-3">
              <div className="card border-0 shadow-sm bg-danger p-3 rounded-4">
                <h6 className="small fw-bold text-uppercase opacity-75">Rusak</h6>
                <h2 className="fw-black mb-0">
                  {assets.filter(a => a.statusKondisi === 'Rusak').length}
                </h2>
              </div>
            </div>
          </div>
          {/* --- ACTION BAR: SEARCH & ADD --- */}
          <div className="row mb-4 align-items-center g-3">
            <div className="col-md-4">
              <h5 className="fw-bold m-0 d-flex align-items-center">
                <List size={22} className="me-2 text-primary"/> Database Aset
              </h5>
            </div>
            
            <div className="col-md-5">
              <div className="input-group shadow-sm rounded-pill overflow-hidden border">
              <span className="input-group-text bg-white border-0 ps-3">
                <Search size={18} className="text-muted"/>
              </span>
              <input 
                type="text" 
                className="form-control border-0 py-2 shadow-none" 
                placeholder="Cari ID atau Nama Barang..." 
                value={searchTerm} // Menghubungkan ke state
                onChange={(e) => setSearchTerm(e.target.value)} // Mengubah state saat mengetik
              />
            </div>
            </div>

            <div className="col-md-3 text-md-end">
              <button className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm w-100 w-md-auto" 
                      onClick={() => { setShowForm(true); setIsEdit(false); setForm({idAset:'', namaBarang:'', statusKondisi:'Baru'}); }}>
                <Plus size={18} className="me-1"/> Tambah Aset
              </button>
            </div>
          </div>

          <div className="table-responsive bg-white rounded-4 shadow border-0 overflow-hidden text-center">
          <table className="table align-middle mb-0">
            <thead className="table-dark">
              <tr><th>ID</th><th>BARANG</th><th>STATUS</th><th>AI</th><th>AKSI</th></tr>
            </thead>
            <tbody>
              {/* GANTI assets.map MENJADI filteredAdminAssets.map */}
              {filteredAdminAssets.length > 0 ? filteredAdminAssets.map(a => (
                <tr key={a.idAset}>
                  <td>{a.idAset}</td>
                  <td>{a.namaBarang}</td>
                  <td>
                    <span className={`badge rounded-pill px-3 py-2 ${
                      a.statusKondisi === 'Baru' ? 'bg-info text-dark' : 
                      a.statusKondisi === 'Baik' ? 'bg-success' :        
                      a.statusKondisi === 'Rusak' ? 'bg-danger' :       
                      'bg-warning text-dark'                            
                    }`}>
                      {a.statusKondisi}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-sm btn-outline-primary" onClick={() => { setSelectedAsset(a); handleAIScan(a); }}>
                      <Camera size={14}/>
                    </button>
                  </td>
                  <td>
                    <button className="btn btn-sm text-warning me-2" onClick={() => { setForm(a); setIsEdit(true); setShowForm(true); }}>
                      <Edit3 size={18}/>
                    </button>
                    <button className="btn btn-sm text-danger" onClick={() => axios.delete(`http://localhost:8080/api/assets/${a.idAset}`).then(() => fetchAssets())}>
                      <Trash2 size={18}/>
                    </button>
                  </td>
                </tr>
              )) : (
                /* Tampilkan pesan jika barang tidak ditemukan saat dicari */
                <tr>
                  <td colSpan="5" className="py-5 text-muted italic">
                    Aset dengan kata kunci "{searchTerm}" tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        </>
      ) : (
        /* ================= TAMPILAN USER (WITH SEARCH) ================= */
        <div className="mt-5">
          <div className="row mb-5 align-items-center">
            <div className="col-md-6"><h2 className="fw-bold m-0">Asset Catalog</h2></div>
            <div className="col-md-6">
              <div className="input-group shadow-sm rounded-pill overflow-hidden border">
                <span className="input-group-text bg-white border-0 ps-4"><Search size={20} className="text-muted"/></span>
                <input type="text" className="form-control border-0 py-3 shadow-none" placeholder="Cari aset..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                {searchTerm && <button className="btn bg-white border-0 pe-4" onClick={() => setSearchTerm("")}><X size={18}/></button>}
              </div>
            </div>
          </div>

          <div className="row g-4 text-center">
            {filteredAssets.length > 0 ? filteredAssets.map(a => (
              <div className="col-md-4" key={a.idAset}>
                <div className="card h-100 border-0 shadow-sm p-4 rounded-4">
                  <Package size={50} className="text-primary opacity-25 mx-auto mb-3"/>
                  <h6 className="fw-bold">{a.namaBarang}</h6>
                  <div className="mt-auto">
                    <span className={`badge mb-3 rounded-pill bg-${a.statusKondisi === 'Dipinjam' ? 'warning text-dark' : 'dark'}`}>{a.statusKondisi}</span>
                    <button className="btn btn-primary w-100 rounded-pill fw-bold" disabled={a.statusKondisi !== 'Baik' && a.statusKondisi !== 'Baru'} onClick={() => { setSelectedAsset(a); setShowBorrowModal(true); }}>PINJAM</button>
                  </div>
                </div>
              </div>
            )) : (
              <div className="col-12 py-5 text-center text-muted">
                <Search size={50} className="opacity-25 mb-3 mx-auto d-block"/>
                <h5>Aset tidak ditemukan</h5>
              </div>
            )}
          </div>
        </div>
      )}


      
      {/* MODALS */}
      {showBorrowModal && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center" style={{ background: 'rgba(0,0,0,0.7)', zIndex: 1100 }}>
          <div className="card p-4 shadow-lg border-0 rounded-4" style={{ width: '350px' }}>
            <h5 className="fw-bold text-center mb-4">Pinjam {selectedAsset?.namaBarang}</h5>
            <input type="text" className="form-control mb-4" value={borrowerName} onChange={(e) => setBorrowerName(e.target.value)} placeholder="Nama Anda..." />
            <div className="d-flex gap-2">
              <button className="btn btn-light w-100 rounded-pill" onClick={() => setShowBorrowModal(false)}>BATAL</button>
              <button className="btn btn-primary w-100 rounded-pill" onClick={confirmPinjam}>PINJAM</button>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center" style={{ background: 'rgba(0,0,0,0.6)', zIndex: 1050 }}>
          <div className="card p-4 shadow-lg border-0 rounded-4" style={{ width: '400px' }}>
            <div className="d-flex justify-content-between mb-4">
              <h5 className="fw-bold">{isEdit ? 'Edit Aset' : 'Aset Baru'}</h5>
              <X onClick={() => setShowForm(false)} className="cursor-pointer" />
            </div>
            <form onSubmit={(e) => { e.preventDefault(); axios.post("http://localhost:8080/api/assets", form).then(() => { fetchAssets(); setShowForm(false); }); }}>
              <input type="text" className="form-control mb-3" value={form.idAset} onChange={e => setForm({...form, idAset: e.target.value})} disabled={isEdit} placeholder="ID Aset" required />
              <input type="text" className="form-control mb-3" value={form.namaBarang} onChange={e => setForm({...form, namaBarang: e.target.value})} placeholder="Nama Barang" required />
              <select className="form-select mb-4" value={form.statusKondisi} onChange={e => setForm({...form, statusKondisi: e.target.value})}><option value="Baru">Baru</option><option value="Baik">Baik</option><option value="Rusak">Rusak</option></select>
              <button className="btn btn-primary w-100 rounded-pill fw-bold">SIMPAN</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;