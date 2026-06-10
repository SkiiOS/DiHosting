import { useState, useEffect } from 'react';
import './index.css';

interface PricingPlanProps {
  name: string;
  badge?: string;
  discount: string;
  originalPrice: string;
  currentPrice: string;
  bonus?: string;
  description: string;
  renewText: string;
  features: string[];
  buildWith: string[];
  connectGrow: string[];
  isPopular?: boolean;
  whyChoose?: string;
}

function PricingCard({ plan, onSelect }: { plan: PricingPlanProps, onSelect: (plan: PricingPlanProps) => void }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`plan ${plan.isPopular ? 'popular' : ''}`}>
      {plan.isPopular && <div className="popular-badge">Paling Populer</div>}
      
      <div className="discount-badge">
        {plan.badge ? `${plan.badge} • ${plan.discount}` : plan.discount}
      </div>
      
      <h3>{plan.name}</h3>
      <p className="plan-desc">{plan.description}</p>
      
      <div className="price-box">
        <del>{plan.originalPrice}</del>
        <div className="amount"><span>Rp</span> {plan.currentPrice} <span className="period">/bln</span></div>
        {plan.bonus && <div className="bonus-text">{plan.bonus}</div>}
      </div>
      
      <button className="btn btn-primary" onClick={() => onSelect(plan)}>Pilih Paket</button>
      <p className="renew-text">{plan.renewText}</p>

      {plan.whyChoose && (
        <div className="why-choose">
          <strong>Mengapa pilih paket ini?</strong>
          <p>{plan.whyChoose}</p>
        </div>
      )}

      <ul className="features-list">
        {plan.features.slice(0, 4).map((feat, i) => (
          <li key={i}><svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"></polyline></svg> {feat}</li>
        ))}
      </ul>

      {expanded && (
        <div className="expanded-features">
          <ul className="features-list">
            {plan.features.slice(4).map((feat, i) => (
              <li key={i}><svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"></polyline></svg> {feat}</li>
            ))}
          </ul>
          
          <div className="features-category">Buat dengan:</div>
          <ul className="features-list">
            {plan.buildWith.map((feat, i) => (
              <li key={i}><svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"></polyline></svg> {feat}</li>
            ))}
          </ul>

          <div className="features-category">Terhubung & berkembang:</div>
          <ul className="features-list">
            {plan.connectGrow.map((feat, i) => (
              <li key={i}><svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"></polyline></svg> {feat}</li>
            ))}
          </ul>
        </div>
      )}

      <button className="expand-btn" onClick={() => setExpanded(!expanded)}>
        {expanded ? 'Sembunyikan fitur' : 'Lihat semua fitur'}
        <svg style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: '0.3s' }} width="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
      </button>
    </div>
  );
}

function App() {
  const [currentPage, setCurrentPage] = useState<'home' | 'login' | 'admin'>('home');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [emails, setEmails] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [emailForm, setEmailForm] = useState({ name: '', sender_email: '', subject: '', message: '' });
  const [isSending, setIsSending] = useState(false);
  
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  
  // Checkout states
  const [selectedPlan, setSelectedPlan] = useState<PricingPlanProps | null>(null);
  const [domainName, setDomainName] = useState('');
  const [isPaying, setIsPaying] = useState(false);
  const [checkoutResult, setCheckoutResult] = useState<{key: string, message: string} | null>(null);

  const fetchAdminData = async () => {
    try {
      const resEmails = await fetch(`${API_URL}/api/emails`);
      const dataEmails = await resEmails.json();
      setEmails(dataEmails);

      const resOrders = await fetch(`${API_URL}/api/orders`);
      const dataOrders = await resOrders.json();
      setOrders(dataOrders);
    } catch (err) {
      console.error('Failed to fetch admin data', err);
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan || !domainName) return;
    setIsPaying(true);

    try {
      const res = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain_name: domainName,
          package_name: selectedPlan.name,
          price: selectedPlan.currentPrice
        })
      });
      const data = await res.json();
      if (res.ok) {
        setCheckoutResult({ key: data.generated_key, message: data.message });
      } else {
        alert('Gagal: ' + data.error);
      }
    } catch (err) {
      alert('Koneksi ke server gagal.');
    } finally {
      setIsPaying(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    try {
      const res = await fetch(`${API_URL}/api/emails`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailForm)
      });
      const data = await res.json();
      if (res.ok) {
        alert('Email berhasil dikirim!');
        setEmailForm({ name: '', sender_email: '', subject: '', message: '' });
      } else {
        alert('Gagal: ' + data.error);
      }
    } catch (err) {
      alert('Koneksi ke server database gagal. Pastikan backend server menyala.');
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    const loggedIn = localStorage.getItem('isLoggedIn');
    if (loggedIn === 'true') {
      setIsLoggedIn(true);
    }
  }, []);

  const plans: PricingPlanProps[] = [
    {
      name: "Single",
      discount: "Diskon 86%",
      originalPrice: "Rp 89.900",
      currentPrice: "12.900",
      description: "Cocok untuk proyek simpel atau pemula yang ingin onlinekan website pertama.",
      renewText: "Beli paket 48 bulan seharga Rp619.200 (harga normal Rp4.315.200). Biaya perpanjangan Rp54.900/bln.",
      features: ["1 website", "Domain Gratis", "10 GB SSD storage", "Gratis backup mingguan", "CDN", "Solusi ecommerce bawaan", "Tool AI", "Bantuan prioritas 24/7 dari para ahli"],
      buildWith: ["AI website builder", "Drag-and-drop website builder", "WordPress", "Node.js"],
      connectGrow: ["Gratis mailbox", "AI email marketing"]
    },
    {
      name: "Premium",
      discount: "Diskon 77%",
      bonus: "+3 bulan gratis",
      originalPrice: "Rp 109.900",
      currentPrice: "24.900",
      description: "Cocok untuk kreator atau brand kecil yang ingin performa website lebih stabil.",
      renewText: "Beli paket 48 bulan seharga Rp1.195.200 (harga normal Rp5.275.200). Biaya perpanjangan Rp84.900/bln.",
      features: ["3 website", "Gratis domain selama 1 tahun", "20 GB SSD storage", "Gratis backup mingguan", "CDN", "Solusi ecommerce bawaan", "Tool AI", "Bantuan prioritas 24/7 dari para ahli"],
      buildWith: ["AI website builder", "Drag-and-drop website builder", "WordPress", "Node.js"],
      connectGrow: ["2 mailbox per website, gratis 1 tahun", "AI email marketing"]
    },
    {
      name: "Unlimited",
      badge: "Penawaran spesial",
      discount: "Diskon 70%",
      bonus: "+3 bulan gratis",
      isPopular: true,
      originalPrice: "Rp 129.900",
      currentPrice: "38.900",
      description: "Lebih fleksibel dengan adanya tool AI, bantuan prioritas, dan website unlimited.",
      renewText: "Beli paket 48 bulan seharga Rp1.867.200 (harga normal Rp6.235.200). Biaya perpanjangan Rp121.900/bln.",
      whyChoose: "Solusi lengkap untuk proyek jangka panjang. Semua sudah tersedia.",
      features: ["Unlimited website", "Gratis domain selama 1 tahun", "50 GB NVMe storage", "Backup harian + mudah pulihkan data", "CDN", "Solusi ecommerce bawaan", "Tool AI", "Bantuan prioritas 24/7 dari para ahli"],
      buildWith: ["AI website builder (30 kredit)", "Drag-and-drop website builder", "WordPress", "Node.js"],
      connectGrow: ["Unlimited mailbox per website, gratis 1 tahun", "Gratis AI email marketing 1 tahun"]
    },
    {
      name: "Cloud Startup",
      discount: "Diskon 65%",
      bonus: "+3 bulan gratis",
      originalPrice: "Rp 329.900",
      currentPrice: "116.900",
      description: "Pilihan terbaik untuk agensi atau website dengan traffic tinggi.",
      renewText: "Beli paket 48 bulan seharga Rp5.611.200 (harga normal Rp15.835.200). Biaya perpanjangan Rp310.900/bln.",
      features: ["100 website", "Gratis domain selama 1 tahun", "100 GB NVMe storage", "Backup harian dan sesuai kebutuhan", "CDN", "Solusi ecommerce bawaan", "Tool AI", "Bantuan prioritas 24/7 dari para ahli"],
      buildWith: ["AI website builder (30 kredit)", "Drag-and-drop website builder", "WordPress", "Node.js"],
      connectGrow: ["10 mailbox per website, gratis 1 tahun", "Gratis AI email marketing 1 tahun"]
    }
  ];

  return (
    <>
      {/* Navigation */}
      <nav>
        <a href="#" className="logo" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="var(--primary)">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
          Di<span>Hosting</span>
        </a>
        <div className="nav-links">
          <a href="#pricing" onClick={() => setCurrentPage('home')}>Hosting</a>
          <a href="#vps" onClick={() => setCurrentPage('home')}>VPS</a>
          <a href="#domain" onClick={() => setCurrentPage('home')}>Domain</a>
          <a href="#email" onClick={() => setCurrentPage('home')}>Email</a>
          <a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('admin'); fetchAdminData(); }} style={{ fontWeight: 'bold', color: 'var(--primary)' }}>Admin (Inbox)</a>
        </div>
        <div>
          {isLoggedIn ? (
            <a href="#" className="btn btn-outline" onClick={(e) => { 
              e.preventDefault(); 
              localStorage.removeItem('isLoggedIn'); 
              setIsLoggedIn(false); 
              alert('Berhasil Logout');
            }}>Logout</a>
          ) : (
            <a href="#" className="btn btn-outline" onClick={(e) => { e.preventDefault(); setCurrentPage('login'); }}>Login</a>
          )}
        </div>
      </nav>

      {/* Pages */}
      {currentPage === 'home' && (
        <main className="page-fade-in">
          <section className="hero">
            <div className="blob-1"></div>
            <div className="blob-2"></div>
            <div className="hero-content">
              <div className="price-badge">Diskon hingga 75% 🎉</div>
              <h1>Bikin Website Jadi Cepat, Aman & Mudah</h1>
              <p>Penyedia Web Hosting dengan performa server terbaik, harga terjangkau, dan dukungan pelanggan 24/7. Gratis Domain & SSL.</p>
              <a href="#pricing" className="btn btn-primary">Mulai Sekarang</a>
              <p style={{ marginTop: '20px', fontSize: '0.95rem', color: '#6c757d', fontWeight: 500 }}>
                <svg style={{ verticalAlign: 'middle', marginRight: '5px' }} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#20c997" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg> Garansi 30 Hari Uang Kembali
              </p>
            </div>
            <div className="hero-image">
              <svg width="450" height="320" viewBox="0 0 450 320" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="25" y="30" width="400" height="260" rx="12" fill="white" stroke="#e9ecef" strokeWidth="2"/>
                <rect x="25" y="30" width="400" height="40" rx="12" fill="#f8f9fa" stroke="#e9ecef" strokeWidth="2"/>
                <circle cx="50" cy="50" r="5" fill="#ff477e"/>
                <circle cx="70" cy="50" r="5" fill="#feca57"/>
                <circle cx="90" cy="50" r="5" fill="#20c997"/>
                <rect x="50" y="100" width="150" height="15" rx="5" fill="#e9ecef"/>
                <rect x="50" y="130" width="100" height="10" rx="5" fill="#e9ecef"/>
                
                <rect x="50" y="170" width="160" height="90" rx="8" fill="var(--bg-light)"/>
                <rect x="220" y="170" width="160" height="90" rx="8" fill="var(--bg-light)"/>
                
                <circle cx="90" cy="215" r="20" fill="var(--primary)" opacity="0.2"/>
                <circle cx="260" cy="215" r="20" fill="var(--secondary)" opacity="0.2"/>
                
                <rect x="130" y="205" width="60" height="8" rx="4" fill="#ced4da"/>
                <rect x="130" y="220" width="40" height="6" rx="3" fill="#ced4da"/>
                
                <rect x="300" y="205" width="60" height="8" rx="4" fill="#ced4da"/>
                <rect x="300" y="220" width="40" height="6" rx="3" fill="#ced4da"/>
                
                <rect x="360" y="80" width="80" height="40" rx="20" fill="white" stroke="#e9ecef" strokeWidth="2" filter="drop-shadow(0 5px 10px rgba(0,0,0,0.05))"/>
                <circle cx="380" cy="100" r="8" fill="#20c997"/>
                <rect x="395" y="98" width="30" height="4" rx="2" fill="#adb5bd"/>
              </svg>
            </div>
          </section>
          
          <section className="pricing" id="pricing">
            <h2 className="pricing-title">Pilihan paket dan harga</h2>
            <p className="pricing-subtitle">Hosting untuk segala website<br/>Jaminan 30 hari uang kembali • Batalkan kapan saja • Bantuan 24/7</p>

            <div className="pricing-cards">
              {plans.map((plan, idx) => (
                <PricingCard key={idx} plan={plan} onSelect={(p) => { setSelectedPlan(p); setCheckoutResult(null); setDomainName(''); }} />
              ))}
            </div>
          </section>

          {/* Checkout Modal */}
          {selectedPlan && (
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
              <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '12px', width: '90%', maxWidth: '500px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
                {checkoutResult ? (
                  <div style={{ textAlign: 'center' }}>
                    <svg className="success-checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
                      <circle cx="26" cy="26" r="25" fill="none" />
                      <path fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
                    </svg>
                    <h2 style={{ color: '#20c997', marginBottom: '10px' }}>Pembayaran Berhasil!</h2>
                    <p>Terima kasih telah berlangganan paket <strong>{selectedPlan.name}</strong> untuk domain <strong>{domainName}</strong>.</p>
                    <div style={{ margin: '20px 0', padding: '15px', backgroundColor: '#f8f9fa', border: '2px dashed var(--primary)', borderRadius: '8px' }}>
                      <p style={{ margin: 0, fontSize: '0.9rem', color: '#6c757d' }}>Ini adalah License Key Anda:</p>
                      <h3 style={{ margin: '10px 0 0 0', letterSpacing: '2px', color: 'var(--primary)' }}>{checkoutResult.key}</h3>
                    </div>
                    <button className="btn btn-primary" onClick={() => setSelectedPlan(null)}>Tutup</button>
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                      <h2 style={{ margin: 0 }}>Checkout Paket {selectedPlan.name}</h2>
                      <button onClick={() => setSelectedPlan(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
                    </div>
                    <p style={{ color: '#6c757d', marginBottom: '20px' }}>Total yang harus dibayar: <strong>Rp {selectedPlan.currentPrice}/bln</strong></p>
                    
                    <form onSubmit={handleCheckout}>
                      <div className="form-group">
                        <label>Masukkan Nama Domain Baru Anda</label>
                        <input 
                          type="text" 
                          placeholder="contoh: websitekeren.com" 
                          value={domainName}
                          onChange={(e) => setDomainName(e.target.value)}
                          required 
                        />
                      </div>
                      <button type="submit" className="btn btn-primary w-100" disabled={isPaying} style={{ marginTop: '10px' }}>
                        {isPaying ? 'Memproses...' : 'Bayar Sekarang'}
                      </button>
                    </form>
                  </>
                )}
              </div>
            </div>
          )}

          <section className="pricing" id="vps" style={{ backgroundColor: '#f8f9fa', marginTop: '40px' }}>
            <h2 className="pricing-title">Layanan VPS</h2>
            <p className="pricing-subtitle">Server virtual pribadi dengan performa maksimal untuk aplikasi Anda.</p>
            <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d', border: '2px dashed #dee2e6', borderRadius: '12px', maxWidth: '800px', margin: '0 auto' }}>
              <h3>🚀 Fitur VPS Segera Hadir</h3>
              <p>Kami sedang menyiapkan server berkecepatan tinggi untuk kebutuhan Anda.</p>
            </div>
          </section>

          <section className="pricing" id="domain" style={{ marginTop: '40px' }}>
            <h2 className="pricing-title">Buat domainmu sendiri</h2>
            <p className="pricing-subtitle">Dapatkan identitas unik untuk website Anda dengan ekstensi domain populer.</p>
            <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d', border: '2px dashed #dee2e6', borderRadius: '12px', maxWidth: '800px', margin: '0 auto' }}>
              <h3>🌐 Fitur Pencarian Domain Segera Hadir</h3>
              <p>Temukan domain impianmu dengan harga termurah di sini.</p>
            </div>
          </section>

          <section className="pricing" id="email" style={{ backgroundColor: '#f8f9fa', marginTop: '40px', paddingBottom: '60px' }}>
            <h2 className="pricing-title">Email Bisnis Profesional</h2>
            <p className="pricing-subtitle">Hubungi kami melalui alamat email resmi kami di <strong>Dihosting@linux.com</strong></p>
            <div style={{ padding: '40px', backgroundColor: 'white', borderRadius: '12px', maxWidth: '600px', margin: '0 auto', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
              <h3 style={{ marginBottom: '20px', textAlign: 'center' }}>Kirim Pesan ke Kami</h3>
              <form onSubmit={handleEmailSubmit}>
                <div className="form-group">
                  <label>Nama Anda</label>
                  <input type="text" value={emailForm.name} onChange={e => setEmailForm({...emailForm, name: e.target.value})} required placeholder="Masukkan nama" />
                </div>
                <div className="form-group">
                  <label>Email Anda</label>
                  <input type="email" value={emailForm.sender_email} onChange={e => setEmailForm({...emailForm, sender_email: e.target.value})} required placeholder="contoh@email.com" />
                </div>
                <div className="form-group">
                  <label>Subjek</label>
                  <input type="text" value={emailForm.subject} onChange={e => setEmailForm({...emailForm, subject: e.target.value})} required placeholder="Subjek pesan" />
                </div>
                <div className="form-group">
                  <label>Pesan</label>
                  <textarea value={emailForm.message} onChange={e => setEmailForm({...emailForm, message: e.target.value})} required placeholder="Tulis pesan Anda di sini..." style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ced4da', minHeight: '120px' }}></textarea>
                </div>
                <button type="submit" className="btn btn-primary w-100" disabled={isSending}>
                  {isSending ? 'Mengirim...' : 'Kirim Pesan'}
                </button>
              </form>
            </div>
          </section>
        </main>
      )}

      {currentPage === 'admin' && (
        <main className="page-fade-in" style={{ padding: '40px 20px', maxWidth: '1000px', margin: '0 auto', minHeight: '60vh' }}>
          <h2>Admin Dashboard</h2>
          <button className="btn btn-outline" onClick={fetchAdminData} style={{ marginBottom: '20px' }}>Refresh Data</button>

          <h3 style={{ marginTop: '20px', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>Daftar Pesanan Hosting (Orders)</h3>
          <p>Tersimpan di SQLite Server.</p>
          <div style={{ overflowX: 'auto', marginBottom: '40px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', boxShadow: '0 5px 15px rgba(0,0,0,0.05)' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--secondary)', color: 'white', textAlign: 'left' }}>
                  <th style={{ padding: '12px' }}>ID Order</th>
                  <th style={{ padding: '12px' }}>Nama Domain</th>
                  <th style={{ padding: '12px' }}>Paket Hosting</th>
                  <th style={{ padding: '12px' }}>License Key</th>
                  <th style={{ padding: '12px' }}>Harga</th>
                  <th style={{ padding: '12px' }}>Waktu Beli</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '20px', textAlign: 'center', color: '#6c757d' }}>Belum ada pesanan masuk.</td>
                  </tr>
                ) : (
                  orders.map(order => (
                    <tr key={order.id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '12px' }}>{order.id}</td>
                      <td style={{ padding: '12px', fontWeight: 'bold' }}>{order.domain_name}</td>
                      <td style={{ padding: '12px' }}>{order.package_name}</td>
                      <td style={{ padding: '12px', fontFamily: 'monospace', color: 'var(--primary)' }}>{order.generated_key}</td>
                      <td style={{ padding: '12px' }}>Rp {order.price}</td>
                      <td style={{ padding: '12px', fontSize: '0.85rem' }}>{new Date(order.created_at).toLocaleString('id-ID')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          <h3 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px' }}>Pesan Kontak Masuk (Inbox)</h3>
          <p>Daftar pesan yang dikirim dari form kontak.</p>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', boxShadow: '0 5px 15px rgba(0,0,0,0.05)' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--primary)', color: 'white', textAlign: 'left' }}>
                  <th style={{ padding: '12px' }}>ID</th>
                  <th style={{ padding: '12px' }}>Nama</th>
                  <th style={{ padding: '12px' }}>Email Pengirim</th>
                  <th style={{ padding: '12px' }}>Subjek</th>
                  <th style={{ padding: '12px' }}>Pesan</th>
                  <th style={{ padding: '12px' }}>Waktu</th>
                </tr>
              </thead>
              <tbody>
                {emails.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '20px', textAlign: 'center', color: '#6c757d' }}>Belum ada email masuk.</td>
                  </tr>
                ) : (
                  emails.map(email => (
                    <tr key={email.id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '12px' }}>{email.id}</td>
                      <td style={{ padding: '12px', fontWeight: 'bold' }}>{email.name}</td>
                      <td style={{ padding: '12px' }}>{email.sender_email}</td>
                      <td style={{ padding: '12px' }}>{email.subject}</td>
                      <td style={{ padding: '12px', maxWidth: '200px' }}>{email.message}</td>
                      <td style={{ padding: '12px', fontSize: '0.85rem' }}>{new Date(email.created_at).toLocaleString('id-ID')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </main>
      )}

      {currentPage === 'login' && (
        <main className="login-page page-fade-in">
          <div className="login-container">
            <h2>Masuk ke Akun Anda</h2>
            <p>Kelola layanan hosting dan domain Anda.</p>
            <form onSubmit={(e) => { 
              e.preventDefault(); 
              localStorage.setItem('isLoggedIn', 'true');
              setIsLoggedIn(true);
              alert('Login Berhasil! Sesi disimpan.'); 
              setCurrentPage('home'); 
            }}>
              <div className="form-group">
                <label>Email</label>
                <input type="email" placeholder="contoh@email.com" required />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type="password" placeholder="••••••••" required />
              </div>
              <button type="submit" className="btn btn-primary w-100">Login</button>
            </form>
            <div className="login-footer">
              <a href="#">Lupa password?</a>
              <p>Belum punya akun? <a href="#">Daftar sekarang</a></p>
            </div>
          </div>
        </main>
      )}

      {/* Footer */}
      <footer className="site-footer">
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', textAlign: 'left' }}>
          <div style={{ marginBottom: '10px' }}>
            <p style={{ margin: '0 0 5px 0', fontWeight: 'bold' }}>&copy; 2026 DiHosting. Web Hosting Server & Domain</p>
            <p style={{ fontSize: '0.85rem', margin: '0 0 10px 0', opacity: 0.8 }}>Tugas PAS IPAS - LKPD Project</p>
            <div style={{ display: 'flex', gap: '15px', fontSize: '0.85rem', opacity: 0.9 }}>
              <span>📞 082220452910</span>
              <a href="https://instagram.com/miiff.za" target="_blank" rel="noreferrer" style={{ color: 'white', textDecoration: 'none' }}>📸 @miiff.za</a>
            </div>
          </div>
          <div>
            <a href="#email" onClick={() => setCurrentPage('home')} style={{ color: 'white', textDecoration: 'none', border: '1px solid rgba(255,255,255,0.5)', padding: '8px 16px', borderRadius: '4px', fontSize: '0.9rem', transition: '0.3s' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>Contact Us</a>
          </div>
        </div>
      </footer>
    </>
  );
}

export default App;
