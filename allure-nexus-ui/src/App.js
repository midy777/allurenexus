import 'bootstrap/dist/css/bootstrap.min.css';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trash2, Edit3, Package, LogOut, AlertTriangle, List, CheckCircle, Shield, User } from 'lucide-react';

function App() {
  // =========================================================
  // 1. STATE MANAGEMENT
  // =========================================================
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState(null); 
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [assets, setAssets] = useState([]);
  const [viewMode, setViewMode] = useState(''); 
  const [searchTerm, setSearchTerm] = useState("");
  const [form, setForm] = useState({ idAset: '', namaBarang: '', statusKondisi: 'Baru' });
  const [borrowLog, setBorrowLog] = useState([]); 

  // =========================================================
  // 2. LOGIKA DATA & FUNGSIONALITAS
  // =========================================================
  const fetchAssets = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/assets");
      setAssets(response.data);
    } catch (error) { 
      console.error("Gagal sinkronisasi dengan server."); 
    }
  };

  useEffect(() => { if (isLoggedIn) fetchAssets(); }, [isLoggedIn]);

  // Statistik Dinamis (Dihitung sebelum render)
  const totalAset = assets.length;
  const asetBaru = assets.filter(a => a.statusKondisi === 'Baru').length;
  const asetBaik = assets.filter(a => a.statusKondisi === 'Baik').length;
  const asetRusak = assets.filter(a => a.statusKondisi === 'Rusak').length;

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginData.username === "admin" && loginData.password === "allure123") {
      setIsLoggedIn(true); setUserRole('admin'); setViewMode('admin');
    } else if (loginData.username === "user" && loginData.password === "nexus123") {
      setIsLoggedIn(true); setUserRole('user'); setViewMode('user');
    } else { alert("Login Gagal!"); }
  };

  const handlePinjamAset = async (asset) => {
    const namaPeminjam = window.prompt(`Masukkan Nama Peminjam:`);
    if (namaPeminjam) {
      try {
        const updatedAsset = { ...asset, statusKondisi: 'Dipinjam' };
        await axios.post("http://localhost:8080/api/assets", updatedAsset);
        setBorrowLog(prev => [...prev, { nama: namaPeminjam, barang: asset.namaBarang, tgl: new Date().toLocaleString(), idAset: asset.idAset }]);
        fetchAssets();
      } catch (error) { alert("Gagal memproses pinjaman."); }
    }
  };

  const handleSelesaiPinjam = async (index, log) => {
    try {
      const assetAsli = assets.find(a => a.idAset === log.idAset);
      if (assetAsli) {
        await axios.post("http://localhost:8080/api/assets", { ...assetAsli, statusKondisi: 'Baik' });
      }
      setBorrowLog(borrowLog.filter((_, i) => i !== index));
      fetchAssets();
    } catch (error) { alert("Gagal konfirmasi."); }
  };

  // =========================================================
  // 3. RENDER UI
  // =========================================================

  if (!isLoggedIn) {
    return (
      <div className="container d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
        <div className="card p-4 shadow-lg border-0 text-center" style={{ width: '380px', borderRadius: '25px' }}>
          <img src="/logo-allure.png" className="mx-auto mb-3" style={{ width: '75px' }} alt="logo" />
          <h3 className="fw-bold mb-4">Allure Nexus Login</h3>
          <form onSubmit={handleLogin}>
            <input type="text" className="form-control mb-3" placeholder="Username" onChange={(e) => setLoginData({...loginData, username: e.target.value})} required />
            <input type="password" className="form-control mb-4" placeholder="Password" onChange={(e) => setLoginData({...loginData, password: e.target.value})} required />
            <button type="submit" className="btn btn-primary w-100 fw-bold rounded-pill">LOG IN</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4 pb-5">
      {/* HEADER: Navigasi Eksklusif berdasarkan Role */}
      <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
        <div className="d-flex align-items-center">
          <img src="/logo-allure.png" style={{ width: '45px' }} className="me-3" alt="logo" />
          <div>
            <h4 className="fw-bold mb-0">Allure Nexus</h4>
            <nav className="small fw-bold text-primary text-uppercase">
              {/* Hanya tampilkan satu menu yang relevan dengan siapa yang login */}
              {userRole === 'admin' ? <span>Admin Panel</span> : <span>User Catalog</span>}
            </nav>
          </div>
        </div>
        <button className="btn btn-outline-danger btn-sm rounded-pill px-3 fw-bold" onClick={() => setIsLoggedIn(false)}>Sign Out</button>
      </div>

      {viewMode === 'admin' ? (
        /* ================= TAMPILAN ADMIN ================= */
        <>
          <div className="mb-5">
            <h5 className="fw-bold mb-3 d-flex align-items-center"><List size={22} className="me-2 text-primary"/> Aktifitas Peminjaman</h5>
            <div className="table-responsive shadow-sm rounded-4 bg-white text-center">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-dark">
                  <tr><th>Peminjam</th><th>Aset</th><th>Waktu Keluar</th><th>Aksi</th></tr>
                </thead>
                <tbody>
                  {borrowLog.length > 0 ? borrowLog.map((log, index) => (
                    <tr key={index}>
                      <td>{log.nama}</td><td>{log.barang}</td><td className="small">{log.tgl}</td>
                      <td><button className="btn btn-sm btn-success rounded-pill px-3 fw-bold shadow-sm" onClick={() => handleSelesaiPinjam(index, log)}>Selesai</button></td>
                    </tr>
                  )) : (
                    <tr><td colSpan="4" className="py-4 text-muted fst-italic">Belum ada peminjaman aktif.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="row mb-4 g-3 text-center text-white">
            <div className="col-md-3"><div className="card border-0 shadow bg-primary p-3 rounded-4"><h6>Total</h6><h2>{totalAset}</h2></div></div>
            <div className="col-md-3"><div className="card border-0 shadow bg-info p-3 rounded-4 text-dark"><h6>Baru</h6><h2>{asetBaru}</h2></div></div>
            <div className="col-md-3"><div className="card border-0 shadow bg-success p-3 rounded-4"><h6>Baik</h6><h2>{asetBaik}</h2></div></div>
            <div className="col-md-3"><div className="card border-0 shadow bg-danger p-3 rounded-4"><h6>Rusak</h6><h2>{asetRusak}</h2></div></div>
          </div>

          <div className="table-responsive shadow-sm rounded-4 bg-white text-center overflow-hidden">
             <table className="table table-hover align-middle mb-0 text-center">
               <thead className="table-light"><tr><th>ID</th><th>BARANG</th><th>STATUS</th><th>AKSI</th></tr></thead>
               <tbody>
                 {assets.map(a => (
                   <tr key={a.idAset}>
                     <td className="fw-bold text-secondary">{a.idAset}</td><td>{a.namaBarang}</td>
                     <td>
                        <span className={`badge px-3 py-2 rounded-pill bg-${
                          a.statusKondisi === 'Baru' ? 'info text-dark' : 
                          a.statusKondisi === 'Baik' ? 'success' : 
                          a.statusKondisi === 'Dipinjam' ? 'warning text-dark' : 'danger'
                        }`}>{a.statusKondisi}</span>
                     </td>
                     <td>
                        <button className="btn btn-sm text-warning me-2"><Edit3 size={18}/></button>
                        <button className="btn btn-sm text-danger"><Trash2 size={18}/></button>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
          </div>
        </>
      ) : (
        /* ================= TAMPILAN USER CATALOG ================= */
        <div className="mt-5">
          <h2 className="fw-bold mb-5">Asset Collection</h2>
          <div className="row g-4 text-center">
            {assets.map(a => (
              <div className="col-md-4" key={a.idAset}>
                <div className="card h-100 border-0 shadow-sm p-4 rounded-4">
                  <div className="bg-light mb-3 py-5 rounded-4"><Package size={50} className="text-primary opacity-25"/></div>
                  <h6 className="fw-bold">{a.namaBarang}</h6>
                  <div className="mt-auto">
                    <span className={`badge mb-3 rounded-pill px-3 py-2 ${
                      a.statusKondisi === 'Rusak' ? 'bg-danger' : 
                      a.statusKondisi === 'Dipinjam' ? 'bg-warning text-dark' : 'bg-dark'
                    }`}>
                      {a.statusKondisi === 'Rusak' ? 'MAINTENANCE' : 
                       a.statusKondisi === 'Dipinjam' ? 'IN USE' : 'AVAILABLE'}
                    </span>
                    <button 
                      className="btn btn-dark w-100 rounded-pill fw-bold" 
                      disabled={a.statusKondisi === 'Dipinjam' || a.statusKondisi === 'Rusak'}
                      onClick={() => handlePinjamAset(a)}
                    >
                      PINJAM SEKARANG
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;