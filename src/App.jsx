import { useState, useRef, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.REACT_APP_SUPABASE_URL,
  process.env.REACT_APP_SUPABASE_ANON_KEY
);

// ════════════════════════════════════════════════════════════════════════════
// XAIROD ADMIN PANEL — v2.0
// Implements PRD-CAIROD-001 v2.0: Image Upload (F-070/F-075), Google Places
// Autocomplete (F-083), API Health monitoring. Rebranded cairod → Xairod.
// ════════════════════════════════════════════════════════════════════════════

const TELEGRAM_URL = "https://t.me/ckairod";
// Set in .env as REACT_APP_GOOGLE_MAPS_KEY — domain-restricted to admin.xairod.com
const GOOGLE_MAPS_KEY = typeof process!=="undefined" && process.env ? process.env.REACT_APP_GOOGLE_MAPS_KEY : "";

// ── MOCK DATA ──────────────────────────────────────────────────────────────
// ── COLORS & STYLES ───────────────────────────────────────────────────────
const C = {
  g:"#0A6B3E", gl:"#E8F5EE", gd:"#064D2C", gdd:"#03311A",
  mint:"#4DD994", gold:"#C8861A", goldb:"#F5C550", goldl:"#FEF9EE",
  ink:"#0D0A05", gray:"#666", mid:"#444", wht:"#FEFCF7",
  sand:"#F7F0E3", sand2:"#EDE4CC", blue:"#2471A3", bluel:"#EBF4FA",
  purp:"#8E44AD", purpl:"#F3EAF9", red:"#C0392B", redl:"#FDECEA",
  bg:"#F0EBE0",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700;9..144,900&family=Outfit:wght@400;500;600;700;800&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:'Outfit',sans-serif;background:#F0EBE0;color:#0D0A05;min-height:100vh;}
  button{cursor:pointer;font-family:'Outfit',sans-serif;}
  input,select,textarea{font-family:'Outfit',sans-serif;}

  .admin-layout{display:flex;min-height:100vh;}

  /* SIDEBAR */
  .sidebar{width:240px;background:#03311A;display:flex;flex-direction:column;position:fixed;top:0;left:0;height:100vh;z-index:100;overflow-y:auto;}
  .sidebar::-webkit-scrollbar{display:none;}
  .sidebar-logo{padding:20px 18px 16px;border-bottom:1px solid rgba(255,255,255,0.06);}
  .sidebar-logo-text{font-family:'Fraunces',serif;font-size:24px;font-weight:900;display:flex;align-items:baseline;}
  .sidebar-logo-text .x{color:#4DD994;}
  .sidebar-logo-text .r{color:#FEFCF7;}
  .sidebar-logo-text .d{color:#F5C550;}
  .sidebar-badge{font-size:9px;font-weight:800;color:#4DD994;background:rgba(77,217,148,0.1);border:1px solid rgba(77,217,148,0.2);padding:2px 7px;border-radius:10px;margin-left:8px;letter-spacing:1px;align-self:center;}
  .sidebar-nav{flex:1;padding:12px 0;}
  .nav-section{padding:10px 18px 4px;font-size:9px;font-weight:800;color:rgba(254,252,247,0.25);letter-spacing:2px;text-transform:uppercase;}
  .nav-item{display:flex;align-items:center;gap:10px;padding:9px 18px;cursor:pointer;border:none;background:none;width:100%;text-align:left;border-radius:0;transition:background 0.15s;font-size:13px;font-weight:500;color:rgba(254,252,247,0.55);}
  .nav-item:hover{background:rgba(255,255,255,0.05);color:rgba(254,252,247,0.85);}
  .nav-item.active{background:rgba(10,107,62,0.35);color:#4DD994;font-weight:700;}
  .nav-item.active .nav-icon{opacity:1;}
  .nav-icon{font-size:15px;opacity:0.6;flex-shrink:0;}
  .nav-badge{margin-left:auto;background:#C0392B;color:white;font-size:9px;font-weight:800;padding:1px 6px;border-radius:10px;}
  .sidebar-footer{padding:14px 18px;border-top:1px solid rgba(255,255,255,0.06);}
  .sidebar-user{display:flex;align-items:center;gap:10px;}
  .sidebar-avatar{width:32px;height:32px;background:linear-gradient(135deg,#0A6B3E,#4DD994);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0;}
  .sidebar-user-info{flex:1;min-width:0;}
  .sidebar-user-name{font-size:11px;font-weight:700;color:#FEFCF7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .sidebar-user-role{font-size:9px;color:rgba(254,252,247,0.4);}

  /* MAIN */
  .main{margin-left:240px;flex:1;display:flex;flex-direction:column;min-height:100vh;}
  .topbar{background:white;border-bottom:1px solid #EDE4CC;padding:14px 28px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:50;}
  .topbar-title{font-family:'Fraunces',serif;font-size:20px;font-weight:700;color:#0D0A05;}
  .topbar-right{display:flex;align-items:center;gap:12px;}
  .topbar-search{display:flex;align-items:center;gap:8px;background:#F0EBE0;border-radius:8px;padding:7px 12px;border:1px solid #EDE4CC;}
  .topbar-search input{border:none;background:none;outline:none;font-size:13px;color:#0D0A05;width:180px;}
  .topbar-date{font-size:12px;color:#888;font-weight:500;}
  .content{padding:24px 28px;flex:1;}

  /* CARDS */
  .kpi-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:24px;}
  .kpi-card{background:white;border-radius:12px;padding:18px 20px;border:1px solid #EDE4CC;}
  .kpi-card.green{background:#E8F5EE;border-color:#0A6B3E;}
  .kpi-card.gold{background:#FEF9EE;border-color:#C8861A;}
  .kpi-card.blue{background:#EBF4FA;border-color:#2471A3;}
  .kpi-card.red{background:#FDECEA;border-color:#C0392B;}
  .kpi-label{font-size:10px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;}
  .kpi-value{font-family:'Fraunces',serif;font-size:32px;font-weight:900;margin-bottom:4px;line-height:1;}
  .kpi-card.green .kpi-value{color:#0A6B3E;}
  .kpi-card.gold .kpi-value{color:#C8861A;}
  .kpi-card.blue .kpi-value{color:#2471A3;}
  .kpi-card.red .kpi-value{color:#C0392B;}
  .kpi-sub{font-size:11px;color:#888;}

  /* TABLES */
  .panel{background:white;border-radius:12px;border:1px solid #EDE4CC;overflow:hidden;margin-bottom:20px;}
  .panel-header{padding:16px 20px;border-bottom:1px solid #EDE4CC;display:flex;align-items:center;justify-content:space-between;}
  .panel-title{font-size:14px;font-weight:700;color:#0D0A05;}
  .panel-actions{display:flex;gap:8px;align-items:center;}
  table{width:100%;border-collapse:collapse;}
  th{padding:10px 16px;text-align:left;font-size:10px;font-weight:800;color:#888;text-transform:uppercase;letter-spacing:0.5px;background:#F7F0E3;border-bottom:1px solid #EDE4CC;}
  td{padding:11px 16px;font-size:13px;color:#444;border-bottom:1px solid #F7F0E3;}
  tr:last-child td{border-bottom:none;}
  tr:hover td{background:#FAFAF8;}

  /* BADGES */
  .badge{display:inline-flex;align-items:center;gap:3px;font-size:10px;font-weight:700;padding:2px 8px;border-radius:20px;}
  .badge-green{background:#E8F5EE;color:#0A6B3E;}
  .badge-gold{background:#FEF9EE;color:#C8861A;}
  .badge-red{background:#FDECEA;color:#C0392B;}
  .badge-blue{background:#EBF4FA;color:#2471A3;}
  .badge-gray{background:#F0F0F0;color:#666;}
  .badge-purp{background:#F3EAF9;color:#8E44AD;}

  /* BUTTONS */
  .btn{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:8px;font-size:12px;font-weight:700;border:none;cursor:pointer;transition:all 0.15s;}
  .btn-primary{background:#0A6B3E;color:white;}
  .btn-primary:hover{background:#064D2C;}
  .btn-gold{background:#C8861A;color:white;}
  .btn-gold:hover{background:#A06814;}
  .btn-outline{background:white;color:#0A6B3E;border:1.5px solid #0A6B3E;}
  .btn-outline:hover{background:#E8F5EE;}
  .btn-danger{background:white;color:#C0392B;border:1.5px solid #C0392B;}
  .btn-danger:hover{background:#FDECEA;}
  .btn-sm{padding:4px 10px;font-size:11px;}
  .btn-icon{padding:6px;border-radius:6px;background:#F0EBE0;color:#444;border:1px solid #EDE4CC;font-size:13px;}
  .btn-icon:hover{background:#EDE4CC;}

  /* FORMS */
  .form-group{margin-bottom:14px;}
  .form-label{display:block;font-size:11px;font-weight:700;color:#666;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.5px;}
  .form-input{width:100%;padding:9px 12px;border:1.5px solid #EDE4CC;border-radius:8px;font-size:13px;color:#0D0A05;background:white;outline:none;transition:border-color 0.2s;}
  .form-input:focus{border-color:#0A6B3E;}
  .form-select{width:100%;padding:9px 12px;border:1.5px solid #EDE4CC;border-radius:8px;font-size:13px;color:#0D0A05;background:white;outline:none;appearance:none;}
  .form-textarea{width:100%;padding:9px 12px;border:1.5px solid #EDE4CC;border-radius:8px;font-size:13px;color:#0D0A05;background:white;outline:none;resize:vertical;min-height:80px;}
  .form-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
  .form-grid-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;}
  .form-check{display:flex;align-items:center;gap:8px;font-size:13px;}
  .form-check input{width:16px;height:16px;accent-color:#0A6B3E;}

  /* MODAL */
  .modal-bg{position:fixed;inset:0;background:rgba(0,0,0,0.45);z-index:200;display:flex;align-items:center;justify-content:center;padding:20px;}
  .modal{background:white;border-radius:16px;width:100%;max-width:560px;max-height:90vh;overflow-y:auto;box-shadow:0 24px 80px rgba(0,0,0,0.2);}
  .modal-header{padding:18px 22px 14px;border-bottom:1px solid #EDE4CC;display:flex;align-items:center;justify-content:space-between;}
  .modal-title{font-family:'Fraunces',serif;font-size:18px;font-weight:700;}
  .modal-close{background:none;border:none;font-size:20px;color:#888;cursor:pointer;line-height:1;}
  .modal-body{padding:20px 22px;}
  .modal-footer{padding:14px 22px;border-top:1px solid #EDE4CC;display:flex;gap:8px;justify-content:flex-end;}

  /* TOGGLE */
  .toggle{position:relative;display:inline-block;width:36px;height:20px;}
  .toggle input{opacity:0;width:0;height:0;}
  .toggle-slider{position:absolute;cursor:pointer;inset:0;background:#E0DDD8;border-radius:20px;transition:0.2s;}
  .toggle-slider:before{content:'';position:absolute;height:14px;width:14px;left:3px;bottom:3px;background:white;border-radius:50%;transition:0.2s;}
  input:checked+.toggle-slider{background:#0A6B3E;}
  input:checked+.toggle-slider:before{transform:translateX(16px);}

  /* CHARTS */
  .chart-bar{display:flex;align-items:flex-end;gap:6px;height:120px;padding-bottom:4px;}
  .chart-col{display:flex;flex-direction:column;align-items:center;gap:4px;flex:1;}
  .chart-bar-fill{border-radius:4px 4px 0 0;width:100%;transition:height 0.3s;}
  .chart-label{font-size:9px;color:#888;font-weight:600;}

  /* ALERTS */
  .alert{padding:12px 16px;border-radius:8px;font-size:12px;font-weight:600;display:flex;align-items:center;gap:8px;margin-bottom:14px;}
  .alert-success{background:#E8F5EE;color:#0A6B3E;border:1px solid #0A6B3E;}
  .alert-warn{background:#FEF9EE;color:#C8861A;border:1px solid #C8861A;}
  .alert-error{background:#FDECEA;color:#C0392B;border:1px solid #C0392B;}

  /* MISC */
  .divider{height:1px;background:#EDE4CC;margin:16px 0;}
  .empty-state{text-align:center;padding:48px 20px;color:#888;}
  .empty-icon{font-size:36px;margin-bottom:12px;}
  .empty-text{font-size:13px;}
  .tag{display:inline-block;padding:1px 7px;border-radius:4px;font-size:10px;font-weight:700;}
  .rating-stars{color:#C8861A;font-size:11px;}
  .two-col{display:grid;grid-template-columns:1fr 1fr;gap:20px;}
  .three-col{display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px;}
  .section-title{font-family:'Fraunces',serif;font-size:18px;font-weight:700;margin-bottom:16px;}
  .filter-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;}
  .filter-chip{padding:5px 12px;border-radius:20px;font-size:11px;font-weight:700;border:1.5px solid #EDE4CC;background:white;color:#666;cursor:pointer;transition:all 0.15s;}
  .filter-chip.active{background:#0A6B3E;color:white;border-color:#0A6B3E;}
  .search-input{display:flex;align-items:center;gap:8px;background:white;border:1.5px solid #EDE4CC;border-radius:8px;padding:7px 12px;font-size:13px;}
  .search-input input{border:none;background:none;outline:none;font-size:13px;color:#0D0A05;}

  /* IMAGE UPLOAD (F-070, F-075) */
  .upload-zone{border:2px dashed #EDE4CC;border-radius:10px;padding:20px;text-align:center;cursor:pointer;transition:border-color 0.2s;background:#FAFAF8;}
  .upload-zone:hover{border-color:#0A6B3E;background:#F0FAF4;}
  .upload-zone.dragover{border-color:#0A6B3E;background:#E8F5EE;}
  .img-thumb-grid{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;}
  .img-thumb{position:relative;width:72px;height:72px;border-radius:8px;overflow:hidden;border:1px solid #EDE4CC;}
  .img-thumb img{width:100%;height:100%;object-fit:cover;}
  .img-thumb-remove{position:absolute;top:2px;right:2px;width:18px;height:18px;border-radius:50%;background:rgba(0,0,0,0.6);color:white;border:none;font-size:11px;cursor:pointer;display:flex;align-items:center;justify-content:center;}
  .img-thumb-progress{position:absolute;inset:0;background:rgba(255,255,255,0.85);display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:#0A6B3E;}
  .img-count-badge{display:inline-flex;align-items:center;gap:3px;font-size:10px;font-weight:700;color:#666;}

  /* ADDRESS AUTOCOMPLETE (F-083) */
  .autocomplete-wrap{position:relative;}
  .autocomplete-list{position:absolute;top:100%;left:0;right:0;background:white;border:1px solid #EDE4CC;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,0.1);z-index:10;max-height:180px;overflow-y:auto;margin-top:2px;}
  .autocomplete-item{padding:9px 12px;font-size:12px;cursor:pointer;border-bottom:1px solid #F7F0E3;}
  .autocomplete-item:last-child{border-bottom:none;}
  .autocomplete-item:hover{background:#F0FAF4;}
  .autocomplete-badge{font-size:9px;color:#888;background:#F0EBE0;padding:1px 6px;border-radius:4px;margin-left:6px;}

  /* API STATUS WIDGET */
  .api-status-row{display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid #F7F0E3;font-size:12px;}
  .api-status-row:last-child{border-bottom:none;}
  .api-status-dot{width:7px;height:7px;border-radius:50%;background:#0A6B3E;display:inline-block;margin-right:6px;}

  /* SCROLLBAR */
  ::-webkit-scrollbar{width:4px;height:4px;}
  ::-webkit-scrollbar-track{background:transparent;}
  ::-webkit-scrollbar-thumb{background:#EDE4CC;border-radius:4px;}

  @media(max-width:900px){
    .sidebar{width:60px;}
    .sidebar-logo-text .r,.sidebar-logo-text .d,.sidebar-badge{display:none;}
    .nav-item span{display:none;}
    .nav-badge{display:none;}
    .main{margin-left:60px;}
    .kpi-grid{grid-template-columns:1fr 1fr;}
    .form-grid,.form-grid-3,.two-col,.three-col{grid-template-columns:1fr;}
  }
`;

// ── COMPONENTS ───────────────────────────────────────────────────────────

const Badge = ({type, children}) => <span className={`badge badge-${type}`}>{children}</span>;

const Toggle = ({checked, onChange}) => (
  <label className="toggle">
    <input type="checkbox" checked={checked} onChange={e=>onChange(e.target.checked)}/>
    <span className="toggle-slider"/>
  </label>
);

const Modal = ({title, onClose, children, footer}) => (
  <div className="modal-bg" onClick={onClose}>
    <div className="modal" onClick={e=>e.stopPropagation()}>
      <div className="modal-header">
        <div className="modal-title">{title}</div>
        <button className="modal-close" onClick={onClose}>×</button>
      </div>
      <div className="modal-body">{children}</div>
      {footer && <div className="modal-footer">{footer}</div>}
    </div>
  </div>
);

// ── PAGES ────────────────────────────────────────────────────────────────

function Dashboard() {
  const[stats,setStats]=useState({users:0,listings:0,activeListing:0,pendingListing:0,waitlist:0,leads:0,businesses:0,pendingBiz:0,completedBookings:0,totalCommission:0});
  const[recentListings,setRecentListings]=useState([]);
  const[recentLeads,setRecentLeads]=useState([]);
  const[loading,setLoading]=useState(true);

  useEffect(()=>{
    const load=async()=>{
      const[
        {count:users},
        {count:listings},
        {count:activeListing},
        {count:pendingListing},
        {count:waitlist},
        {count:leads},
        {count:businesses},
        {count:pendingBiz},
        {data:bookings},
        {data:recentL},
        {data:recentLd},
      ]=await Promise.all([
        supabase.from("profiles").select("id",{count:"exact",head:true}),
        supabase.from("listings").select("id",{count:"exact",head:true}),
        supabase.from("listings").select("id",{count:"exact",head:true}).eq("status","active"),
        supabase.from("listings").select("id",{count:"exact",head:true}).eq("status","pending"),
        supabase.from("waitlist").select("id",{count:"exact",head:true}),
        supabase.from("leads").select("id",{count:"exact",head:true}),
        supabase.from("business_accounts").select("id",{count:"exact",head:true}),
        supabase.from("business_accounts").select("id",{count:"exact",head:true}).eq("status","pending"),
        supabase.from("bookings").select("commission_amount").eq("status","completed"),
        supabase.from("listings").select("id,name,category,status,created_at").order("created_at",{ascending:false}).limit(5),
        supabase.from("leads").select("id,ref,listing_name,status,created_at").order("created_at",{ascending:false}).limit(5),
      ]);
      const totalCommission=(bookings||[]).reduce((s,b)=>s+(b.commission_amount||0),0);
      setStats({
        users:users||0,listings:listings||0,activeListing:activeListing||0,
        pendingListing:pendingListing||0,waitlist:waitlist||0,leads:leads||0,
        businesses:businesses||0,pendingBiz:pendingBiz||0,
        completedBookings:(bookings||[]).length,totalCommission
      });
      setRecentListings(recentL||[]);
      setRecentLeads(recentLd||[]);
      setLoading(false);
    };
    load();
  },[]);

  if(loading) return <div style={{padding:40,textAlign:"center",color:"#888"}}>Loading dashboard…</div>;

  return (
    <div>
      {/* KPIs — all real numbers from Supabase */}
      <div className="kpi-grid">
        <div className="kpi-card green">
          <div className="kpi-label">Total Users</div>
          <div className="kpi-value">{stats.users}</div>
          <div className="kpi-sub">Registered profiles</div>
        </div>
        <div className="kpi-card gold">
          <div className="kpi-label">Commission Earned</div>
          <div className="kpi-value">{stats.totalCommission.toLocaleString()} EGP</div>
          <div className="kpi-sub">{stats.completedBookings} completed deals</div>
        </div>
        <div className="kpi-card blue">
          <div className="kpi-label">Live Listings</div>
          <div className="kpi-value">{stats.activeListing}</div>
          <div className="kpi-sub">{stats.pendingListing} pending review</div>
        </div>
        <div className="kpi-card red">
          <div className="kpi-label">Total Leads</div>
          <div className="kpi-value">{stats.leads}</div>
          <div className="kpi-sub">{stats.waitlist} on waitlist</div>
        </div>
      </div>

      <div className="two-col">
        {/* Businesses overview */}
        <div className="panel">
          <div className="panel-header"><div className="panel-title">🏢 Businesses</div></div>
          <div style={{padding:"16px 20px"}}>
            {[
              {label:"Total Registered",value:stats.businesses,color:"#0A6B3E"},
              {label:"Pending Approval",value:stats.pendingBiz,color:"#C8861A"},
              {label:"Active on Platform",value:stats.businesses-stats.pendingBiz,color:"#2471A3"},
              {label:"Deals Completed",value:stats.completedBookings,color:"#8E44AD"},
            ].map(row=>(
              <div key={row.label} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:"1px solid #F0EBE0"}}>
                <span style={{fontSize:12,color:"#555"}}>{row.label}</span>
                <span style={{fontFamily:"Fraunces,serif",fontSize:20,fontWeight:900,color:row.color}}>{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Platform health */}
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">⚙️ Platform Status</div>
            <Badge type="green">✓ LIVE</Badge>
          </div>
          <div style={{padding:"6px 20px 16px"}}>
            {[
              ["Authentication","Live"],
              ["Listings","Live"],
              ["Business Portal","Live"],
              ["KYC Documents","Live"],
              ["Realtime Chat","Live"],
              ["Service Requests","Live"],
              ["Paystack Payments","Live"],
            ].map(([area,status])=>(
              <div key={area} className="api-status-row">
                <span><span className="api-status-dot" style={{background:status==="Pending"?"#C8861A":"#0A6B3E"}}/>  {area}</span>
                <Badge type={status==="Pending"?"gold":"green"}>
                  {status==="Pending"?"⏳ "+status:"✓ "+status}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="two-col">
        {/* Recent listings */}
        <div className="panel">
          <div className="panel-header"><div className="panel-title">🗂️ Recent Listings</div></div>
          {recentListings.length===0?(
            <div style={{padding:24,textAlign:"center",color:"#888",fontSize:12}}>No listings yet</div>
          ):(
            <table>
              <thead><tr><th>Business</th><th>Category</th><th>Status</th></tr></thead>
              <tbody>
                {recentListings.map(l=>(
                  <tr key={l.id}>
                    <td style={{fontWeight:600}}>{l.name}</td>
                    <td><Badge type="gray">{l.category}</Badge></td>
                    <td>{l.status==="active"?<Badge type="green">Active</Badge>:<Badge type="gold">Pending</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Recent leads */}
        <div className="panel">
          <div className="panel-header"><div className="panel-title">📥 Recent Leads</div></div>
          {recentLeads.length===0?(
            <div style={{padding:24,textAlign:"center",color:"#888",fontSize:12}}>No leads yet</div>
          ):(
            <table>
              <thead><tr><th>Ref</th><th>Listing</th><th>Status</th></tr></thead>
              <tbody>
                {recentLeads.map(l=>(
                  <tr key={l.id}>
                    <td style={{fontFamily:"monospace",fontSize:10,color:"#0A6B3E",fontWeight:700}}>{l.ref}</td>
                    <td style={{fontWeight:600,maxWidth:120,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{l.listing_name}</td>
                    <td><Badge type={l.status==="converted"?"green":l.status==="new"?"blue":"gold"}>{l.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}


function UsersManager() {
  const [users, setUsers] = useState([]);
  useEffect(()=>{
    supabase.from("profiles").select("*").order("created_at",{ascending:false})
      .then(({data})=>{if(data)setUsers(data);});
  },[]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);

  const filtered = users.filter(u=>{
    const s = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const f = filter==="all" || u.plan===filter || u.status===filter;
    return s && f;
  });

  const toggleStatus = (id) => {
    setUsers(prev=>prev.map(u=>u.id===id?{...u,status:u.status==="active"?"suspended":"active"}:u));
  };

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
        <div className="section-title">User Management</div>
        <div style={{display:"flex",gap:8}}>
          {[{label:"Total",val:users.length,color:"#0A6B3E"},{label:"Premium",val:users.filter(u=>u.plan==="premium").length,color:"#2471A3"},{label:"Suspended",val:users.filter(u=>u.status==="suspended").length,color:"#C0392B"}].map(({label,val,color})=>(
            <div key={label} style={{background:"white",border:`1.5px solid ${color}`,borderRadius:8,padding:"6px 14px",textAlign:"center"}}>
              <div style={{fontSize:18,fontWeight:900,color}}>{val}</div>
              <div style={{fontSize:10,color:"#888",fontWeight:700}}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div className="filter-bar">
            {["all","free","premium","active","suspended"].map(f=>(
              <button key={f} className={`filter-chip${filter===f?" active":""}`} onClick={()=>setFilter(f)}>
                {f.charAt(0).toUpperCase()+f.slice(1)}
              </button>
            ))}
          </div>
          <div className="search-input">
            <span>🔍</span>
            <input placeholder="Search users..." value={search} onChange={e=>setSearch(e.target.value)}/>
          </div>
        </div>
        <table>
          <thead><tr><th>User</th><th>Nationality</th><th>Plan</th><th>City</th><th>Reviews</th><th>Posts</th><th>Joined</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map(u=>(
              <tr key={u.id}>
                <td>
                  <div style={{fontWeight:700}}>{u.name}</div>
                  <div style={{fontSize:11,color:"#888"}}>{u.email}</div>
                </td>
                <td><Badge type="gray">🌍 {u.nationality}</Badge></td>
                <td>{u.plan==="premium"?<Badge type="blue">⭐ Premium</Badge>:<Badge type="gray">Free</Badge>}</td>
                <td style={{fontSize:12}}>{u.city}</td>
                <td style={{fontWeight:700,color:"#C8861A"}}>{u.reviews}</td>
                <td style={{fontWeight:700,color:"#0A6B3E"}}>{u.posts}</td>
                <td style={{fontSize:11,color:"#888"}}>{u.joined}</td>
                <td>{u.status==="active"?<Badge type="green">Active</Badge>:<Badge type="red">Suspended</Badge>}</td>
                <td>
                  <div style={{display:"flex",gap:4}}>
                    <button className="btn btn-sm btn-outline" onClick={()=>setSelected(u)}>View</button>
                    <button className={`btn btn-sm ${u.status==="active"?"btn-danger":"btn-outline"}`} onClick={()=>toggleStatus(u.id)}>
                      {u.status==="active"?"Suspend":"Restore"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <Modal title={`User Profile — ${selected.name}`} onClose={()=>setSelected(null)}>
          <div style={{display:"flex",gap:16,alignItems:"center",marginBottom:20}}>
            <div style={{width:56,height:56,background:"linear-gradient(135deg,#0A6B3E,#4DD994)",borderRadius:14,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24}}>🧑🏾</div>
            <div>
              <div style={{fontWeight:800,fontSize:16}}>{selected.name}</div>
              <div style={{fontSize:12,color:"#888"}}>{selected.email}</div>
              <div style={{marginTop:4}}>{selected.plan==="premium"?<Badge type="blue">⭐ Premium</Badge>:<Badge type="gray">Free</Badge>}</div>
            </div>
          </div>
          <div className="form-grid">
            {[["Nationality",`🌍 ${selected.nationality}`],["City",selected.city],["Joined",selected.joined],["Status",selected.status],["Reviews Written",selected.reviews],["Posts Made",selected.posts]].map(([k,v])=>(
              <div key={k} style={{background:"#F7F0E3",borderRadius:8,padding:"10px 12px"}}>
                <div style={{fontSize:10,fontWeight:700,color:"#888",marginBottom:3}}>{k}</div>
                <div style={{fontSize:13,fontWeight:700}}>{v}</div>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}

function QAModeration() {
  const [posts, setPosts] = useState([]);
  useEffect(()=>{
    supabase.from("community_questions").select("*,profiles(name)").order("created_at",{ascending:false})
      .then(({data})=>{if(data)setPosts(data);});
  },[]);
  const [filter, setFilter] = useState("all");

  const filtered = posts.filter(p=>{
    if(filter==="flagged") return p.flagged;
    if(filter==="unanswered") return !p.answered;
    if(filter==="answered") return p.answered;
    return true;
  });

  const removePost = (id) => setPosts(prev=>prev.filter(p=>p.id!==id));
  const markAnswered = (id) => setPosts(prev=>prev.map(p=>p.id===id?{...p,answered:true,flagged:false}:p));
  const unflag = (id) => setPosts(prev=>prev.map(p=>p.id===id?{...p,flagged:false}:p));

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
        <div className="section-title">Community Q&A Moderation</div>
        <div style={{display:"flex",gap:8}}>
          <div style={{background:"#FDECEA",border:"1.5px solid #C0392B",borderRadius:8,padding:"6px 14px",textAlign:"center"}}>
            <div style={{fontSize:18,fontWeight:900,color:"#C0392B"}}>{posts.filter(p=>p.flagged).length}</div>
            <div style={{fontSize:10,color:"#888",fontWeight:700}}>Flagged</div>
          </div>
          <div style={{background:"#FEF9EE",border:"1.5px solid #C8861A",borderRadius:8,padding:"6px 14px",textAlign:"center"}}>
            <div style={{fontSize:18,fontWeight:900,color:"#C8861A"}}>{posts.filter(p=>!p.answered).length}</div>
            <div style={{fontSize:10,color:"#888",fontWeight:700}}>Unanswered</div>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div className="filter-bar">
            {["all","flagged","unanswered","answered"].map(f=>(
              <button key={f} className={`filter-chip${filter===f?" active":""}`} onClick={()=>setFilter(f)}>
                {f.charAt(0).toUpperCase()+f.slice(1)}
                {f==="flagged"&&posts.filter(p=>p.flagged).length>0&&
                  <span style={{marginLeft:4,background:"#C0392B",color:"white",borderRadius:10,padding:"0 5px",fontSize:9}}>
                    {posts.filter(p=>p.flagged).length}
                  </span>}
              </button>
            ))}
          </div>
        </div>
        <table>
          <thead><tr><th>Question</th><th>Author</th><th>Category</th><th>Replies</th><th>Status</th><th>Posted</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map(q=>(
              <tr key={q.id} style={q.flagged?{background:"#FFF5F5"}:{}}>
                <td>
                  <div style={{fontWeight:600,maxWidth:280,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{q.question}</div>
                  {q.flagged&&<Badge type="red">⚠️ Flagged</Badge>}
                </td>
                <td style={{fontSize:12}}>{q.user}</td>
                <td><Badge type="gray">{q.category}</Badge></td>
                <td style={{fontWeight:700,color:"#0A6B3E"}}>{q.replies}</td>
                <td>{q.answered?<Badge type="green">✓ Answered</Badge>:<Badge type="gold">Pending</Badge>}</td>
                <td style={{fontSize:11,color:"#888"}}>{q.created}</td>
                <td>
                  <div style={{display:"flex",gap:4}}>
                    {!q.answered&&<button className="btn btn-sm btn-outline" onClick={()=>markAnswered(q.id)}>Mark Answered</button>}
                    {q.flagged&&<button className="btn btn-sm btn-outline" onClick={()=>unflag(q.id)}>Unflag</button>}
                    <button className="btn btn-sm btn-danger" onClick={()=>removePost(q.id)}>Remove</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length===0&&<div className="empty-state"><div className="empty-icon">🤝</div><div className="empty-text">No posts in this category</div></div>}
      </div>
    </div>
  );
}

function Revenue() {
  const[data,setData]=useState({paid:[],unpaid:[],pending:[],allBookings:[]});
  const[loading,setLoading]=useState(true);

  useEffect(()=>{
    supabase.from("bookings").select("*,service_requests(listing_name,listing_category,user_id)")
      .order("created_at",{ascending:false})
      .then(({data:rows})=>{
        if(!rows){setLoading(false);return;}
        setData({
          paid:      rows.filter(b=>b.payment_status==="paid"),
          unpaid:    rows.filter(b=>!b.payment_status||b.payment_status==="unpaid"),
          pending:   rows.filter(b=>b.status==="in_progress"&&b.payment_status==="paid"),
          allBookings:rows,
        });
        setLoading(false);
      });
  },[]);

  const totalPaid     = data.paid.reduce((s,b)=>s+(b.gross_amount||0),0);
  const totalCommission = data.paid.reduce((s,b)=>s+(b.commission_amount||0),0);
  const pendingPayout = data.pending.reduce((s,b)=>s+(b.payout_amount||0),0);
  const thisMonth     = data.paid.filter(b=>new Date(b.paid_at||b.created_at).getMonth()===new Date().getMonth());
  const monthRevenue  = thisMonth.reduce((s,b)=>s+(b.commission_amount||0),0);

  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
        <div className="section-title" style={{marginBottom:0}}>Revenue — Commission Model</div>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <div style={{width:8,height:8,borderRadius:"50%",background:"#0A6B3E"}}/>
          <span style={{fontSize:11,fontWeight:700,color:"#0A6B3E"}}>Paystack: Live ✓</span>
        </div>
      </div>

      {loading?<div style={{padding:40,textAlign:"center",color:"#888"}}>Loading payment data…</div>:<>

      <div className="kpi-grid">
        <div className="kpi-card gold">
          <div className="kpi-label">Total GMV (All Payments)</div>
          <div className="kpi-value">{totalPaid.toLocaleString()} NGN</div>
          <div className="kpi-sub">Gross transaction value via Paystack</div>
        </div>
        <div className="kpi-card green">
          <div className="kpi-label">Xairod Commission Earned</div>
          <div className="kpi-value">{totalCommission.toLocaleString()} NGN</div>
          <div className="kpi-sub">{data.paid.length} paid bookings · All time</div>
        </div>
        <div className="kpi-card blue">
          <div className="kpi-label">This Month Commission</div>
          <div className="kpi-value">{monthRevenue.toLocaleString()} NGN</div>
          <div className="kpi-sub">{thisMonth.length} transactions this month</div>
        </div>
        <div className="kpi-card green">
          <div className="kpi-label">Pending Business Payouts</div>
          <div className="kpi-value">{pendingPayout.toLocaleString()} NGN</div>
          <div className="kpi-sub">{data.pending.length} jobs in progress</div>
        </div>
      </div>

      {/* Paystack transactions */}
      <div className="panel" style={{marginBottom:20}}>
        <div className="panel-header">
          <div className="panel-title">💳 Paystack Transactions</div>
          <Badge type="green">Live via Paystack</Badge>
        </div>
        {data.paid.length===0?(
          <div style={{padding:32,textAlign:"center",color:"#888",fontSize:12}}>No paid transactions yet. Once users pay for bookings, they will appear here.</div>
        ):(
          <table>
            <thead><tr><th>Paystack Ref</th><th>Service</th><th>Gross</th><th>Commission</th><th>Payout</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {data.paid.slice(0,20).map(b=>(
                <tr key={b.id}>
                  <td style={{fontFamily:"monospace",fontSize:10,color:"#0A6B3E"}}>{b.paystack_ref||b.payment_ref||"—"}</td>
                  <td style={{fontWeight:600,fontSize:11}}>{b.service_requests?.listing_name||b.service_description?.slice(0,30)||"—"}</td>
                  <td style={{fontWeight:700,color:"#0A6B3E"}}>{(b.gross_amount||0).toLocaleString()} {b.currency||"NGN"}</td>
                  <td style={{fontWeight:700,color:"#C8861A"}}>{(b.commission_amount||0).toLocaleString()}</td>
                  <td style={{fontSize:11,color:"#888"}}>{(b.payout_amount||0).toLocaleString()}</td>
                  <td><Badge type={b.status==="completed"?"green":b.status==="in_progress"?"gold":"blue"}>{b.status}</Badge></td>
                  <td style={{fontSize:10,color:"#888"}}>{b.paid_at?new Date(b.paid_at).toLocaleDateString():"—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div style={{padding:"12px 20px",background:"#E8F5EE",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{fontWeight:700,fontSize:13}}>Total Commission Earned</span>
          <span style={{fontWeight:900,fontSize:20,color:"#0A6B3E"}}>{totalCommission.toLocaleString()} NGN</span>
        </div>
      </div>

      {/* Pending payouts to businesses */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">📤 Business Payouts Due</div>
          <Badge type="gold">Process every Friday</Badge>
        </div>
        {data.pending.length===0?(
          <div style={{padding:24,textAlign:"center",color:"#888",fontSize:12}}>No payouts pending</div>
        ):(
          <table>
            <thead><tr><th>Business</th><th>Service</th><th>Payout Due</th><th>Booking Status</th><th>Payment Ref</th></tr></thead>
            <tbody>
              {data.pending.map(b=>(
                <tr key={b.id}>
                  <td style={{fontWeight:600}}>{b.service_requests?.listing_name||"—"}</td>
                  <td style={{fontSize:11}}>{b.service_description?.slice(0,30)||"—"}</td>
                  <td style={{fontWeight:800,color:"#C8861A"}}>{(b.payout_amount||0).toLocaleString()} {b.currency||"NGN"}</td>
                  <td><Badge type="gold">{b.status}</Badge></td>
                  <td style={{fontFamily:"monospace",fontSize:10}}>{b.paystack_ref||b.payment_ref||"—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      </>}
    </div>
  );
}

// ─── UNIVERSITIES MANAGER ────────────────────────────────────────────────────

// ─── LEADS MANAGER ───────────────────────────────────────────────────────────

// ─── KYC REVIEW MANAGER ──────────────────────────────────────────────────────
function KYCManager(){
  const[businesses,setBusinesses]=useState([]);
  const[loading,setLoading]=useState(true);
  const[toast,setToast]=useState(null);
  const[viewingDocs,setViewingDocs]=useState(null);
  const[docUrls,setDocUrls]=useState({});
  const[rejectModal,setRejectModal]=useState(null);
  const[rejectReason,setRejectReason]=useState("");

  const showToast=(msg,type="success")=>{setToast({msg,type});setTimeout(()=>setToast(null),3000);};

  useEffect(()=>{
    supabase.from("business_accounts")
      .select("*,kyc_documents(*)")
      .in("kyc_status",["submitted","approved","rejected"])
      .order("kyc_submitted_at",{ascending:false})
      .then(({data})=>{if(data)setBusinesses(data);setLoading(false);});
  },[]);

  const loadDocUrls=async(biz)=>{
    const urls={};
    for(const doc of biz.kyc_documents||[]){
      const{data}=await supabase.storage.from("kyc-documents").createSignedUrl(doc.file_path,3600);
      if(data?.signedUrl) urls[doc.id]=data.signedUrl;
    }
    setDocUrls(urls);
    setViewingDocs(biz);
  };

  const approveKYC=async(biz)=>{
    const{error:apErr}=await supabase.from("business_accounts").update({
      kyc_status:"approved",kyc_reviewed_at:new Date().toISOString(),status:"active"
    }).eq("id",biz.id);
    if(apErr){showToast("Could not approve: "+apErr.message,"error");return;}
    await supabase.from("kyc_documents").update({status:"approved"}).eq("business_id",biz.id);
    // Create / link the public listing so the business, its photos and details appear on xairod.com
    const{error:listErr}=await supabase.rpc("ensure_listing_for_business",{p_business:biz.id});
    await supabase.from("notifications").insert({
      user_id:biz.user_id,icon:"✅",
      message:`Your business "${biz.name}" has been verified and is now live on Xairod!`,
      type:"kyc_approved"
    });
    // Send approval email as the signed-in admin (the function rejects the public key)
    (async()=>{
      try{
        const{data:sess}=await supabase.auth.getSession();
        const token=sess&&sess.session&&sess.session.access_token;
        if(!token) return;
        await fetch(`${process.env.REACT_APP_SUPABASE_URL}/functions/v1/send-email`,{
          method:"POST",
          headers:{"Content-Type":"application/json","Authorization":`Bearer ${token}`},
          body:JSON.stringify({to:biz.email,template:"account_approved",data:{name:biz.name,commission_rate:String(biz.commission_rate||12)}})
        });
      }catch(e){/* email is best-effort */}
    })();
    setBusinesses(prev=>prev.map(b=>b.id===biz.id?{...b,kyc_status:"approved",status:"active"}:b));
    setViewingDocs(null);
    showToast(listErr?"Business verified and activated, but its public listing was NOT created ("+listErr.message+"). Run phase-b.sql, then use + Add Listing or approve again.":"✅ Business verified, public listing created, email queued.",listErr?"error":"success");
  };

  const rejectKYC=async(biz)=>{
    if(!rejectReason.trim()) return;
    const{error:rjErr}=await supabase.from("business_accounts").update({
      kyc_status:"rejected",kyc_reviewed_at:new Date().toISOString(),
      kyc_rejection_reason:rejectReason,status:"pending"
    }).eq("id",biz.id);
    if(rjErr){showToast("Could not reject: "+rjErr.message,"error");return;}
    await supabase.from("kyc_documents").update({status:"rejected",rejection_reason:rejectReason})
      .eq("business_id",biz.id);
    await supabase.from("notifications").insert({
      user_id:biz.user_id,icon:"❌",
      message:`KYC for "${biz.name}" was not approved. Reason: ${rejectReason}. Please resubmit correct documents.`,
      type:"kyc_rejected"
    });
    setBusinesses(prev=>prev.map(b=>b.id===biz.id?{...b,kyc_status:"rejected"}:b));
    setViewingDocs(null);setRejectModal(null);setRejectReason("");
    showToast("KYC rejected — business notified","error");
  };

  const KSC={submitted:"#C8861A",approved:"#0A6B3E",rejected:"#C0392B"};
  const pending=businesses.filter(b=>b.kyc_status==="submitted");

  return(
    <div>
      {toast&&<div className={"alert alert-"+toast.type} style={{marginBottom:16}}>{toast.msg}</div>}
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:20}}>
        {[
          {l:"Pending Review",v:pending.length,c:"#C8861A"},
          {l:"Approved",v:businesses.filter(b=>b.kyc_status==="approved").length,c:"#0A6B3E"},
          {l:"Rejected",v:businesses.filter(b=>b.kyc_status==="rejected").length,c:"#C0392B"},
        ].map(s=>(
          <div key={s.l} style={{background:"white",borderRadius:12,padding:"14px 16px",border:"1.5px solid #EDE4CC",textAlign:"center"}}>
            <div style={{fontFamily:"Fraunces,serif",fontSize:28,fontWeight:900,color:s.c}}>{s.v}</div>
            <div style={{fontSize:11,fontWeight:700,color:"#888",marginTop:2}}>{s.l}</div>
          </div>
        ))}
      </div>

      {pending.length>0&&(
        <div style={{background:"rgba(200,134,26,0.08)",border:"1px solid rgba(200,134,26,0.2)",borderRadius:10,padding:"12px 16px",marginBottom:16}}>
          <div style={{fontSize:12,color:"#C8861A",fontWeight:700}}>⚡ {pending.length} business{pending.length>1?"es":""} awaiting KYC review</div>
          <div style={{fontSize:10,color:"rgba(200,134,26,0.7)",marginTop:3}}>Health businesses require extra scrutiny before approval.</div>
        </div>
      )}

      {loading?<div style={{padding:40,textAlign:"center",color:"#888"}}>Loading…</div>:
      businesses.length===0?<div style={{padding:40,textAlign:"center",color:"#888"}}>No KYC submissions yet</div>:
      businesses.map(biz=>(
        <div key={biz.id} style={{background:"white",border:"1px solid #EDE4CC",borderLeft:"4px solid "+(KSC[biz.kyc_status]||"#888"),borderRadius:12,padding:16,marginBottom:12}}>
          <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:10}}>
            <div>
              <div style={{fontFamily:"Fraunces,serif",fontSize:15,fontWeight:700}}>{biz.name}</div>
              <div style={{fontSize:11,color:"#888",marginTop:2}}>{biz.category_label||biz.category} · {biz.city} · {biz.email}</div>
              <div style={{fontSize:10,color:"#aaa",marginTop:2}}>Submitted: {biz.kyc_submitted_at?new Date(biz.kyc_submitted_at).toLocaleString():"—"}</div>
              {biz.kyc_rejection_reason&&<div style={{fontSize:10,color:"#C0392B",marginTop:3,fontWeight:600}}>Last rejection: {biz.kyc_rejection_reason}</div>}
            </div>
            <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:5}}>
              <span style={{background:(KSC[biz.kyc_status]||"#888")+"18",color:KSC[biz.kyc_status]||"#888",padding:"3px 9px",borderRadius:20,fontSize:10,fontWeight:800,textTransform:"uppercase"}}>{biz.kyc_status}</span>
              {biz.category==="health"&&<span style={{background:"rgba(192,57,43,0.1)",color:"#C0392B",padding:"2px 7px",borderRadius:20,fontSize:9,fontWeight:800}}>⚠️ HIGH RISK</span>}
            </div>
          </div>

          <div style={{marginBottom:10}}>
            <div style={{fontSize:10,fontWeight:700,color:"#888",marginBottom:6}}>Documents submitted ({(biz.kyc_documents||[]).length}):</div>
            <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
              {(biz.kyc_documents||[]).map(doc=>(
                <span key={doc.id} style={{background:"#F7F0E3",border:"1px solid #EDE4CC",borderRadius:6,padding:"3px 9px",fontSize:10,fontWeight:600,color:"#555"}}>
                  📄 {doc.document_type.replace(/_/g," ")} <span style={{color:doc.status==="approved"?"#0A6B3E":doc.status==="rejected"?"#C0392B":"#C8861A",fontWeight:800}}>{doc.status==="approved"?"✓":doc.status==="rejected"?"✗":"⏳"}</span>
                </span>
              ))}
              {(!biz.kyc_documents||biz.kyc_documents.length===0)&&<span style={{fontSize:10,color:"#888"}}>No documents found</span>}
            </div>
          </div>

          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            <button onClick={()=>loadDocUrls(biz)}
              style={{padding:"7px 16px",borderRadius:8,border:"1.5px solid #0A6B3E",background:"transparent",color:"#0A6B3E",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"Outfit,sans-serif"}}>
              🔍 Review Documents
            </button>
            {biz.kyc_status==="submitted"&&(
              <>
                <button onClick={()=>approveKYC(biz)}
                  style={{padding:"7px 16px",borderRadius:8,border:"none",background:"#0A6B3E",color:"white",fontSize:11,fontWeight:800,cursor:"pointer",fontFamily:"Outfit,sans-serif"}}>
                  ✅ Approve & Activate
                </button>
                <button onClick={()=>setRejectModal(biz)}
                  style={{padding:"7px 16px",borderRadius:8,border:"1px solid rgba(192,57,43,0.3)",background:"rgba(192,57,43,0.06)",color:"#C0392B",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"Outfit,sans-serif"}}>
                  ✗ Reject
                </button>
              </>
            )}
          </div>
        </div>
      ))}

      {/* Document Viewer Overlay */}
      {viewingDocs&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
          <div style={{background:"white",borderRadius:16,padding:24,width:"100%",maxWidth:520,maxHeight:"90vh",overflowY:"auto"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <div style={{fontFamily:"Fraunces,serif",fontSize:18,fontWeight:800}}>KYC Documents — {viewingDocs.name}</div>
              <button onClick={()=>{setViewingDocs(null);setDocUrls({});}} style={{background:"none",border:"none",fontSize:20,cursor:"pointer",color:"#888"}}>×</button>
            </div>
            <div style={{background:"rgba(192,57,43,0.06)",border:"1px solid rgba(192,57,43,0.15)",borderRadius:8,padding:"8px 12px",marginBottom:14,fontSize:10,color:"#C0392B",fontWeight:600}}>
              🔒 Signed URLs expire in 60 minutes. Do not share these links.
            </div>
            {(viewingDocs.kyc_documents||[]).map(doc=>(
              <div key={doc.id} style={{borderBottom:"1px solid #EDE4CC",paddingBottom:12,marginBottom:12}}>
                <div style={{fontWeight:700,fontSize:12,marginBottom:4,textTransform:"capitalize"}}>{doc.document_type.replace(/_/g," ")}</div>
                <div style={{fontSize:10,color:"#888",marginBottom:8}}>{doc.file_name} · {new Date(doc.submitted_at).toLocaleDateString()}</div>
                {docUrls[doc.id]?(
                  /\.(jpg|jpeg|png)$/i.test(doc.file_name||"")?(
                    <img src={docUrls[doc.id]} alt={doc.document_type} style={{width:"100%",maxHeight:280,objectFit:"contain",borderRadius:8,border:"1px solid #EDE4CC",marginBottom:8}}/>
                  ):(
                    <a href={docUrls[doc.id]} target="_blank" rel="noopener noreferrer"
                      style={{display:"block",padding:"10px 14px",background:"#F7F0E3",border:"1px solid #EDE4CC",borderRadius:8,fontSize:12,fontWeight:700,color:"#0A6B3E",textDecoration:"none"}}>
                      📄 Open PDF ↗
                    </a>
                  )
                ):<div style={{fontSize:11,color:"#888"}}>⏳ Loading…</div>}
              </div>
            ))}
            {viewingDocs.kyc_status==="submitted"&&(
              <div style={{display:"flex",gap:10,marginTop:8}}>
                <button onClick={()=>approveKYC(viewingDocs)}
                  style={{flex:2,padding:"10px",borderRadius:10,border:"none",background:"#0A6B3E",color:"white",fontWeight:800,fontSize:13,cursor:"pointer",fontFamily:"Outfit,sans-serif"}}>
                  ✅ Approve & Activate
                </button>
                <button onClick={()=>{setRejectModal(viewingDocs);setViewingDocs(null);}}
                  style={{flex:1,padding:"10px",borderRadius:10,border:"1px solid rgba(192,57,43,0.3)",background:"rgba(192,57,43,0.06)",color:"#C0392B",fontWeight:700,fontSize:12,cursor:"pointer",fontFamily:"Outfit,sans-serif"}}>
                  ✗ Reject
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
          <div style={{background:"white",borderRadius:16,padding:24,width:"100%",maxWidth:420}}>
            <div style={{fontFamily:"Fraunces,serif",fontSize:16,fontWeight:800,marginBottom:4}}>Reject KYC — {rejectModal.name}</div>
            <div style={{fontSize:11,color:"#888",marginBottom:14,lineHeight:1.6}}>The business will be notified with the reason below and can resubmit corrected documents.</div>
            <div className="form-group">
              <label className="form-label">Rejection Reason *</label>
              <select className="form-input" value={rejectReason} onChange={e=>setRejectReason(e.target.value)}>
                <option value="">Select reason…</option>
                <option value="Document unclear or unreadable — please resubmit a clearer photo or scan">Document unclear or unreadable</option>
                <option value="Incorrect document type submitted for this business category">Wrong document type submitted</option>
                <option value="Medical license expired or not recognised by Egyptian Medical Syndicate">Medical license expired or invalid</option>
                <option value="Business registration document not from a recognised authority">Business registration not recognised</option>
                <option value="Identity document does not match the business registration name">ID does not match business name</option>
                <option value="Document appears to have been altered — account under review">Document appears altered</option>
                <option value="Required documents missing — please submit all required files">Required documents missing</option>
              </select>
            </div>
            <div style={{display:"flex",gap:10,marginTop:12}}>
              <button onClick={()=>{setRejectModal(null);setRejectReason("");}}
                style={{flex:1,padding:"10px",borderRadius:10,border:"1px solid #EDE4CC",background:"transparent",fontWeight:700,fontSize:12,cursor:"pointer",fontFamily:"Outfit,sans-serif",color:"#555"}}>
                Cancel
              </button>
              <button onClick={()=>rejectKYC(rejectModal)} disabled={!rejectReason}
                style={{flex:2,padding:"10px",borderRadius:10,border:"none",background:"#C0392B",color:"white",fontWeight:800,fontSize:12,cursor:rejectReason?"pointer":"default",opacity:rejectReason?1:0.4,fontFamily:"Outfit,sans-serif"}}>
                Send Rejection →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── BUSINESS ACCOUNTS MANAGER ───────────────────────────────────────────────
function BusinessManager(){
  const[businesses,setBusinesses]=useState([]);
  const[loading,setLoading]=useState(true);
  const[filter,setFilter]=useState("all");
  const[toast,setToast]=useState(null);
  const showToast=(msg,type="success")=>{setToast({msg,type});setTimeout(()=>setToast(null),3000);};

  useEffect(()=>{
    supabase.from("business_accounts").select("*").order("created_at",{ascending:false})
      .then(({data})=>{if(data)setBusinesses(data);setLoading(false);});
    const ch=supabase.channel("admin_businesses")
      .on("postgres_changes",{event:"INSERT",schema:"public",table:"business_accounts"},
        p=>{setBusinesses(prev=>[p.new,...prev]);})
      .subscribe();
    return()=>supabase.removeChannel(ch);
  },[]);

  const updateStatus=async(id,status)=>{
    const{error}=await supabase.from("business_accounts").update({status}).eq("id",id);
    if(error){showToast("Failed: "+error.message,"error");return;}
    setBusinesses(prev=>prev.map(b=>b.id===id?{...b,status}:b));
    showToast(status==="active"?"✅ Business approved and now live on Xairod":status==="suspended"?"🔴 Business suspended":"Status updated");
  };

  const updateCommission=async(id,rate)=>{
    await supabase.from("business_accounts").update({commission_rate:parseInt(rate)}).eq("id",id);
    setBusinesses(prev=>prev.map(b=>b.id===id?{...b,commission_rate:parseInt(rate)}:b));
    showToast("Commission rate updated");
  };

  const filtered=filter==="all"?businesses:businesses.filter(b=>b.status===filter);
  const counts={
    all:businesses.length,
    pending:businesses.filter(b=>b.status==="pending").length,
    active:businesses.filter(b=>b.status==="active").length,
    suspended:businesses.filter(b=>b.status==="suspended").length,
  };

  const STATUS_COLOR={active:"#0A6B3E",pending:"#C8861A",suspended:"#C0392B"};

  return(
    <div>
      {toast&&<div className={"alert alert-"+toast.type} style={{marginBottom:16}}>{toast.msg}</div>}

      {/* Stats */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:24}}>
        {Object.entries(counts).map(([k,v])=>(
          <div key={k} onClick={()=>setFilter(k)}
            style={{background:filter===k?"#03311A":"white",border:"1.5px solid",borderColor:filter===k?"#03311A":"#EDE4CC",borderRadius:12,padding:"14px 12px",textAlign:"center",cursor:"pointer"}}>
            <div style={{fontFamily:"Fraunces,serif",fontSize:24,fontWeight:900,color:filter===k?"#4DD994":STATUS_COLOR[k]||"#0A6B3E"}}>{v}</div>
            <div style={{fontSize:10,fontWeight:700,color:filter===k?"rgba(254,252,247,0.6)":"#888",marginTop:2,textTransform:"capitalize"}}>{k}</div>
          </div>
        ))}
      </div>

      {/* Pending alert */}
      {counts.pending>0&&(
        <div style={{background:"rgba(200,134,26,0.08)",border:"1px solid rgba(200,134,26,0.2)",borderRadius:10,padding:"12px 16px",marginBottom:16,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{fontSize:12,color:"#C8861A",fontWeight:600}}>⚡ {counts.pending} business{counts.pending>1?"es":""} waiting for approval</div>
          <button onClick={async()=>{
            await supabase.from("business_accounts").update({status:"active"}).eq("status","pending");
            setBusinesses(prev=>prev.map(b=>b.status==="pending"?{...b,status:"active"}:b));
            showToast(`✅ All ${counts.pending} businesses approved`);
          }} style={{background:"#C8861A",color:"white",border:"none",padding:"6px 14px",borderRadius:6,fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"Outfit,sans-serif"}}>
            Approve All
          </button>
        </div>
      )}

      {loading?<div style={{padding:40,textAlign:"center",color:"#888"}}>Loading…</div>:
      filtered.length===0?<div style={{padding:40,textAlign:"center",color:"#888"}}>No {filter} businesses</div>:
      filtered.map(b=>(
        <div key={b.id} style={{background:"white",border:"1px solid #EDE4CC",borderLeft:"4px solid "+(STATUS_COLOR[b.status]||"#888"),borderRadius:12,padding:16,marginBottom:10}}>
          <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:12,marginBottom:10}}>
            <div>
              <div style={{fontFamily:"Fraunces,serif",fontSize:15,fontWeight:700,color:"#0D0A05",marginBottom:3}}>{b.name}</div>
              <div style={{fontSize:11,color:"#888"}}>
                {b.category_label||b.category} · {b.city}
                {b.owner_name&&<span style={{marginLeft:8}}>· 👤 {b.owner_name}</span>}
              </div>
              <div style={{fontSize:11,color:"#888",marginTop:2}}>
                📧 {b.email}
                {b.phone&&<span style={{marginLeft:8}}>📱 {b.phone}</span>}
              </div>
              <div style={{fontSize:10,color:"#aaa",marginTop:2}}>Registered: {new Date(b.created_at).toLocaleString()}</div>
            </div>
            <span style={{background:STATUS_COLOR[b.status]+"18",color:STATUS_COLOR[b.status]||"#888",padding:"3px 9px",borderRadius:20,fontSize:10,fontWeight:800,textTransform:"uppercase",flexShrink:0}}>{b.status}</span>
          </div>

          {b.description&&(
            <div style={{background:"#F7F0E3",borderRadius:8,padding:"9px 12px",marginBottom:10,fontSize:11,color:"#444",lineHeight:1.6}}>
              {b.description}
            </div>
          )}

          {/* Commission rate */}
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
            <div style={{fontSize:11,color:"#888",fontWeight:600}}>Commission rate:</div>
            <select value={b.commission_rate||12} onChange={e=>updateCommission(b.id,e.target.value)}
              style={{padding:"4px 8px",borderRadius:6,border:"1px solid #EDE4CC",fontSize:11,fontWeight:700,color:"#0A6B3E",background:"#E8F5EE",fontFamily:"Outfit,sans-serif",cursor:"pointer"}}>
              {[10,12,15,17,20].map(r=><option key={r} value={r}>{r}%</option>)}
            </select>
            <div style={{fontSize:10,color:"#888"}}>({b.category_label||b.category} default: {b.category==="health"?15:b.category==="transport"?17:12}%)</div>
          </div>

          {/* Actions */}
          <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
            {b.status!=="active"&&(
              <button onClick={()=>updateStatus(b.id,"active")}
                style={{padding:"6px 14px",borderRadius:8,border:"none",background:"#0A6B3E",color:"white",fontSize:11,fontWeight:800,cursor:"pointer",fontFamily:"Outfit,sans-serif"}}>
                ✅ Approve & Activate
              </button>
            )}
            {b.status==="active"&&(
              <button onClick={()=>updateStatus(b.id,"suspended")}
                style={{padding:"6px 14px",borderRadius:8,border:"1px solid rgba(192,57,43,0.3)",background:"rgba(192,57,43,0.06)",color:"#C0392B",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"Outfit,sans-serif"}}>
                🔴 Suspend
              </button>
            )}
            {b.status==="suspended"&&(
              <button onClick={()=>updateStatus(b.id,"active")}
                style={{padding:"6px 14px",borderRadius:8,border:"none",background:"#0A6B3E",color:"white",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"Outfit,sans-serif"}}>
                Reactivate
              </button>
            )}
            <button onClick={()=>updateStatus(b.id,"pending")}
              style={{padding:"6px 14px",borderRadius:8,border:"1px solid #EDE4CC",background:"transparent",color:"#888",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"Outfit,sans-serif"}}>
              Set Pending
            </button>
            {b.phone&&(
              <a href={"https://wa.me/"+b.phone.replace(/[^0-9]/g,"")} target="_blank" rel="noopener noreferrer"
                style={{padding:"6px 14px",borderRadius:8,border:"none",background:"#25D366",color:"white",fontSize:11,fontWeight:800,cursor:"pointer",textDecoration:"none",display:"inline-flex",alignItems:"center",gap:4}}>
                💬 WhatsApp
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}


// ─── LISTINGS MANAGER ────────────────────────────────────────────────────────

// ── IMAGE HELPERS (validate by file signature, resize to WebP) ──────────────
function sniffImageType(buf){
  const b=new Uint8Array(buf.slice(0,12));
  if(b[0]===0xFF&&b[1]===0xD8&&b[2]===0xFF) return "jpeg";
  if(b[0]===0x89&&b[1]===0x50&&b[2]===0x4E&&b[3]===0x47) return "png";
  if(b[0]===0x52&&b[1]===0x49&&b[2]===0x46&&b[3]===0x46&&b[8]===0x57&&b[9]===0x45&&b[10]===0x42&&b[11]===0x50) return "webp";
  return null;
}
async function prepareImage(file,maxEdge){
  if(file.size>15*1024*1024) throw new Error("That image is too large (max 15MB).");
  const buf=await file.arrayBuffer();
  const type=sniffImageType(buf);
  if(!type) throw new Error("That file is not a JPG, PNG or WebP image.");
  try{
    const bmp=await createImageBitmap(new Blob([buf],{type:"image/"+type}));
    const scale=Math.min(1,maxEdge/Math.max(bmp.width,bmp.height));
    const w=Math.max(1,Math.round(bmp.width*scale)),h=Math.max(1,Math.round(bmp.height*scale));
    const cv=document.createElement("canvas");cv.width=w;cv.height=h;
    cv.getContext("2d").drawImage(bmp,0,0,w,h);
    const blob=await new Promise(r=>cv.toBlob(r,"image/webp",0.82));
    if(blob&&blob.type==="image/webp"&&blob.size<=5*1024*1024) return{blob,ext:"webp",type:"image/webp"};
  }catch(e){/* browser cannot resize: use the original below */}
  if(file.size>5*1024*1024) throw new Error("This photo is over 5MB and could not be compressed here. Use a smaller one.");
  return{blob:new Blob([buf],{type:"image/"+type}),ext:type==="jpeg"?"jpg":type,type:"image/"+type};
}
const storagePathOf=(url)=>{const k="/listing-images/";const i=String(url||"").indexOf(k);return i>-1?String(url).slice(i+k.length).split("?")[0]:null;};

function ListingPhotos({listing,onClose,onSaved}){
  const[images,setImages]=useState(Array.isArray(listing.images)?listing.images.filter(u=>typeof u==="string"):[]);
  const[logo,setLogo]=useState(listing.logo_url||null);
  const[busy,setBusy]=useState(false);
  const[note,setNote]=useState(null);
  const folder=listing.business_account_id||"admin";
  const hasLogoCol="logo_url" in listing;

  const removeFile=(url)=>{const p=storagePathOf(url);if(p) supabase.storage.from("listing-images").remove([p]).then(()=>{},()=>{});};
  const persist=async(nextImages,nextLogo)=>{
    const patch={images:nextImages};
    if(hasLogoCol) patch.logo_url=nextLogo;
    const{error}=await supabase.from("listings").update(patch).eq("id",listing.id);
    if(error) throw error;
    if(listing.business_account_id){
      await supabase.from("business_accounts").update({images:nextImages,...(hasLogoCol?{logo_url:nextLogo}:{})}).eq("id",listing.business_account_id);
    }
    setImages(nextImages);setLogo(nextLogo);
    onSaved({...listing,...patch});
  };
  const upload=async(file,kind)=>{
    if(!file) return;
    if(kind==="photo"&&images.length>=6){setNote({t:"error",m:"Maximum 6 photos"});return;}
    setBusy(true);setNote(null);let uploaded=null;
    try{
      const p=await prepareImage(file,kind==="logo"?512:1600);
      const path=`${folder}/${crypto.randomUUID()}.${p.ext}`;
      const{error}=await supabase.storage.from("listing-images").upload(path,p.blob,{upsert:false,contentType:p.type,cacheControl:"31536000"});
      if(error) throw error;
      uploaded=supabase.storage.from("listing-images").getPublicUrl(path).data.publicUrl;
      if(kind==="logo"){const old=logo;await persist(images,uploaded);if(old) removeFile(old);}
      else await persist([...images,uploaded],logo);
      setNote({t:"success",m:kind==="logo"?"Logo updated":"Photo added"});
    }catch(err){
      if(uploaded) removeFile(uploaded);
      setNote({t:"error",m:err&&err.message?err.message:"Upload failed"});
    }
    setBusy(false);
  };
  const act=async(fn,okMsg)=>{setBusy(true);setNote(null);try{await fn();setNote({t:"success",m:okMsg});}catch(err){setNote({t:"error",m:err&&err.message?err.message:"Could not save"});}setBusy(false);};
  const del=(i)=>{if(!window.confirm("Remove this photo?")) return;const url=images[i];act(async()=>{await persist(images.filter((_,k)=>k!==i),logo);removeFile(url);},"Photo removed");};
  const cover=(i)=>act(async()=>{const n=[...images];const[u]=n.splice(i,1);n.unshift(u);await persist(n,logo);},"Cover updated");
  const removeLogo=()=>act(async()=>{const old=logo;await persist(images,null);if(old) removeFile(old);},"Logo removed");
  const btn={border:"none",borderRadius:6,background:"rgba(0,0,0,0.6)",color:"white",fontSize:11,padding:"3px 7px",cursor:"pointer"};
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:300,display:"flex",alignItems:"center",justifyContent:"center",padding:20}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:"white",borderRadius:16,padding:24,width:"100%",maxWidth:560,maxHeight:"90vh",overflowY:"auto"}}>
        <div style={{fontFamily:"Fraunces,serif",fontSize:18,fontWeight:800,marginBottom:4}}>Photos · {listing.name}</div>
        <div style={{fontSize:11,color:"#888",marginBottom:14}}>Up to 6 photos (JPG, PNG, WebP). Photos are resized automatically. The first photo is the cover.</div>
        {note&&<div className={"alert alert-"+(note.t==="error"?"error":"success")} style={{marginBottom:12}}>{note.m}</div>}
        {hasLogoCol&&(
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
            <div style={{width:56,height:56,borderRadius:"50%",overflow:"hidden",border:"1px solid #EDE4CC",display:"flex",alignItems:"center",justifyContent:"center",background:"#F7F0E3"}}>
              {logo?<img src={safeHref(logo)} alt="Logo" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:"🏢"}
            </div>
            <label className="btn btn-outline btn-sm" style={{cursor:busy?"default":"pointer"}}>
              {logo?"Replace logo":"Upload logo"}
              <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} style={{display:"none"}} onChange={e=>{const f=e.target.files[0];e.target.value="";upload(f,"logo");}}/>
            </label>
            {logo&&<button className="btn btn-sm btn-outline" disabled={busy} onClick={removeLogo}>Remove</button>}
          </div>
        )}
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:16}}>
          {images.map((url,i)=>(
            <div key={url} style={{position:"relative",aspectRatio:"4/3",borderRadius:10,overflow:"hidden",background:"#F7F0E3"}}>
              <img src={safeHref(url)} alt={"Photo "+(i+1)} loading="lazy" style={{width:"100%",height:"100%",objectFit:"cover"}}/>
              {i===0&&<span style={{position:"absolute",top:4,left:4,background:"#C8861A",color:"white",fontSize:9,fontWeight:800,padding:"2px 6px",borderRadius:4}}>COVER</span>}
              <div style={{position:"absolute",left:4,right:4,bottom:4,display:"flex",justifyContent:"space-between"}}>
                <button style={btn} disabled={busy||i===0} onClick={()=>cover(i)} title="Make cover">★</button>
                <button style={btn} disabled={busy} onClick={()=>del(i)} title="Remove photo">✕</button>
              </div>
            </div>
          ))}
          {images.length<6&&(
            <label style={{aspectRatio:"4/3",border:"2px dashed #EDE4CC",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",cursor:busy?"default":"pointer",color:"#888",fontSize:12}}>
              <span style={{fontSize:22}}>＋</span>Add photo
              <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} style={{display:"none"}} onChange={e=>{const f=e.target.files[0];e.target.value="";upload(f,"photo");}}/>
            </label>
          )}
        </div>
        <button onClick={onClose} className="btn btn-primary" style={{width:"100%",justifyContent:"center"}}>Done</button>
      </div>
    </div>
  );
}

function ListingsManager(){
  const[listings,setListings]=useState([]);
  const[loading,setLoading]=useState(true);
  const[search,setSearch]=useState("");
  const[filter,setFilter]=useState("all");
  const[toast,setToast]=useState(null);
  const[editModal,setEditModal]=useState(null);
  const[addModal,setAddModal]=useState(false);
  const[photoListing,setPhotoListing]=useState(null);
  const[businesses,setBusinesses]=useState([]);
  const[newListing,setNewListing]=useState({name:"",category:"health",city:"Cairo",phone:"",description:"",business_account_id:"",verified:false,african:false,top:false});

  const showToast=(msg,type="success")=>{setToast({msg,type});setTimeout(()=>setToast(null),3000);};

  useEffect(()=>{
    load();
    supabase.from("business_accounts").select("id,name,status").order("name").then(({data})=>{if(data)setBusinesses(data);});
  },[]);

  const load=()=>{
    setLoading(true);
    supabase.from("listings").select("*").order("created_at",{ascending:false})
      .then(({data,error})=>{if(error)showToast("Could not load listings: "+error.message,"error");if(data)setListings(data);setLoading(false);});
  };

  const updateStatus=async(id,status)=>{
    const{error}=await supabase.from("listings").update({status}).eq("id",id);
    if(error){showToast("Could not update: "+error.message,"error");return;}
    setListings(prev=>prev.map(l=>l.id===id?{...l,status}:l));
    showToast("Listing updated");
  };

  const toggleField=async(id,field,val)=>{
    const{error}=await supabase.from("listings").update({[field]:val}).eq("id",id);
    if(error){showToast("Could not update: "+error.message,"error");return;}
    setListings(prev=>prev.map(l=>l.id===id?{...l,[field]:val}:l));
    showToast("Updated");
  };

  const deleteListing=async(id)=>{
    if(!window.confirm("Delete this listing? This cannot be undone.")) return;
    const{error}=await supabase.from("listings").delete().eq("id",id);
    if(error){showToast("Could not delete: "+error.message,"error");return;}
    setListings(prev=>prev.filter(l=>l.id!==id));
    showToast("Deleted","error");
  };

  const addListing=async()=>{
    if(!newListing.name||!newListing.category){showToast("Name and category required","error");return;}
    const{african,business_account_id,...rest}=newListing;
    // The table column is african_owned (the form field is called "african")
    const{error}=await supabase.from("listings").insert({...rest,african_owned:!!african,business_account_id:business_account_id||null,status:"active",rating:0,review_count:0});
    if(error){showToast("Error: "+error.message,"error");return;}
    setAddModal(false);
    setNewListing({name:"",category:"health",city:"Cairo",phone:"",description:"",business_account_id:"",verified:false,african:false,top:false});
    load();showToast("Listing added");
  };

  const filtered=listings.filter(l=>{
    const matchSearch=!search||l.name?.toLowerCase().includes(search.toLowerCase())||l.city?.toLowerCase().includes(search.toLowerCase());
    const matchFilter=filter==="all"||(filter==="pending"&&l.status==="pending")||(filter==="active"&&l.status==="active")||(filter==="verified"&&l.verified);
    return matchSearch&&matchFilter;
  });

  return(
    <div>
      {toast&&<div className={"alert alert-"+toast.type} style={{marginBottom:16}}>{toast.msg}</div>}

      <div style={{display:"flex",gap:12,marginBottom:16,alignItems:"center",flexWrap:"wrap"}}>
        <input className="form-input" style={{flex:1,minWidth:180}} placeholder="Search listings…" value={search} onChange={e=>setSearch(e.target.value)}/>
        <div style={{display:"flex",gap:6}}>
          {["all","active","pending","verified"].map(f=>(
            <button key={f} onClick={()=>setFilter(f)}
              style={{padding:"6px 12px",borderRadius:8,border:"1.5px solid",borderColor:filter===f?"#0A6B3E":"#EDE4CC",background:filter===f?"#0A6B3E":"white",color:filter===f?"white":"#555",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"Outfit,sans-serif",textTransform:"capitalize"}}>
              {f} ({f==="all"?listings.length:listings.filter(l=>f==="verified"?l.verified:l.status===f).length})
            </button>
          ))}
        </div>
        <button onClick={()=>setAddModal(true)} className="btn btn-primary" style={{whiteSpace:"nowrap"}}>+ Add Listing</button>
      </div>

      {loading?<div style={{padding:40,textAlign:"center",color:"#888"}}>Loading…</div>:
      filtered.length===0?<div style={{padding:40,textAlign:"center",color:"#888"}}>No listings found</div>:
      <div className="panel" style={{overflow:"hidden"}}>
        <table>
          <thead><tr><th>Business</th><th>Category</th><th>City</th><th>Rating</th><th>Status</th><th>Verified</th><th>Top</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map(l=>(
              <tr key={l.id}>
                <td style={{fontWeight:700,maxWidth:190,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                  <span style={{display:"inline-flex",alignItems:"center",gap:8}}>
                    <span style={{width:28,height:28,borderRadius:6,overflow:"hidden",background:"#F7F0E3",display:"inline-flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                      {(Array.isArray(l.images)&&l.images[0])||l.logo_url?<img src={safeHref((Array.isArray(l.images)&&l.images[0])||l.logo_url)} alt="" loading="lazy" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:null}
                    </span>
                    {l.name}
                  </span>
                </td>
                <td><Badge type="gray">{l.category}</Badge></td>
                <td style={{fontSize:11,color:"#888"}}>{l.city}</td>
                <td style={{fontSize:11}}>⭐ {l.rating||0} <span style={{color:"#888"}}>({l.review_count||0})</span></td>
                <td>
                  <select value={l.status||"active"} onChange={e=>updateStatus(l.id,e.target.value)}
                    style={{padding:"3px 6px",borderRadius:6,border:"1px solid #EDE4CC",fontSize:11,fontWeight:700,fontFamily:"Outfit,sans-serif",cursor:"pointer",background:l.status==="active"?"#E8F5EE":"#FEF9EE",color:l.status==="active"?"#0A6B3E":"#C8861A"}}>
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </td>
                <td>
                  <button onClick={()=>toggleField(l.id,"verified",!l.verified)}
                    style={{background:l.verified?"#E8F5EE":"#F7F0E3",border:"none",borderRadius:6,padding:"3px 8px",fontSize:11,fontWeight:700,cursor:"pointer",color:l.verified?"#0A6B3E":"#888"}}>
                    {l.verified?"✓ Yes":"No"}
                  </button>
                </td>
                <td>
                  <button onClick={()=>toggleField(l.id,"top",!l.top)}
                    style={{background:l.top?"#FEF9EE":"#F7F0E3",border:"none",borderRadius:6,padding:"3px 8px",fontSize:11,fontWeight:700,cursor:"pointer",color:l.top?"#C8861A":"#888"}}>
                    {l.top?"★ Yes":"No"}
                  </button>
                </td>
                <td>
                  <button onClick={()=>setPhotoListing(l)} title="Photos" style={{background:"none",border:"none",cursor:"pointer",fontSize:14,padding:"2px 6px"}}>📷</button>
                  <button onClick={()=>deleteListing(l.id)} style={{background:"none",border:"none",color:"#C0392B",cursor:"pointer",fontSize:14,padding:"2px 6px"}}>🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>}

      {photoListing&&<ListingPhotos listing={photoListing} onClose={()=>setPhotoListing(null)}
        onSaved={(u)=>{setListings(prev=>prev.map(l=>l.id===u.id?u:l));setPhotoListing(u);}}/>}

      {/* Add Listing Modal */}
      {addModal&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
          <div style={{background:"white",borderRadius:16,padding:24,width:"100%",maxWidth:480,maxHeight:"90vh",overflowY:"auto"}}>
            <div style={{fontFamily:"Fraunces,serif",fontSize:18,fontWeight:800,marginBottom:16}}>Add New Listing</div>
            {[
              {label:"Business Name *",key:"name",placeholder:"e.g. Mama Chioma's Kitchen"},
              {label:"City",key:"city",placeholder:"e.g. Nasr City, Cairo"},
              {label:"Phone / WhatsApp",key:"phone",placeholder:"+20 100 000 0000"},
            ].map(f=>(
              <div key={f.key} className="form-group">
                <label className="form-label">{f.label}</label>
                <input className="form-input" value={newListing[f.key]} onChange={e=>setNewListing({...newListing,[f.key]:e.target.value})} placeholder={f.placeholder}/>
              </div>
            ))}
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select className="form-input" value={newListing.category} onChange={e=>setNewListing({...newListing,category:e.target.value})}>
                <option value="food">🍲 Food</option>
                <option value="agency">🏢 Admission Agency</option>
                <option value="school">🎓 Schools</option>
                <option value="housing">🏠 Housing</option>
                <option value="travel">✈️ Tourism & Travel</option>
                <option value="market">🛍️ Markets & Shopping</option>
                <option value="beauty">💅 Beauty & Wellness</option>
                <option value="health">🏥 Health</option>
                <option value="finance">💰 Finance</option>
                <option value="jobs">💼 Jobs & Careers</option>
                <option value="transport">🚌 Transport</option>
                <option value="language">🗣️ Language</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Link to business account (optional)</label>
              <select className="form-input" value={newListing.business_account_id} onChange={e=>setNewListing({...newListing,business_account_id:e.target.value})}>
                <option value="">— Not linked (admin-managed) —</option>
                {businesses.map(b=><option key={b.id} value={b.id}>{b.name}{b.status?` (${b.status})`:""}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" value={newListing.description} onChange={e=>setNewListing({...newListing,description:e.target.value})} placeholder="Short description…"/>
            </div>
            <div style={{display:"flex",gap:16,marginBottom:16}}>
              {[["verified","✓ Verified"],["african","🌍 African-owned"],["top","★ Top listing"]].map(([key,label])=>(
                <label key={key} style={{display:"flex",alignItems:"center",gap:6,cursor:"pointer",fontSize:12,fontWeight:600}}>
                  <input type="checkbox" checked={newListing[key]} onChange={e=>setNewListing({...newListing,[key]:e.target.checked})}/>
                  {label}
                </label>
              ))}
            </div>
            <div style={{display:"flex",gap:10}}>
              <button onClick={()=>setAddModal(false)} style={{flex:1,padding:"10px",borderRadius:10,border:"1px solid #EDE4CC",background:"transparent",fontWeight:700,cursor:"pointer",fontFamily:"Outfit,sans-serif"}}>Cancel</button>
              <button onClick={addListing} className="btn btn-primary" style={{flex:2,justifyContent:"center"}}>Add Listing →</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


// ─── MESSAGES MONITOR ────────────────────────────────────────────────────────
// ─── BROADCAST PANEL ─────────────────────────────────────────────────────────
function BroadcastPanel(){
  const[msg,setMsg]=useState("");
  const[title,setTitle]=useState("");
  const[target,setTarget]=useState("all");
  const[sending,setSending]=useState(false);
  const[result,setResult]=useState(null);

  const send=async()=>{
    if(!msg.trim()||!title.trim()){setResult({type:"error",text:"Title and message are required."});return;}
    setSending(true);setResult(null);

    try{
      // Get target user IDs
      let query=supabase.from("profiles").select("id");
      if(target==="premium") query=query.eq("plan","premium");
      if(target==="students") query=query.eq("role","Student");
      const{data:users,error:uErr}=await query;
      if(uErr) throw uErr;

      if(!users||users.length===0){
        setResult({type:"error",text:"No users found for this audience."});
        setSending(false);return;
      }

      // Insert notification for each user
      const notifications=users.map(u=>({
        user_id:u.id,
        icon:"📣",
        message:msg.trim(),
        title:title.trim(),
        type:"broadcast",
        metadata:{target,sent_by:"admin",sent_at:new Date().toISOString()}
      }));

      // Insert in batches of 50
      const batchSize=50;
      let successCount=0;
      for(let i=0;i<notifications.length;i+=batchSize){
        const batch=notifications.slice(i,i+batchSize);
        const{error}=await supabase.from("notifications").insert(batch);
        if(!error) successCount+=batch.length;
      }

      setResult({type:"success",text:`✅ Broadcast sent to ${successCount} user${successCount!==1?"s":""}${target!=="all"?" ("+target+")":""}.`});
      setMsg("");setTitle("");
    }catch(e){
      setResult({type:"error",text:"Failed to send: "+e.message});
    }
    setSending(false);
  };

  return(
    <div style={{padding:"16px"}}>
      <div className="form-group">
        <label className="form-label">Notification Title *</label>
        <input className="form-input" value={title} onChange={e=>setTitle(e.target.value)}
          placeholder="e.g. New Feature Available · Important Update"/>
      </div>
      <div className="form-group">
        <label className="form-label">Message *</label>
        <textarea className="form-textarea" rows={4} value={msg} onChange={e=>setMsg(e.target.value)}
          placeholder="Write your message here. Users will see this as a push notification in the app."/>
        <div style={{fontSize:10,color:"#888",marginTop:4}}>{msg.length}/280 characters</div>
      </div>
      <div className="form-group">
        <label className="form-label">Target Audience</label>
        <select className="form-input" value={target} onChange={e=>setTarget(e.target.value)}>
          <option value="all">🌍 All Users</option>
          <option value="premium">⭐ Premium Users Only</option>
          <option value="students">🎓 Students Only</option>
        </select>
      </div>
      {result&&(
        <div style={{padding:"10px 14px",borderRadius:8,marginBottom:12,fontSize:12,fontWeight:600,
          background:result.type==="success"?"#E8F5EE":"#FDECEA",
          color:result.type==="success"?"#0A6B3E":"#C0392B",
          border:`1px solid ${result.type==="success"?"#B8E0CB":"#F5C6C0"}`}}>
          {result.text}
        </div>
      )}
      <button onClick={send} disabled={sending||!msg.trim()||!title.trim()}
        className="btn btn-primary" style={{justifyContent:"center",width:"100%",opacity:(sending||!msg.trim()||!title.trim())?0.5:1}}>
        {sending?"Sending…":"📣 Send Broadcast →"}
      </button>
    </div>
  );
}

function LeadsManager(){
  const[leads,setLeads]=useState([]);
  const[loading,setLoading]=useState(true);
  const[filter,setFilter]=useState("all");
  const STATUS_COLORS={new:"#2471A3",contacted:"#C8861A",qualified:"#8E44AD",converted:"#0A6B3E",closed:"#888"};

  useEffect(()=>{
    supabase.from("leads").select("*").order("created_at",{ascending:false})
      .then(({data})=>{if(data)setLeads(data);setLoading(false);});
    // Realtime new leads
    const ch=supabase.channel("admin_leads")
      .on("postgres_changes",{event:"INSERT",schema:"public",table:"leads"},
        p=>{setLeads(prev=>[p.new,...prev]);})
      .subscribe();
    return()=>supabase.removeChannel(ch);
  },[]);

  const updateStatus=async(id,status)=>{
    await supabase.from("leads").update({status,updated_at:new Date().toISOString()}).eq("id",id);
    setLeads(prev=>prev.map(l=>l.id===id?{...l,status}:l));
  };

  const filtered=filter==="all"?leads:leads.filter(l=>l.status===filter);
  const counts={all:leads.length,new:leads.filter(l=>l.status==="new").length,contacted:leads.filter(l=>l.status==="contacted").length,qualified:leads.filter(l=>l.status==="qualified").length,converted:leads.filter(l=>l.status==="converted").length};

  return(
    <div>
      {/* Stats */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:12,marginBottom:24}}>
        {Object.entries(counts).map(([k,v])=>(
          <div key={k} onClick={()=>setFilter(k)} style={{background:filter===k?"#03311A":"white",border:"1.5px solid",borderColor:filter===k?"#03311A":"#EDE4CC",borderRadius:12,padding:"14px 12px",textAlign:"center",cursor:"pointer"}}>
            <div style={{fontFamily:"Fraunces,serif",fontSize:24,fontWeight:900,color:filter===k?"#4DD994":STATUS_COLORS[k]||"#0A6B3E"}}>{v}</div>
            <div style={{fontSize:10,fontWeight:700,color:filter===k?"rgba(254,252,247,0.6)":"#888",marginTop:2,textTransform:"capitalize"}}>{k}</div>
          </div>
        ))}
      </div>

      {loading?<div style={{padding:40,textAlign:"center",color:"#888"}}>Loading leads…</div>:(
        filtered.length===0?<div style={{padding:40,textAlign:"center",color:"#888"}}>No {filter} leads yet</div>:
        filtered.map(l=>(
          <div key={l.id} style={{background:"white",border:"1px solid #EDE4CC",borderLeft:"4px solid "+(STATUS_COLORS[l.status]||"#0A6B3E"),borderRadius:12,padding:16,marginBottom:10}}>
            <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:12,marginBottom:10}}>
              <div>
                <div style={{fontFamily:"Fraunces,serif",fontSize:14,fontWeight:700,color:"#0D0A05"}}>{l.ref}</div>
                <div style={{fontSize:12,color:"#888",marginTop:2}}>
                  <strong style={{color:"#0A6B3E"}}>{l.listing_name}</strong> · {l.listing_category} · {new Date(l.created_at).toLocaleString()}
                </div>
              </div>
              <span style={{background:STATUS_COLORS[l.status]+"18",color:STATUS_COLORS[l.status]||"#888",padding:"3px 9px",borderRadius:20,fontSize:10,fontWeight:800,textTransform:"uppercase",flexShrink:0}}>{l.status}</span>
            </div>
            <div style={{background:"#F7F0E3",borderRadius:8,padding:"10px 12px",marginBottom:10,fontSize:12,color:"#444",lineHeight:1.6}}>
              <strong>Request:</strong> {l.what_i_need}
              {l.when_needed&&<span style={{marginLeft:8,color:"#888"}}>· When: {l.when_needed}</span>}
              {l.budget&&<span style={{marginLeft:8,color:"#888"}}>· Budget: {l.budget}</span>}
            </div>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:8}}>
              <div style={{fontSize:11,color:"#888"}}>
                {l.user_name&&<span>👤 {l.user_name}</span>}
                {l.user_whatsapp&&<span style={{marginLeft:8}}>📱 {l.user_whatsapp}</span>}
              </div>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                {["new","contacted","qualified","converted","closed"].map(s=>(
                  <button key={s} onClick={()=>updateStatus(l.id,s)}
                    style={{padding:"4px 10px",borderRadius:16,border:"1.5px solid "+(STATUS_COLORS[s]||"#EDE4CC"),background:l.status===s?(STATUS_COLORS[s]||"#888"):"transparent",color:l.status===s?"white":(STATUS_COLORS[s]||"#888"),fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:"Outfit,sans-serif",textTransform:"capitalize"}}>
                    {s}
                  </button>
                ))}
                {l.user_whatsapp&&(
                  <a href={"https://wa.me/"+l.user_whatsapp.replace(/[^0-9]/g,"")}
                    target="_blank" rel="noopener noreferrer"
                    style={{padding:"4px 12px",borderRadius:16,border:"none",background:"#25D366",color:"white",fontSize:10,fontWeight:800,cursor:"pointer",textDecoration:"none",display:"inline-flex",alignItems:"center",gap:4}}>
                    💬 WhatsApp
                  </a>
                )}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function UniversitiesManager(){
  const[unis,setUnis]=useState([]);
  const[loading,setLoading]=useState(true);
  const[modal,setModal]=useState(null);
  const[toast,setToast]=useState(null);
  const[saveErr,setSaveErr]=useState("");
  const[newUni,setNewUni]=useState({name:"",name_ar:"",emoji:"🎓",city:"Cairo",country:"Egypt",website:"",active:true});
  const[editUni,setEditUni]=useState(null);
  const countries=["Egypt","Turkey","Malaysia","Nigeria","United Kingdom","United States","Saudi Arabia","UAE","Other"];

  useEffect(()=>{
    supabase.from("universities").select("*").order("name",{ascending:true})
      .then(({data})=>{if(data)setUnis(data);setLoading(false);});
  },[]);

  const showToast=(msg,type="success")=>{setToast({msg,type});setTimeout(()=>setToast(null),3000);};

  const addUni=async()=>{
    if(!newUni.name.trim()){setSaveErr("University name is required.");return;}
    setSaveErr("");
    const{data,error}=await supabase.from("universities").insert({
      name:newUni.name.trim(),name_ar:newUni.name_ar||null,
      emoji:newUni.emoji||"🎓",city:newUni.city,country:newUni.country,
      website:newUni.website||null,active:true
    }).select().single();
    if(error){setSaveErr("Failed: "+error.message);return;}
    setUnis(prev=>[...prev,data]);
    setModal(null);
    setNewUni({name:"",name_ar:"",emoji:"🎓",city:"Cairo",country:"Egypt",website:"",active:true});
    showToast("University added!");
  };

  const saveEdit=async()=>{
    const{error}=await supabase.from("universities").update({
      name:editUni.name,name_ar:editUni.name_ar||null,
      emoji:editUni.emoji,city:editUni.city,country:editUni.country,
      website:editUni.website||null,active:editUni.active
    }).eq("id",editUni.id);
    if(error){showToast("Save failed","error");return;}
    setUnis(prev=>prev.map(u=>u.id===editUni.id?editUni:u));
    setModal(null);showToast("University updated!");
  };

  const toggleActive=async(id,val)=>{
    const{error}=await supabase.from("universities").update({active:val}).eq("id",id);
    if(error){
      showToast("Failed to update: "+error.message,"error");
      return;
    }
    setUnis(prev=>prev.map(u=>u.id===id?{...u,active:val}:u));
    showToast(val?"✅ University is now PUBLIC — visible to all users":"🔒 University hidden from users");
  };

  const makeAllPublic=async()=>{
    const{error}=await supabase.from("universities").update({active:true}).is("active",null);
    const{error:e2}=await supabase.from("universities").update({active:true}).eq("active",false);
    if(!error&&!e2){
      setUnis(prev=>prev.map(u=>({...u,active:true})));
      showToast("✅ All universities are now PUBLIC");
    }
  };

  const deleteUni=async(id)=>{
    if(!window.confirm("Delete this university?"))return;
    await supabase.from("universities").delete().eq("id",id);
    setUnis(prev=>prev.filter(u=>u.id!==id));
    showToast("Deleted","error");
  };

  return(
    <div style={{padding:"0 0 40px"}}>
      {toast&&<div className={"alert alert-"+toast.type} style={{marginBottom:16}}>{toast.msg}</div>}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
        <div>
          <div style={{fontFamily:"'Fraunces',serif",fontSize:20,fontWeight:700}}>Universities</div>
          <div style={{fontSize:12,color:"#888",marginTop:2}}>{unis.length} total · {unis.filter(u=>u.active).length} public · {unis.filter(u=>!u.active).length} hidden</div>
        </div>
        <div style={{display:"flex",gap:8}}>
          {unis.some(u=>!u.active)&&(
            <button onClick={makeAllPublic} className="btn btn-outline" style={{borderColor:"#0A6B3E",color:"#0A6B3E",fontSize:12}}>
              ✅ Make All Public
            </button>
          )}
          <button className="btn btn-primary" onClick={()=>setModal("add")}>+ Add University</button>
        </div>
      </div>
      {loading?<div style={{padding:40,textAlign:"center",color:"#888"}}>Loading…</div>:(
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr style={{background:"#03311A",color:"white"}}>
            {["","University","City","Country","Website","Status","Actions"].map((h,i)=>(
              <th key={i} style={{padding:"10px 12px",textAlign:"left",fontSize:11,fontWeight:700}}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {unis.map((u,i)=>(
              <tr key={u.id} style={{background:i%2===0?"#FEFCF7":"white",borderBottom:"1px solid #EDE4CC"}}>
                <td style={{padding:"10px 12px",fontSize:20}}>{u.emoji||"🎓"}</td>
                <td style={{padding:"10px 12px"}}>
                  <div style={{fontWeight:700,fontSize:13}}>{u.name}</div>
                  {u.name_ar&&<div style={{fontSize:11,color:"#888",direction:"rtl"}}>{u.name_ar}</div>}
                </td>
                <td style={{padding:"10px 12px",fontSize:12,color:"#555"}}>{u.city}</td>
                <td style={{padding:"10px 12px",fontSize:12,color:"#555"}}>{u.country}</td>
                <td style={{padding:"10px 12px",fontSize:11}}>
                  {u.website?<a href={u.website} target="_blank" rel="noopener noreferrer" style={{color:"#0A6B3E",fontWeight:600}}>Visit ↗</a>:"—"}
                </td>
                <td style={{padding:"10px 12px"}}>
                  <span style={{background:u.active?"#E8F5EE":"#FFF0F0",color:u.active?"#0A6B3E":"#C0392B",padding:"3px 8px",borderRadius:5,fontSize:11,fontWeight:700}}>
                    {u.active?"Active":"Hidden"}
                  </span>
                </td>
                <td style={{padding:"10px 12px"}}>
                  <div style={{display:"flex",gap:6}}>
                    <button onClick={()=>{setEditUni({...u});setModal("edit");}} className="btn btn-outline" style={{padding:"4px 10px",fontSize:11}}>Edit</button>
                    <button onClick={()=>toggleActive(u.id,!u.active)} className="btn btn-outline" style={{padding:"4px 10px",fontSize:11,color:u.active?"#C0392B":"#0A6B3E"}}>{u.active?"Hide":"Show"}</button>
                    <button onClick={()=>deleteUni(u.id)} className="btn btn-outline" style={{padding:"4px 10px",fontSize:11,color:"#C0392B"}}>✕</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {modal==="add"&&(
        <Modal title="Add University" onClose={()=>setModal(null)} footer={
          <><button className="btn btn-outline" onClick={()=>setModal(null)}>Cancel</button>
          <button className="btn btn-primary" onClick={addUni}>Add University</button></>
        }>
          <div className="form-grid">
            <div className="form-group"><label className="form-label">University Name (English) *</label>
              <input className="form-input" value={newUni.name} onChange={e=>setNewUni({...newUni,name:e.target.value})} placeholder="e.g. Cairo University"/></div>
            <div className="form-group"><label className="form-label">Emoji</label>
              <input className="form-input" value={newUni.emoji} onChange={e=>setNewUni({...newUni,emoji:e.target.value})} style={{width:80}}/></div>
          </div>
          <div className="form-group"><label className="form-label">University Name (Arabic)</label>
            <input className="form-input" value={newUni.name_ar} onChange={e=>setNewUni({...newUni,name_ar:e.target.value})} placeholder="اسم الجامعة" style={{direction:"rtl"}}/></div>
          <div className="form-grid">
            <div className="form-group"><label className="form-label">City</label>
              <input className="form-input" value={newUni.city} onChange={e=>setNewUni({...newUni,city:e.target.value})}/></div>
            <div className="form-group"><label className="form-label">Country</label>
              <select className="form-input" value={newUni.country} onChange={e=>setNewUni({...newUni,country:e.target.value})}>
                {countries.map(c=><option key={c}>{c}</option>)}
              </select></div>
          </div>
          <div className="form-group"><label className="form-label">Website URL</label>
            <input className="form-input" value={newUni.website} onChange={e=>setNewUni({...newUni,website:e.target.value})} placeholder="https://university.edu"/></div>
          {saveErr&&<div className="alert alert-error">{saveErr}</div>}
        </Modal>
      )}
      {modal==="edit"&&editUni&&(
        <Modal title={"Edit — "+editUni.name} onClose={()=>setModal(null)} footer={
          <><button className="btn btn-outline" onClick={()=>setModal(null)}>Cancel</button>
          <button className="btn btn-primary" onClick={saveEdit}>Save Changes</button></>
        }>
          <div className="form-grid">
            <div className="form-group"><label className="form-label">University Name (English)</label>
              <input className="form-input" value={editUni.name} onChange={e=>setEditUni({...editUni,name:e.target.value})}/></div>
            <div className="form-group"><label className="form-label">Emoji</label>
              <input className="form-input" value={editUni.emoji||"🎓"} onChange={e=>setEditUni({...editUni,emoji:e.target.value})} style={{width:80}}/></div>
          </div>
          <div className="form-group"><label className="form-label">University Name (Arabic)</label>
            <input className="form-input" value={editUni.name_ar||""} onChange={e=>setEditUni({...editUni,name_ar:e.target.value})} placeholder="اسم الجامعة" style={{direction:"rtl"}}/></div>
          <div className="form-grid">
            <div className="form-group"><label className="form-label">City</label>
              <input className="form-input" value={editUni.city||""} onChange={e=>setEditUni({...editUni,city:e.target.value})}/></div>
            <div className="form-group"><label className="form-label">Country</label>
              <select className="form-input" value={editUni.country||"Egypt"} onChange={e=>setEditUni({...editUni,country:e.target.value})}>
                {countries.map(c=><option key={c}>{c}</option>)}
              </select></div>
          </div>
          <div className="form-group"><label className="form-label">Website URL</label>
            <input className="form-input" value={editUni.website||""} onChange={e=>setEditUni({...editUni,website:e.target.value})} placeholder="https://university.edu"/></div>
          <label className="form-check" style={{marginTop:8}}>
            <input type="checkbox" checked={editUni.active} onChange={e=>setEditUni({...editUni,active:e.target.checked})}/> Active (visible to users)
          </label>
        </Modal>
      )}
    </div>
  );
}

function WaitlistView() {
  const[list,setList]=useState([]);
  useEffect(()=>{
    supabase.from("waitlist").select("*").order("created_at",{ascending:false})
      .then(({data})=>{if(data)setList(data);});
  },[]);
  const sources = [...new Set(list.map(w=>w.source))];
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
        <div className="section-title">Pre-Launch Waitlist</div>
        <button className="btn btn-primary">📧 Send Launch Email</button>
      </div>

      <div className="kpi-grid">
        {[["Total Signups",list.length,"green"],["TikTok",list.filter(w=>w.source==="tiktok").length,"blue"],["WhatsApp",list.filter(w=>w.source==="whatsapp").length,"green"],["Instagram",list.filter(w=>w.source==="instagram").length,"gold"]].map(([label,val,color])=>(
          <div key={label} className={`kpi-card ${color}`}>
            <div className="kpi-label">{label}</div>
            <div className="kpi-value">{val}</div>
          </div>
        ))}
      </div>

      <div className="panel">
        <div className="panel-header"><div className="panel-title">📋 Waitlist Members</div></div>
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Source</th><th>Joined</th></tr></thead>
          <tbody>
            {list.map(w=>(
              <tr key={w.id}>
                <td style={{fontWeight:700}}>{w.name}</td>
                <td style={{fontSize:12,color:"#888"}}>{w.email}</td>
                <td><Badge type={w.source==="tiktok"?"red":w.source==="whatsapp"?"green":"gold"}>{w.source}</Badge></td>
                <td style={{fontSize:11,color:"#888"}}>{w.joined}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Settings() {
  const [settings, setSettings] = useState({emailConfirm:false, maintenance:false, allowReviews:true, allowQA:true, trialWeeks:8, commissionAgent:1});
  return (
    <div>
      <div className="section-title" style={{marginBottom:18}}>Platform Settings</div>
      <div className="two-col">
        <div className="panel">
          <div className="panel-header"><div className="panel-title">⚙️ App Configuration</div></div>
          <div style={{padding:"16px 20px"}}>
            {[
              ["Email Confirmation Required","emailConfirm","Require email verification on signup"],
              ["Maintenance Mode","maintenance","Takes the app offline for all users"],
              ["Allow Reviews","allowReviews","Users can leave reviews on listings"],
              ["Allow Community Q&A","allowQA","Users can post and reply in Q&A"],
            ].map(([label,key,desc])=>(
              <div key={key} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 0",borderBottom:"1px solid #F7F0E3"}}>
                <div>
                  <div style={{fontWeight:700,fontSize:13}}>{label}</div>
                  <div style={{fontSize:11,color:"#888"}}>{desc}</div>
                </div>
                <Toggle checked={settings[key]} onChange={v=>setSettings({...settings,[key]:v})}/>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header"><div className="panel-title">💰 Business Settings</div></div>
          <div style={{padding:"16px 20px"}}>
            <div className="form-group">
              <label className="form-label">Free Trial Duration (Weeks)</label>
              <input className="form-input" type="number" value={settings.trialWeeks} onChange={e=>setSettings({...settings,trialWeeks:e.target.value})}/>
            </div>
            <div className="form-group">
              <label className="form-label">Field Agent Commission per Free Listing ($)</label>
              <input className="form-input" type="number" value={settings.commissionAgent} onChange={e=>setSettings({...settings,commissionAgent:e.target.value})}/>
            </div>
            <div style={{background:"#E8F5EE",borderRadius:8,padding:"12px 14px",marginTop:8}}>
              <div style={{fontSize:11,fontWeight:700,color:"#0A6B3E",marginBottom:4}}>Plan Pricing</div>
              {[["Premium","$3/month"],["Business","$25/month"],["Agency Pro","$60/month"]].map(([plan,price])=>(
                <div key={plan} style={{display:"flex",justifyContent:"space-between",fontSize:12,padding:"3px 0",color:"#444"}}>
                  <span>{plan}</span><span style={{fontWeight:700}}>{price}</span>
                </div>
              ))}
            </div>
            <button className="btn btn-primary" style={{width:"100%",marginTop:14,justifyContent:"center"}}>Save Settings</button>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header"><div className="panel-title">📣 Broadcast Notification</div></div>
        <div style={{padding:"16px 20px"}}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Send To</label>
              <select className="form-select">
                <option>All Users</option>
                <option>Premium Users Only</option>
                <option>Free Users Only</option>
                <option>Cairo Users Only</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Notification Title</label>
              <input className="form-input" placeholder="e.g. Xairod is now live! 🚀"/>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Message</label>
            <textarea className="form-textarea" placeholder="Write your broadcast message here..."/>
          </div>
          <label className="form-check" style={{marginBottom:14}}>
            <input type="checkbox" defaultChecked/> ✈️ Post to Telegram first (t.me/ckairod), then cross-post in-app — F-093
          </label>
          <button className="btn btn-primary" style={{justifyContent:"center"}}>Send Broadcast</button>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header"><div className="panel-title">🔗 Integrations</div></div>
        <div style={{padding:"16px 20px"}}>
          <div className="api-status-row">
            <span><span className="api-status-dot" style={{background:"#1B5478"}}/>✈️ Telegram Community Channel</span>
            <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" style={{fontSize:12,fontWeight:700,color:"#2471A3"}}>t.me/ckairod ↗</a>
          </div>
          <div className="api-status-row">
            <span><span className="api-status-dot" style={{background:GOOGLE_MAPS_KEY?"#0A6B3E":"#C0392B"}}/>🗺️ Google Maps API Key</span>
            {GOOGLE_MAPS_KEY
              ? <Badge type="green">✓ Configured</Badge>
              : <Badge type="red">⚠ Not Set</Badge>}
          </div>
          {!GOOGLE_MAPS_KEY && (
            <div className="alert alert-warn" style={{marginTop:10,marginBottom:0}}>
              Set REACT_APP_GOOGLE_MAPS_KEY in your environment variables to enable address autocomplete (F-083) and the map view in the main app.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── MAIN APP ─────────────────────────────────────────────────────────────
// ─── RESET PASSWORD ───────────────────────────────────────────────────────────
function ResetPassword({onDone}){
  const[pwd,setPwd]=useState("");
  const[confirm,setConfirm]=useState("");
  const[loading,setLoading]=useState(false);
  const[err,setErr]=useState("");
  const[done,setDone]=useState(false);
  const submit=async()=>{
    setErr("");
    if(pwd.length<8){setErr("Min 8 characters.");return;}
    if(pwd!==confirm){setErr("Passwords do not match.");return;}
    setLoading(true);
    const{error}=await supabase.auth.updateUser({password:pwd});
    setLoading(false);
    if(error){setErr("Failed. Please try again.");return;}
    setDone(true);
    setTimeout(()=>onDone(),2500);
  };
  return(
    <>
      <style>{css}</style>
      <div style={{height:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#03311A"}}>
        <div style={{background:"white",borderRadius:18,padding:40,width:360,boxShadow:"0 20px 60px rgba(0,0,0,0.3)"}}>
          <div style={{fontFamily:"'Fraunces',serif",fontSize:28,fontWeight:900,marginBottom:4}}>
            <span style={{color:"#0A6B3E"}}>X</span>airod<span style={{color:"#C8861A"}}>.</span>
          </div>
          <div style={{fontSize:15,fontWeight:700,marginBottom:6}}>{done?"Password Updated ✅":"Set New Password"}</div>
          <div style={{fontSize:12,color:"#888",marginBottom:20}}>{done?"Redirecting to login…":"Choose a strong new password."}</div>
          {!done&&<>
            {err&&<div style={{background:"#FDECEA",color:"#C0392B",borderRadius:8,padding:"10px 14px",fontSize:12,marginBottom:12}}>⚠️ {err}</div>}
            <input type="password" placeholder="New password (min 8 chars)" value={pwd} onChange={e=>setPwd(e.target.value)}
              style={{width:"100%",padding:"10px 12px",borderRadius:8,border:"1.5px solid #EDE4CC",fontFamily:"'Outfit',sans-serif",fontSize:13,marginBottom:10}}/>
            <input type="password" placeholder="Confirm new password" value={confirm} onChange={e=>setConfirm(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&submit()}
              style={{width:"100%",padding:"10px 12px",borderRadius:8,border:"1.5px solid #EDE4CC",fontFamily:"'Outfit',sans-serif",fontSize:13,marginBottom:16}}/>
            <button onClick={submit} disabled={loading}
              style={{width:"100%",padding:"12px",borderRadius:10,border:"none",background:"#0A6B3E",color:"white",fontFamily:"'Outfit',sans-serif",fontSize:14,fontWeight:700,cursor:"pointer"}}>
              {loading?"Updating…":"Update Password →"}
            </button>
          </>}
        </div>
      </div>
    </>
  );
}

// ─── MEDICAL CASES MANAGER ───────────────────────────────────────────────────

const fmtSize=b=>b>1048576?(b/1048576).toFixed(1)+"MB":(b/1024).toFixed(0)+"KB";
const isImgFile=n=>{const e=(n||"").split(".").pop().toLowerCase();return["jpg","jpeg","png","gif","webp"].includes(e);};

const uploadAdminFile=async(file)=>{
  if(!file) return null;
  if(file.size>20*1024*1024){alert("Max 20MB");return null;}
  const fp=`chat/admin/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;
  const{error}=await supabase.storage.from("chat-files").upload(fp,file,{upsert:false,contentType:file.type});
  if(error){alert("Upload failed: "+error.message);return null;}
  const{data:ud}=supabase.storage.from("chat-files").getPublicUrl(fp);
  return{url:ud.publicUrl,name:file.name,size:file.size,mimeType:file.type,isImage:isImgFile(file.name)};
};
function CasesManager(){
  const[cases,setCases]=useState([]);
  const[loading,setLoading]=useState(true);
  const[activeCase,setActiveCase]=useState(null);
  const[messages,setMessages]=useState([]);
  const[input,setInput]=useState("");
  const[sending,setSending]=useState(false);
  const[filter,setFilter]=useState("all");
  const[assigningId,setAssigningId]=useState(null);
  const[adminAttachedFile,setAdminAttachedFile]=useState(null);
  const[adminUploading,setAdminUploading]=useState(false);

  const MANAGERS=["Usman (Founder)","Case Manager 2","Case Manager 3"];
  const STATUS_C={new:"#C0392B",contacted:"#C8861A",qualified:"#8E44AD",converted:"#0A6B3E",closed:"#888"};

  useEffect(()=>{
    supabase.from("leads").select("*").eq("listing_category","health")
      .order("created_at",{ascending:false})
      .then(({data})=>{if(data)setCases(data);setLoading(false);});
  },[]);

  const openCase=async(lead)=>{
    setActiveCase(lead);
    const ref=lead.ref||lead.id;

    // Load by BOTH ref and lead_id to catch all messages regardless of which key was used
    const{data:byRef}=await supabase.from("case_messages").select("*")
      .eq("case_ref",ref).order("created_at",{ascending:true});
    const{data:byId}=await supabase.from("case_messages").select("*")
      .eq("lead_id",lead.id).order("created_at",{ascending:true});

    // Merge and deduplicate
    const allMsgs=[...(byRef||[]),...(byId||[])];
    const seen=new Set();
    const unique=allMsgs.filter(m=>{if(seen.has(m.id))return false;seen.add(m.id);return true;});
    unique.sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
    setMessages(unique);

    // Mark patient messages as read
    await supabase.from("case_messages").update({read_by_manager:true})
      .eq("case_ref",ref).eq("sender_role","patient");
    if(lead.id!==ref){
      await supabase.from("case_messages").update({read_by_manager:true})
        .eq("lead_id",lead.id).eq("sender_role","patient");
    }

    // Subscribe to new messages in real time
    const channel=supabase.channel("admin_case_"+lead.id)
      .on("postgres_changes",{
        event:"INSERT",schema:"public",table:"case_messages",
        filter:`lead_id=eq.${lead.id}`
      },payload=>{
        setMessages(prev=>{
          if(prev.find(m=>m.id===payload.new.id)) return prev;
          return [...prev,payload.new];
        });
      })
      .subscribe();
    // Store channel ref for cleanup
    window._adminCaseChannel=channel;
  };

  const assignManager=async(leadId,name)=>{
    await supabase.from("leads").update({assigned_to:name}).eq("id",leadId);
    setCases(prev=>prev.map(c=>c.id===leadId?{...c,assigned_to:name}:c));
    if(activeCase?.id===leadId) setActiveCase(p=>({...p,assigned_to:name}));
    setAssigningId(null);
  };

  const sendMessage=async()=>{
    if(!input.trim()||sending||!activeCase) return;
    setSending(true);
    const ref=activeCase.ref||activeCase.id;
    const af=adminAttachedFile;
    const{data}=await supabase.from("case_messages").insert({
      case_ref:ref,
      lead_id:activeCase.id,
      sender_id:null,
      sender_name:activeCase.assigned_to||"Xairod Case Manager",
      sender_role:"case_manager",
      message:af?af.name:(input.trim()),
      message_type:af?(af.isImage?"image":"file"):"text",
      file_url:af?af.url:null,
      file_name:af?af.name:null,
      read_by_patient:false,
      read_by_manager:true,
    }).select().single();
    if(data) setMessages(p=>[...p,data]);
    await supabase.from("notifications").insert({
      user_id:activeCase.user_id,icon:"💬",
      message:`Your Case Manager sent you a message about ${ref}. Tap to read.`,
      type:"case_message",metadata:{case_ref:ref}
    });
    if(activeCase.status==="new"){
      await supabase.from("leads").update({status:"contacted"}).eq("id",activeCase.id);
      setCases(p=>p.map(c=>c.id===activeCase.id?{...c,status:"contacted"}:c));
    }
    setInput("");setAdminAttachedFile(null);setSending(false);
  };

  const updateStatus=async(id,status)=>{
    await supabase.from("leads").update({status}).eq("id",id);
    setCases(p=>p.map(c=>c.id===id?{...c,status}:c));
    if(activeCase?.id===id) setActiveCase(p=>({...p,status}));
  };

  const QUICK=[
    "Hello! I'm your Xairod Case Manager. I've received your medical enquiry and will review it within 24 hours.",
    "Could you share any medical reports or test results so I can match you with the right specialist?",
    "I have prepared hospital options for your procedure. I'll send the details shortly.",
    "Your appointment has been confirmed. I'll send your full arrival guide today.",
  ];

  if(activeCase) return(
    <div style={{display:"flex",flexDirection:"column",height:"calc(100vh - 58px)"}}>
      <div style={{background:"#03311A",padding:"12px 20px",display:"flex",alignItems:"center",gap:12,flexShrink:0}}>
        <button onClick={()=>{setActiveCase(null);setMessages([]);if(window._adminCaseChannel){supabase.removeChannel(window._adminCaseChannel);window._adminCaseChannel=null;}}} style={{background:"none",border:"none",color:"white",fontSize:18,cursor:"pointer"}}>←</button>
        <div style={{flex:1}}>
          <div style={{fontFamily:"Fraunces,serif",fontSize:15,fontWeight:800,color:"white"}}>{activeCase.user_name||"Patient"}</div>
          <div style={{fontSize:10,color:"rgba(255,255,255,0.5)"}}>{activeCase.ref||activeCase.id?.slice(0,8)}</div>
          <div style={{fontSize:10,color:"#4DD994",marginTop:1}}>
            👤 {activeCase.assigned_to||"Unassigned"} ·
            <button onClick={()=>setAssigningId(activeCase.id)} style={{background:"none",border:"none",color:"rgba(255,255,255,0.5)",fontSize:10,cursor:"pointer",marginLeft:4}}>Reassign</button>
          </div>
        </div>
        <select value={activeCase.status||"new"} onChange={e=>updateStatus(activeCase.id,e.target.value)}
          style={{background:"rgba(255,255,255,0.1)",border:"1px solid rgba(255,255,255,0.2)",color:"white",padding:"5px 9px",borderRadius:7,fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"Outfit,sans-serif"}}>
          {["new","contacted","qualified","converted","closed"].map(s=><option key={s} value={s} style={{background:"#0a1a0a"}}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
        </select>
      </div>

      {assigningId&&(
        <div style={{background:"#0A6B3E",padding:"10px 20px",display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",flexShrink:0}}>
          <span style={{fontSize:11,fontWeight:700,color:"white"}}>Assign to:</span>
          {MANAGERS.map(m=>(
            <button key={m} onClick={()=>assignManager(activeCase.id,m)}
              style={{padding:"5px 14px",borderRadius:8,border:"1.5px solid rgba(255,255,255,0.3)",background:activeCase.assigned_to===m?"white":"transparent",color:activeCase.assigned_to===m?"#0A6B3E":"white",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"Outfit,sans-serif"}}>
              {m}
            </button>
          ))}
          <button onClick={()=>setAssigningId(null)} style={{background:"none",border:"none",color:"rgba(255,255,255,0.4)",cursor:"pointer",fontSize:16}}>×</button>
        </div>
      )}

      <div style={{background:"#1a1510",borderBottom:"1px solid rgba(255,255,255,0.07)",padding:"10px 20px",flexShrink:0}}>
        <div style={{fontSize:10,fontWeight:700,color:"rgba(255,255,255,0.3)",textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>Patient Details</div>
        <div style={{fontSize:12,color:"rgba(255,255,255,0.6)",lineHeight:1.8,whiteSpace:"pre-wrap"}}>{activeCase.what_i_need}</div>
        <div style={{display:"flex",gap:8,marginTop:8,flexWrap:"wrap"}}>
          {activeCase.when_needed&&<span style={{fontSize:10,background:"rgba(77,217,148,0.1)",color:"#4DD994",padding:"2px 8px",borderRadius:6,fontWeight:700}}>📅 {activeCase.when_needed}</span>}
          {activeCase.budget&&<span style={{fontSize:10,background:"rgba(200,134,26,0.1)",color:"#F5C550",padding:"2px 8px",borderRadius:6,fontWeight:700}}>💰 {activeCase.budget}</span>}
        </div>
      </div>

      <div style={{flex:1,overflowY:"auto",padding:"14px 20px",display:"flex",flexDirection:"column",gap:10}}>
        {messages.length===0&&<div style={{textAlign:"center",padding:40,color:"rgba(255,255,255,0.3)",fontSize:12}}>No messages yet. Send the patient a message below.</div>}
        {messages.map((msg,i)=>{
          const isMe=msg.sender_role==="case_manager";
          return(
            <div key={msg.id||i} style={{display:"flex",justifyContent:isMe?"flex-end":"flex-start"}}>
              <div style={{maxWidth:"78%"}}>
                {!isMe&&<div style={{fontSize:9,fontWeight:700,color:"rgba(255,255,255,0.4)",marginBottom:2}}>{msg.sender_name}</div>}
                <div style={{background:isMe?"#0A6B3E":"rgba(255,255,255,0.08)",color:"#FEFCF7",padding:"9px 13px",borderRadius:isMe?"12px 12px 4px 12px":"12px 12px 12px 4px",fontSize:12,lineHeight:1.55}}>
                  {(msg.message_type==="image"||msg.message_type==="file")&&msg.file_url?(
                    msg.message_type==="image"?(
                      <div><img src={msg.file_url} alt={msg.file_name||"image"} onClick={()=>window.open(msg.file_url,"_blank")}
                        style={{maxWidth:"100%",maxHeight:240,borderRadius:7,display:"block",cursor:"pointer",marginBottom:3}}/>
                        <div style={{fontSize:9,color:"rgba(255,255,255,0.4)"}}>{msg.file_name} {msg.file_size?`· ${fmtSize(msg.file_size)}`:""}</div></div>
                    ):(
                      <a href={msg.file_url} target="_blank" rel="noreferrer" style={{display:"flex",gap:8,alignItems:"center",padding:"6px 8px",background:"rgba(255,255,255,0.06)",borderRadius:7,textDecoration:"none"}}>
                        <span style={{fontSize:20}}>📄</span>
                        <div><div style={{fontSize:11,fontWeight:700,color:"#4DD994"}}>{msg.file_name||"Document"}</div><div style={{fontSize:9,color:"rgba(255,255,255,0.35)"}}>Tap to open</div></div>
                      </a>
                    )
                  ):<span style={{whiteSpace:"pre-wrap"}}>{msg.message}</span>}
                </div>
                <div style={{fontSize:9,color:"rgba(255,255,255,0.2)",marginTop:2,textAlign:isMe?"right":"left"}}>
                  {new Date(msg.created_at).toLocaleString()}
                  {isMe&&" · "}{isMe&&(msg.read_by_patient?"Seen by patient":"Sent")}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{padding:"6px 20px 0",overflowX:"auto",display:"flex",gap:6,flexShrink:0,paddingBottom:4}}>
        {QUICK.map(q=>(
          <button key={q} onClick={()=>setInput(q)}
            style={{background:"rgba(77,217,148,0.08)",border:"1px solid rgba(77,217,148,0.15)",borderRadius:8,padding:"5px 12px",fontSize:10,color:"#4DD994",cursor:"pointer",fontWeight:600,flexShrink:0,fontFamily:"Outfit,sans-serif",whiteSpace:"nowrap"}}>
            {q.slice(0,30)}…
          </button>
        ))}
      </div>

      <div style={{padding:"10px 20px 20px",background:"#141008",borderTop:"1px solid rgba(255,255,255,0.06)",flexShrink:0,display:"flex",gap:10}}>
        <textarea value={input} onChange={e=>setInput(e.target.value)}
          onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMessage();}}}
          placeholder="Message the patient…" rows={2}
          style={{flex:1,padding:"10px 12px",borderRadius:10,border:"1px solid rgba(255,255,255,0.1)",background:"rgba(255,255,255,0.05)",color:"#FEFCF7",fontFamily:"Outfit,sans-serif",fontSize:13,resize:"none",outline:"none"}}/>
        <button onClick={sendMessage} disabled={!input.trim()||sending}
          style={{padding:"0 18px",borderRadius:10,border:"none",background:input.trim()?"#4DD994":"rgba(255,255,255,0.1)",color:input.trim()?"#03311A":"rgba(255,255,255,0.3)",fontWeight:800,fontSize:14,cursor:input.trim()?"pointer":"default",flexShrink:0,fontFamily:"Outfit,sans-serif"}}>
          {sending?"…":"Send →"}
        </button>
      </div>
    </div>
  );

  const filtered=filter==="all"?cases:cases.filter(c=>c.status===filter);
  return(
    <div>
      <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
        {["all","new","contacted","qualified","converted","closed"].map(f=>(
          <button key={f} onClick={()=>setFilter(f)}
            style={{padding:"6px 14px",borderRadius:20,border:"1.5px solid",borderColor:filter===f?"#0A6B3E":"#EDE4CC",background:filter===f?"#0A6B3E":"white",color:filter===f?"white":"#555",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"Outfit,sans-serif",textTransform:"capitalize"}}>
            {f} ({f==="all"?cases.length:cases.filter(c=>c.status===f).length})
          </button>
        ))}
      </div>
      {loading?<div style={{padding:40,textAlign:"center",color:"#888"}}>Loading…</div>:
      filtered.length===0?<div style={{padding:40,textAlign:"center",color:"#888"}}>No {filter} medical cases</div>:
      filtered.map(lead=>(
        <div key={lead.id} style={{background:"white",border:"1px solid #EDE4CC",borderLeft:"4px solid "+(STATUS_C[lead.status]||"#888"),borderRadius:12,padding:16,marginBottom:10,cursor:"pointer"}} onClick={()=>openCase(lead)}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
            <div>
              <div style={{fontFamily:"Fraunces,serif",fontSize:14,fontWeight:700}}>{lead.user_name||"Patient"}</div>
              <div style={{fontSize:10,color:"#888",marginTop:2,display:"flex",gap:8,alignItems:"center"}}>
                <span style={{fontFamily:"monospace",fontWeight:700,color:"#0A6B3E"}}>{lead.ref||lead.id?.slice(0,8)}</span>
                · {new Date(lead.created_at).toLocaleDateString()}
                {lead.assigned_to?<span style={{fontSize:9,padding:"2px 7px",borderRadius:8,background:"rgba(77,217,148,0.1)",color:"#0A6B3E",fontWeight:700}}>👤 {lead.assigned_to}</span>:<span style={{fontSize:9,padding:"2px 7px",borderRadius:8,background:"rgba(200,134,26,0.1)",color:"#C8861A",fontWeight:700}}>⚠️ Unassigned</span>}
              </div>
            </div>
            <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4}}>
              <span style={{fontSize:9,padding:"3px 8px",borderRadius:10,fontWeight:800,textTransform:"uppercase",background:(STATUS_C[lead.status]||"#888")+"18",color:STATUS_C[lead.status]||"#888"}}>{lead.status||"new"}</span>
              <span style={{fontSize:10,fontWeight:700,color:"#0A6B3E"}}>Open Chat →</span>
            </div>
          </div>
          <div style={{fontSize:11,color:"#555",lineHeight:1.6,overflow:"hidden",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical"}}>{lead.what_i_need}</div>
          {lead.when_needed&&<div style={{fontSize:10,color:"#888",marginTop:6}}>📅 {lead.when_needed}{lead.budget&&" · 💰 "+lead.budget}</div>}
        </div>
      ))}
    </div>
  );
}

// ─── MESSAGES MONITOR ─────────────────────────────────────────────────────────

// ── SAFE LINKS (block javascript:/data: URLs coming from user-supplied metadata) ──
const safeHref=(u)=>{try{const x=new URL(String(u||""),window.location.origin);return(x.protocol==="https:"||x.protocol==="http:")?x.href:"#";}catch(e){return "#";}};
const fmtBytes=(b)=>!b?"":b>1048576?(b/1048576).toFixed(1)+"MB":Math.round(b/1024)+"KB";

// ── ACCOUNT DELETION REQUESTS (data-protection queue) ───────────────────────

// ── PAYOUTS: money released by customers → send to the business → record the transfer ──
function PayoutsManager(){
  const[rows,setRows]=useState([]);
  const[biz,setBiz]=useState({});
  const[people,setPeople]=useState({});
  const[tab,setTab]=useState("released");
  const[refs,setRefs]=useState({});
  const[busy,setBusy]=useState("");
  const[msg,setMsg]=useState(null);
  const[loading,setLoading]=useState(true);
  const money=(n)=>(Number(n)||0).toLocaleString();
  const ps=(b)=>b.payout_status||(b.status==="completed"?"released":"held");
  const load=async()=>{
    setLoading(true);
    const{data,error}=await supabase.from("bookings").select("*").eq("payment_status","paid").order("created_at",{ascending:false}).limit(500);
    if(error){setMsg({t:"error",m:"Could not load payments: "+error.message});setLoading(false);return;}
    const list=data||[];setRows(list);
    const bids=[...new Set(list.map(b=>b.business_id).filter(Boolean))];
    const uids=[...new Set(list.map(b=>b.user_id).filter(Boolean))];
    if(bids.length){const{data:bs}=await supabase.from("business_accounts").select("id,name,email,payout_account").in("id",bids);setBiz(Object.fromEntries((bs||[]).map(x=>[x.id,x])));}
    if(uids.length){const{data:ps2}=await supabase.from("profiles").select("id,name,email").in("id",uids);setPeople(Object.fromEntries((ps2||[]).map(x=>[x.id,x])));}
    setLoading(false);
  };
  useEffect(()=>{load();},[]);
  const sum=(arr,f)=>arr.reduce((s,b)=>s+(Number(b[f])||0),0);
  const by=(s)=>rows.filter(b=>ps(b)===s);
  const released=by("released"),disputed=by("disputed"),held=by("held"),paidOut=by("paid_out");
  const keeps=(b)=>(Number(b.gross_amount)||0)-(Number(b.payout_amount)||0);
  const emailBusiness=async(to,template,data)=>{
    try{
      const{data:sess}=await supabase.auth.getSession();
      const token=sess&&sess.session&&sess.session.access_token;
      if(!token||!to) return;
      await fetch(`${process.env.REACT_APP_SUPABASE_URL}/functions/v1/send-email`,{method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${token}`},body:JSON.stringify({to,template,data})});
    }catch(e){/* email is best-effort */}
  };
  const markPaid=async(b)=>{
    const reference=(refs[b.id]||"").trim();
    if(reference.length<3){setMsg({t:"error",m:"Enter the transfer reference (from your bank or Paystack) before marking it paid out."});return;}
    if(!window.confirm("Mark "+money(b.payout_amount)+" "+(b.currency||"NGN")+" as SENT to "+((biz[b.business_id]||{}).name||"the business")+"?\n\nOnly do this after the transfer has really been made.")) return;
    setBusy(b.id);setMsg(null);
    const{error}=await supabase.rpc("admin_mark_paid_out",{p_booking:b.id,p_reference:reference});
    setBusy("");
    if(error){setMsg({t:"error",m:"Could not record the payout: "+error.message});return;}
    const bz=biz[b.business_id]||{};
    emailBusiness(bz.email,"payout_sent",{name:bz.name||"",amount:String(b.payout_amount||0),currency:b.currency||"NGN",reference});
    setMsg({t:"success",m:"Recorded as paid out. The business can now see it in their dashboard."});
    load();
  };
  const releaseNow=async(b)=>{
    if(!window.confirm("Release "+money(b.payout_amount)+" "+(b.currency||"NGN")+" to the business now?\n\n"+(ps(b)==="disputed"?"The customer reported a problem. Release only after you have reviewed it.":"The customer has not confirmed the service yet."))) return;
    setBusy(b.id);setMsg(null);
    const{error}=await supabase.rpc("admin_release_booking",{p_booking:b.id});
    setBusy("");
    if(error){setMsg({t:"error",m:"Could not release: "+error.message});return;}
    setMsg({t:"success",m:"Released. It now appears under “Awaiting payout”."});
    load();
  };
  const TABS=[["released","Awaiting payout",released],["disputed","Problems reported",disputed],["held","Held in escrow",held],["paid_out","Paid out",paidOut]];
  const list={released,disputed,held,paid_out:paidOut}[tab]||[];
  return(
    <div>
      <div className="section-title">Payouts</div>
      <div className="kpi-grid">
        {[["Awaiting payout",money(sum(released,"payout_amount")),released.length+" to send","gold"],
          ["Problems reported",money(sum(disputed,"payout_amount")),disputed.length+" on hold","red"],
          ["Held in escrow",money(sum(held,"payout_amount")),held.length+" waiting for customers","blue"],
          ["Paid out",money(sum(paidOut,"payout_amount")),paidOut.length+" sent","green"],
          ["Xairod keeps (all paid)",money(rows.reduce((s,b)=>s+keeps(b),0)),"fees + commission","green"]].map(([l,v,s,col])=>(
          <div key={l} className={`kpi-card ${col}`}><div className="kpi-label">{l}</div><div className="kpi-value">{v}</div><div style={{fontSize:10,opacity:0.7}}>{s}</div></div>
        ))}
      </div>
      {msg&&<div className={"alert alert-"+(msg.t==="error"?"error":"success")} style={{marginBottom:12}}>{msg.m}</div>}
      <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:12}}>
        {TABS.map(([id,label,arr])=>(
          <button key={id} className={"btn btn-sm "+(tab===id?"btn-primary":"btn-outline")} onClick={()=>setTab(id)}>{label} ({arr.length})</button>
        ))}
      </div>
      {tab==="released"&&<div style={{fontSize:11,color:"#888",marginBottom:10,lineHeight:1.6}}>Customers confirmed these. Before sending money, check in your Paystack dashboard that the customer's payment (Paystack ref below) really arrived. After you transfer it, enter the transfer reference and tap “Mark paid out” — the business then sees it as paid.</div>}
      {tab==="disputed"&&<div style={{fontSize:11,color:"#888",marginBottom:10,lineHeight:1.6}}>The customer reported a problem, so the money stays on hold. Talk to both sides. To refund the customer, refund the payment in Paystack and leave it on hold; to pay the business, tap “Release to business”.</div>}
      <div className="panel">
        {loading?<div style={{padding:20,color:"#888"}}>Loading…</div>:list.length===0?(
          <div className="empty-state"><div className="empty-text">Nothing here</div></div>
        ):(
          <table>
            <thead><tr><th>Job</th><th>Business &amp; bank</th><th>Customer</th><th>Paid</th><th>Business gets</th><th>Xairod keeps</th><th></th></tr></thead>
            <tbody>
              {list.map(b=>{
                const bz=biz[b.business_id]||{},pa=bz.payout_account||{},cu=people[b.user_id]||{};
                return(
                  <tr key={b.id}>
                    <td style={{fontWeight:700,maxWidth:150}}>{b.listing_name||"—"}<div style={{fontSize:10,color:"#888",fontWeight:400}}>{new Date(b.created_at).toLocaleDateString()}{b.paystack_ref?" · Paystack "+b.paystack_ref:""}</div></td>
                    <td>{bz.name||"—"}<div style={{fontSize:10,color:"#888"}}>{pa.bank_name?pa.bank_name+" · "+(pa.account_number||"")+" · "+(pa.account_name||""):"No bank details yet"}</div></td>
                    <td>{cu.name||"—"}<div style={{fontSize:10,color:"#888"}}>{cu.email||""}</div></td>
                    <td>{money(b.gross_amount)} {b.currency||"NGN"}</td>
                    <td style={{fontWeight:800}}>{money(b.payout_amount)}</td>
                    <td style={{color:"#0A6B3E"}}>{money(keeps(b))}</td>
                    <td style={{minWidth:200}}>
                      {tab==="released"&&(
                        <div style={{display:"flex",gap:6}}>
                          <input className="form-input" placeholder="Transfer reference" value={refs[b.id]||""} onChange={e=>setRefs({...refs,[b.id]:e.target.value})} style={{padding:"6px 8px",fontSize:12}} aria-label="Transfer reference"/>
                          <button className="btn btn-sm btn-primary" disabled={busy===b.id} onClick={()=>markPaid(b)}>Mark paid out</button>
                        </div>)}
                      {tab==="disputed"&&(
                        <div>
                          <div style={{fontSize:11,color:"#C0392B",marginBottom:6}}>“{b.dispute_reason||"No reason given"}”</div>
                          <button className="btn btn-sm btn-outline" disabled={busy===b.id} onClick={()=>releaseNow(b)}>Release to business</button>
                        </div>)}
                      {tab==="held"&&<button className="btn btn-sm btn-outline" disabled={busy===b.id} onClick={()=>releaseNow(b)}>Release now (override)</button>}
                      {tab==="paid_out"&&<div style={{fontSize:11,color:"#888"}}>Sent {b.paid_out_at?new Date(b.paid_out_at).toLocaleDateString():""}<br/>Ref {b.payout_reference||"—"}</div>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}


// ── CURRENCIES: exchange rates, overrides, margins, rollout switches, and the currency record of every payment ──
function CurrencyManager(){
  const[tab,setTab]=useState("rates");
  const[cur,setCur]=useState([]);const[rates,setRates]=useState([]);const[st,setSt]=useState(null);
  const[flags,setFlags]=useState([]);const[log,setLog]=useState([]);const[snaps,setSnaps]=useState([]);
  const[intents,setIntents]=useState([]);const[audit,setAudit]=useState([]);
  const[msg,setMsg]=useState(null);const[busy,setBusy]=useState("");const[loading,setLoading]=useState(true);
  const[ov,setOv]=useState({});const[mg,setMg]=useState({});const[form,setForm]=useState({});const[fl,setFl]=useState({});const[rf,setRf]=useState({});
  const num=(n)=>(Number(n)||0).toLocaleString(undefined,{maximumFractionDigits:2});
  const load=async()=>{
    setLoading(true);
    const [a,b,c2,d,e,f,g,h]=await Promise.all([
      supabase.from("supported_currencies").select("*").order("display_order"),
      supabase.from("currency_rates").select("*").eq("status","ok").order("fetched_at",{ascending:false}).limit(400),
      supabase.from("currency_settings").select("*").eq("id",1).maybeSingle(),
      supabase.from("feature_flags").select("*").order("key"),
      supabase.from("rate_fetch_log").select("*").order("created_at",{ascending:false}).limit(12),
      supabase.from("transaction_currency_snapshots").select("*").order("created_at",{ascending:false}).limit(100),
      supabase.from("payment_intents").select("*").order("created_at",{ascending:false}).limit(100),
      supabase.from("admin_audit_log").select("*").order("created_at",{ascending:false}).limit(20)]);
    setCur(a.data||[]);setRates(b.data||[]);setSt(c2.data||null);setFlags(d.data||[]);setLog(e.data||[]);setSnaps(f.data||[]);setIntents(g.data||[]);setAudit(h.data||[]);
    if(c2.data) setForm({margin:c2.data.global_margin_pct,validity:c2.data.rate_validity_hours,refresh:c2.data.refresh_interval_hours,jump:c2.data.max_rate_jump_pct,lock:c2.data.quote_lock_minutes});
    setLoading(false);
  };
  useEffect(()=>{load();},[]);
  const rpc=async(name,args,okMsg)=>{
    setBusy(name);setMsg(null);
    const{error}=await supabase.rpc(name,args);
    setBusy("");
    if(error){setMsg({t:"error",m:error.message});return false;}
    setMsg({t:"success",m:okMsg});await load();return true;
  };
  const now=Date.now();
  const current=(code)=>{
    const mine=rates.filter(r=>r.currency_code===code);
    const live=mine.find(r=>r.is_override&&(!r.override_expires_at||new Date(r.override_expires_at).getTime()>now));
    const r=live||mine.find(x=>!x.is_override);
    if(!r) return null;
    const hrs=(now-new Date(r.fetched_at).getTime())/3600000;
    return{r,live:!!live,hrs,stale:!live&&st&&hrs>st.rate_validity_hours,ngnPerUnit:1/Number(r.per_ngn)};
  };
  const refreshNow=async()=>{
    setBusy("refresh");setMsg(null);
    const{data,error}=await supabase.functions.invoke("refresh-rates",{body:{}});
    setBusy("");
    if(error||!data||!data.ok){setMsg({t:"error",m:"Could not refresh: "+((data&&(data.error||(data.failed_providers||[]).join("; ")))||(error&&error.message)||"no provider answered")});await load();return;}
    setMsg({t:"success",m:"Rates refreshed from "+(data.providers||[data.provider]).join(" + ")+": "+data.updated+" updated, "+data.rejected+" rejected"+((data.missing||[]).length?", no rate for "+data.missing.join(", "):"")+"."});
    await load();
  };
  const setOverride=async(code)=>{
    const o=ov[code]||{};const perUnit=Number(o.rate);
    if(!(perUnit>0)){setMsg({t:"error",m:"Enter the rate as naira per 1 "+code+" (for example 1520)."});return;}
    if(!window.confirm("Set a MANUAL rate: 1 "+code+" = ₦"+perUnit+"?\n\nEvery customer price in "+code+" will use it"+(o.hours?" for "+o.hours+" hours":" until you clear it")+".")) return;
    await rpc("admin_set_rate_override",{p_code:code,p_per_ngn:1/perUnit,p_reason:(o.reason||"").trim(),p_hours:o.hours?Number(o.hours):null},"Manual rate set for "+code+".");
  };
  const issueRefund=async(i)=>{
    const r=rf[i.id]||{};
    if((r.reason||"").trim().length<3){setMsg({t:"error",m:"Enter a reason for the refund."});return;}
    if(!window.confirm("Refund "+(r.amount?("₦"+num(r.amount)):("the full ₦"+num(i.amount_ngn)))+" for payment "+i.reference+"?\n\nPaystack sends it back to the customer in naira.")) return;
    setBusy(i.id);setMsg(null);
    const{data,error}=await supabase.functions.invoke("admin-refund",{body:{booking_id:i.booking_id,amount_ngn:r.amount?Number(r.amount):null,reason:r.reason,reference:i.reference}});
    setBusy("");
    if(error||!data||!data.ok){setMsg({t:"error",m:"Refund failed: "+((data&&data.error)||(error&&error.message)||"unknown error")});return;}
    setMsg({t:"success",m:"Refund "+data.status+": ₦"+num(data.amount_ngn)+"."});await load();
  };
  const TABS=[["rates","Rates & currencies"],["settings","Settings & rollout"],["payments","Payments"],["log","Refresh log & audit"]];
  const Pill=({color,children})=>(<span style={{display:"inline-block",padding:"2px 8px",borderRadius:10,fontSize:10,fontWeight:800,background:color+"22",color}}>{children}</span>);
  return(
    <div>
      <div className="section-title">Currencies</div>
      {msg&&<div className={"alert alert-"+(msg.t==="error"?"error":"success")} style={{marginBottom:12}}>{msg.m}</div>}
      <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:12}}>
        {TABS.map(([id,label])=>(<button key={id} className={"btn btn-sm "+(tab===id?"btn-primary":"btn-outline")} onClick={()=>setTab(id)}>{label}</button>))}
        <button className="btn btn-sm btn-outline" disabled={busy==="refresh"} onClick={refreshNow} style={{marginLeft:"auto"}}>{busy==="refresh"?"Refreshing…":"🔄 Refresh rates now"}</button>
      </div>
      {loading?<div className="panel" style={{padding:20,color:"#888"}}>Loading…</div>:<>
      {tab==="rates"&&(()=>{const missing=cur.filter(x=>x.code!=="NGN"&&x.enabled&&!current(x.code));return missing.length===0?null:(
        <div className="alert alert-error" role="alert" style={{marginBottom:12,lineHeight:1.6}}>
          <b>{missing.length===cur.filter(x=>x.code!=="NGN"&&x.enabled).length?"No exchange rates have been loaded yet.":"No rate for: "+missing.map(x=>x.code).join(", ")+"."}</b> Until a rate exists, customers see “Naira price not available yet” for services priced in these currencies and cannot book them.
          Click <b>Refresh rates now</b>. If it says no provider is set up, add <code>WISE_API_TOKEN</code> (or <code>OXR_APP_ID</code>) in Supabase → Edge Functions → Secrets.
        </div>);})()}
      {tab==="rates"&&(
        <div className="panel">
          <div style={{fontSize:11,color:"#888",padding:"10px 14px",lineHeight:1.6}}>Rates are naira per 1 unit of each currency. A business that prices in a currency is paid in naira at the rate on the day the customer pays; customers pay the same naira amount plus the margin. A currency with no fresh rate cannot be sold.</div>
          <table>
            <thead><tr><th>Currency</th><th>On</th><th>1 unit =</th><th>Source</th><th>Updated</th><th>Margin %</th><th>Manual rate</th></tr></thead>
            <tbody>
              {cur.map(x=>{const k=x.code==="NGN"?null:current(x.code);const o=ov[x.code]||{};
                return(
                  <tr key={x.code}>
                    <td style={{fontWeight:800}}>{x.code}<div style={{fontSize:10,color:"#888",fontWeight:400}}>{x.name}</div></td>
                    <td>{x.code==="NGN"?<Pill color="#0A6B3E">Base</Pill>:<input type="checkbox" aria-label={"Enable "+x.code} checked={!!x.enabled} disabled={!!busy} onChange={e=>rpc("admin_set_currency_enabled",{p_code:x.code,p_enabled:e.target.checked},x.code+(e.target.checked?" enabled.":" disabled."))}/>}</td>
                    <td>{x.code==="NGN"?"₦1":k?"₦"+num(k.ngnPerUnit):<span style={{color:"#C0392B"}}>no rate</span>}</td>
                    <td>{k?(k.live?<Pill color="#C8861A">Manual override</Pill>:k.r.provider):"—"}</td>
                    <td>{k?(k.live?(k.r.override_expires_at?"until "+new Date(k.r.override_expires_at).toLocaleString():"until cleared"):<>{k.hrs<1?"<1h":Math.round(k.hrs)+"h"} ago {k.stale?<Pill color="#C0392B">Stale</Pill>:<Pill color="#0A6B3E">Fresh</Pill>}</>):"—"}</td>
                    <td>{x.code==="NGN"?"—":<div style={{display:"flex",gap:4}}><input className="form-input" style={{width:60,padding:"4px 6px",fontSize:12}} placeholder={String(st?st.global_margin_pct:"")} aria-label={"Margin "+x.code} value={mg[x.code]!==undefined?mg[x.code]:(x.margin_pct==null?"":x.margin_pct)} onChange={e=>setMg({...mg,[x.code]:e.target.value})}/><button className="btn btn-sm btn-outline" disabled={!!busy} onClick={()=>rpc("admin_set_currency_margin",{p_code:x.code,p_margin:(mg[x.code]===undefined?x.margin_pct:mg[x.code])===""||(mg[x.code]===undefined&&x.margin_pct==null)?null:Number(mg[x.code]!==undefined?mg[x.code]:x.margin_pct)},"Margin saved for "+x.code+".")}>Save</button></div>}</td>
                    <td style={{minWidth:230}}>{x.code==="NGN"?"—":<div>
                      <div style={{display:"flex",gap:4,marginBottom:4}}>
                        <input className="form-input" style={{width:70,padding:"4px 6px",fontSize:12}} placeholder="₦ per 1" aria-label={"Manual rate "+x.code} value={o.rate||""} onChange={e=>setOv({...ov,[x.code]:{...o,rate:e.target.value}})}/>
                        <input className="form-input" style={{width:80,padding:"4px 6px",fontSize:12}} placeholder="reason" aria-label={"Reason "+x.code} value={o.reason||""} onChange={e=>setOv({...ov,[x.code]:{...o,reason:e.target.value}})}/>
                        <input className="form-input" style={{width:46,padding:"4px 6px",fontSize:12}} placeholder="hrs" aria-label={"Hours "+x.code} value={o.hours||""} onChange={e=>setOv({...ov,[x.code]:{...o,hours:e.target.value}})}/>
                      </div>
                      <button className="btn btn-sm btn-outline" disabled={!!busy} onClick={()=>setOverride(x.code)}>Set</button>{" "}
                      {k&&k.live&&<button className="btn btn-sm btn-outline" disabled={!!busy} onClick={()=>rpc("admin_clear_rate_override",{p_code:x.code},"Manual rate cleared for "+x.code+".")}>Clear</button>}
                    </div>}</td>
                  </tr>);})}
            </tbody>
          </table>
        </div>)}
      {tab==="settings"&&(
        <div style={{display:"grid",gap:14}}>
          <div className="panel" style={{padding:14}}>
            <div style={{fontWeight:800,marginBottom:8}}>Rate settings</div>
            {[["margin","Default margin % (customer pays a little more than the plain rate)"],["validity","Hours a rate stays valid before the currency is paused"],["refresh","Refresh every (hours)"],["jump","Reject a rate that jumps by more than %"],["lock","Minutes a naira price is locked after reserving"]].map(([k,label])=>(
              <div key={k} style={{display:"flex",alignItems:"center",gap:10,marginBottom:6}}><input className="form-input" style={{width:80}} aria-label={label} value={form[k]===undefined?"":form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/><span style={{fontSize:12}}>{label}</span></div>))}
            <button className="btn btn-primary btn-sm" disabled={!!busy} onClick={async()=>{const ok=await rpc("admin_update_currency_settings",{p_margin:Number(form.margin),p_validity_hours:Number(form.validity),p_refresh_hours:Number(form.refresh),p_max_jump:Number(form.jump)},"Settings saved.");if(ok) await rpc("admin_set_quote_lock",{p_minutes:Number(form.lock)},"Settings saved.");}}>Save settings</button>
          </div>
          <div className="panel" style={{padding:14}}>
            <div style={{fontWeight:800,marginBottom:4}}>Rollout switches</div>
            <div style={{fontSize:11,color:"#888",marginBottom:8,lineHeight:1.6}}>Switched off = everything stays in plain naira. Use the percentage to roll out gradually, and the list to test with specific accounts first.</div>
            {flags.map(f=>{const v=fl[f.key]||{};const en=v.enabled===undefined?f.enabled:v.enabled;const pc=v.rollout===undefined?f.rollout_percent:v.rollout;const al=v.allow===undefined?(f.allow_user_ids||[]).join(", "):v.allow;
              return(<div key={f.key} style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",marginBottom:8,paddingBottom:8,borderBottom:"1px solid #eee"}}>
                <label style={{minWidth:210,fontSize:12,fontWeight:700}}><input type="checkbox" aria-label={f.key} checked={!!en} onChange={e=>setFl({...fl,[f.key]:{...v,enabled:e.target.checked}})}/> {f.key}</label>
                <input className="form-input" style={{width:60}} aria-label={f.key+" rollout %"} value={pc} onChange={e=>setFl({...fl,[f.key]:{...v,rollout:e.target.value}})}/><span style={{fontSize:11}}>% of users</span>
                <input className="form-input" style={{flex:1,minWidth:160}} placeholder="always-on user ids (comma separated)" aria-label={f.key+" allow list"} value={al} onChange={e=>setFl({...fl,[f.key]:{...v,allow:e.target.value}})}/>
                <button className="btn btn-sm btn-primary" disabled={!!busy} onClick={()=>rpc("admin_set_flag",{p_key:f.key,p_enabled:!!en,p_rollout:Number(pc),p_allow:String(al||"").split(",").map(s=>s.trim()).filter(Boolean)},f.key+" saved.")}>Save</button>
              </div>);})}
          </div>
        </div>)}
      {tab==="payments"&&(
        <div style={{display:"grid",gap:14}}>
          <div className="panel">
            <div style={{fontWeight:800,padding:"12px 14px 0"}}>What each customer saw and paid (frozen at checkout)</div>
            {snaps.length===0?<div className="empty-state"><div className="empty-text">No payments yet</div></div>:(
            <table><thead><tr><th>Reference</th><th>Charged (NGN)</th><th>Business price</th><th>Customer saw</th><th>Rate</th><th>Provider</th><th>When</th></tr></thead>
              <tbody>{snaps.map(s=>(<tr key={s.id}>
                <td style={{fontFamily:"monospace",fontSize:11}}>{s.payment_reference}</td>
                <td style={{fontWeight:800}}>₦{num(s.charge_amount_ngn)}</td>
                <td>{s.source_currency&&s.source_currency!=="NGN"?num(s.source_amount)+" "+s.source_currency:"naira"}</td>
                <td>{s.display_currency==="NGN"?"naira":num(s.display_amount)+" "+s.display_currency}</td>
                <td style={{fontSize:11}}>{s.fx_ngn_per_unit?"1 "+s.source_currency+" = ₦"+num(s.fx_ngn_per_unit):Number(s.rate_used)!==1?String(Number(s.rate_used).toPrecision(5)):"—"}{Number(s.margin_pct)?" (+"+s.margin_pct+"%)":""}</td>
                <td style={{fontSize:11}}>{s.rate_provider||"—"}</td>
                <td style={{fontSize:11}}>{new Date(s.created_at).toLocaleString()}</td></tr>))}</tbody></table>)}
          </div>
          <div className="panel">
            <div style={{fontWeight:800,padding:"12px 14px 0"}}>Payments that need attention, and refunds</div>
            {(()=>{const rows=intents.filter(i=>i.failure_reason||i.status==="failed");return rows.length===0?<div className="empty-state"><div className="empty-text">Nothing needs attention</div></div>:(
            <table><thead><tr><th>Reference</th><th>Amount</th><th>Problem</th><th>Refund</th></tr></thead>
              <tbody>{rows.map(i=>{const r=rf[i.id]||{};return(<tr key={i.id}>
                <td style={{fontFamily:"monospace",fontSize:11}}>{i.reference}<div style={{fontSize:10,color:"#888"}}>{i.status}</div></td>
                <td>₦{num(i.amount_ngn)}</td>
                <td style={{color:"#C0392B",fontSize:12}}>{i.failure_reason||i.status}</td>
                <td style={{minWidth:230}}>{i.booking_id&&i.status!=="refunded"?<div style={{display:"flex",gap:4}}>
                  <input className="form-input" style={{width:70,padding:"4px 6px",fontSize:12}} placeholder="full" aria-label={"Refund amount "+i.reference} value={r.amount||""} onChange={e=>setRf({...rf,[i.id]:{...r,amount:e.target.value}})}/>
                  <input className="form-input" style={{width:90,padding:"4px 6px",fontSize:12}} placeholder="reason" aria-label={"Refund reason "+i.reference} value={r.reason||""} onChange={e=>setRf({...rf,[i.id]:{...r,reason:e.target.value}})}/>
                  <button className="btn btn-sm btn-outline" disabled={busy===i.id} onClick={()=>issueRefund(i)}>Refund</button></div>:<span style={{fontSize:11,color:"#888"}}>{i.status==="refunded"?"Refunded":"No booking to refund"}</span>}</td></tr>);})}</tbody></table>);})()}
          </div>
        </div>)}
      {tab==="log"&&(
        <div style={{display:"grid",gap:14}}>
          <div className="panel"><div style={{fontWeight:800,padding:"12px 14px 0"}}>Rate refresh history</div>
            <table><thead><tr><th>When</th><th>Provider</th><th>Result</th></tr></thead><tbody>
              {log.map(l=>(<tr key={l.id}><td style={{fontSize:11}}>{new Date(l.created_at).toLocaleString()}</td><td>{l.provider}</td><td>{l.ok?<Pill color="#0A6B3E">{l.currencies_updated} updated{l.currencies_rejected?`, ${l.currencies_rejected} rejected`:""}</Pill>:<Pill color="#C0392B">{l.error||"failed"}</Pill>}</td></tr>))}</tbody></table></div>
          <div className="panel"><div style={{fontWeight:800,padding:"12px 14px 0"}}>Admin changes</div>
            <table><thead><tr><th>When</th><th>Change</th><th>Detail</th></tr></thead><tbody>
              {audit.map(a=>(<tr key={a.id}><td style={{fontSize:11}}>{new Date(a.created_at).toLocaleString()}</td><td style={{fontWeight:700}}>{a.action}</td><td style={{fontSize:11}}>{JSON.stringify(a.detail)}</td></tr>))}</tbody></table></div>
        </div>)}
      </>}
    </div>
  );
}

function DeletionRequests(){
  const[rows,setRows]=useState([]);
  const[loading,setLoading]=useState(true);
  const[err,setErr]=useState("");
  const load=()=>{
    setLoading(true);
    supabase.from("account_deletion_requests").select("*").order("requested_at",{ascending:false}).limit(200)
      .then(({data,error})=>{if(error)setErr(error.message);else setRows(data||[]);setLoading(false);});
  };
  useEffect(load,[]);
  const markDone=async(id)=>{
    if(!window.confirm("Mark as processed? Do this only AFTER you have deleted the user in Supabase Auth and removed their data."))return;
    const{error}=await supabase.from("account_deletion_requests").update({processed:true,processed_at:new Date().toISOString()}).eq("id",id);
    if(error){alert("Update failed: "+error.message);return;}
    load();
  };
  const pending=rows.filter(r=>!r.processed);
  const overdue=pending.filter(r=>(Date.now()-new Date(r.requested_at).getTime())>25*86400000);
  return(
    <div>
      <div className="section-title">Account Deletion Requests</div>
      <div className="kpi-grid">
        {[["Pending",pending.length,"gold"],["Due within 5 days",overdue.length,"red"],["Processed",rows.length-pending.length,"green"]].map(([l,v,col])=>(
          <div key={l} className={`kpi-card ${col}`}><div className="kpi-label">{l}</div><div className="kpi-value">{v}</div></div>
        ))}
      </div>
      <div className="panel">
        <div className="panel-header"><div className="panel-title">Requests (30-day deadline)</div></div>
        {err&&<div style={{padding:14,color:"#C0392B",fontSize:12}}>Could not load: {err}. Run the admin policy SQL for account_deletion_requests.</div>}
        {loading?<div style={{padding:20,color:"#888"}}>Loading…</div>:rows.length===0?(
          <div className="empty-state"><div className="empty-text">No deletion requests</div></div>
        ):(
          <table>
            <thead><tr><th>Email</th><th>Requested</th><th>Days left</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {rows.map(r=>{
                const left=Math.max(0,30-Math.floor((Date.now()-new Date(r.requested_at).getTime())/86400000));
                return(
                  <tr key={r.id}>
                    <td style={{fontWeight:700}}>{r.email}</td>
                    <td style={{fontSize:11,color:"#888"}}>{new Date(r.requested_at).toLocaleDateString()}</td>
                    <td>{r.processed?"—":<Badge type={left<=5?"danger":"gold"}>{left}d</Badge>}</td>
                    <td><Badge type={r.processed?"success":"gold"}>{r.processed?"Processed":"Pending"}</Badge></td>
                    <td>{!r.processed&&<button className="btn btn-sm btn-outline" onClick={()=>markDone(r.id)}>Mark processed</button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      <div style={{fontSize:11,color:"#888",marginTop:10,lineHeight:1.6}}>
        To honour a request: Supabase → Authentication → Users → delete the user (this cascades to their profile), then click “Mark processed”.
      </div>
    </div>
  );
}

// ── DISCOVERY ANALYTICS (last 7 days, from user_events) ─────────────────────
function DiscoveryAnalytics(){
  const[ev,setEv]=useState([]);
  const[names,setNames]=useState({});
  const[loading,setLoading]=useState(true);
  const[err,setErr]=useState("");
  useEffect(()=>{
    const since=new Date(Date.now()-7*86400000).toISOString();
    supabase.from("user_events").select("event,listing_id,user_id,session_id,metadata,created_at")
      .gte("created_at",since).order("created_at",{ascending:false}).limit(5000)
      .then(async({data,error})=>{
        if(error){setErr(error.message);setLoading(false);return;}
        setEv(data||[]);
        const ids=[...new Set((data||[]).map(e=>e.listing_id).filter(Boolean))].slice(0,200);
        if(ids.length){
          const{data:ls}=await supabase.from("listings").select("id,name").in("id",ids);
          setNames(Object.fromEntries((ls||[]).map(l=>[l.id,l.name])));
        }
        setLoading(false);
      });
  },[]);
  const count=(n)=>ev.filter(e=>e.event===n).length;
  const sessions=new Set(ev.map(e=>e.session_id).filter(Boolean)).size;
  const imps=count("recommendation_impression"), opens=count("business_opened");
  const ctr=imps?Math.round(opens/imps*100):0;
  const tally=(name)=>{const m={};ev.filter(e=>e.event===name&&e.listing_id).forEach(e=>{m[e.listing_id]=(m[e.listing_id]||0)+1;});
    return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,8);};
  const bySection={};ev.filter(e=>e.event==="recommendation_impression").forEach(e=>{const s=e.metadata?.section||"other";bySection[s]=(bySection[s]||0)+1;});
  const capped=ev.length>=5000;
  return(
    <div>
      <div className="section-title">Discovery Analytics · last 7 days</div>
      {err&&<div style={{color:"#C0392B",fontSize:12,marginBottom:12}}>Could not load: {err}. Run the admin policy SQL for user_events.</div>}
      {loading?<div style={{padding:20,color:"#888"}}>Loading…</div>:(<>
        <div className="kpi-grid">
          {[["Sessions",sessions,"blue"],["Feed views",count("feed_viewed"),"green"],["Impressions",imps,"gold"],["Opens",opens,"green"],["Saves",count("business_saved"),"blue"],["Open rate",ctr+"%","gold"]].map(([l,v,col])=>(
            <div key={l} className={`kpi-card ${col}`}><div className="kpi-label">{l}</div><div className="kpi-value">{v}</div></div>
          ))}
        </div>
        {capped&&<div style={{fontSize:11,color:"#C8861A",marginBottom:10}}>Showing the latest 5,000 events only — totals may be higher.</div>}
        <div className="panel" style={{marginBottom:16}}>
          <div className="panel-header"><div className="panel-title">Most opened listings</div></div>
          {tally("business_opened").length===0?<div className="empty-state"><div className="empty-text">No opens recorded yet</div></div>:(
            <table><thead><tr><th>Listing</th><th>Opens</th><th>Saves</th></tr></thead><tbody>
              {tally("business_opened").map(([id,n])=>(
                <tr key={id}><td style={{fontWeight:700}}>{names[id]||id.slice(0,8)}</td><td>{n}</td>
                  <td>{ev.filter(e=>e.event==="business_saved"&&e.listing_id===id).length}</td></tr>
              ))}
            </tbody></table>
          )}
        </div>
        <div className="panel">
          <div className="panel-header"><div className="panel-title">Impressions by feed section</div></div>
          {Object.keys(bySection).length===0?<div className="empty-state"><div className="empty-text">No impressions recorded yet</div></div>:(
            <table><thead><tr><th>Section</th><th>Impressions</th></tr></thead><tbody>
              {Object.entries(bySection).sort((a,b)=>b[1]-a[1]).map(([s,n])=><tr key={s}><td>{s}</td><td>{n}</td></tr>)}
            </tbody></table>
          )}
        </div>
      </>)}
    </div>
  );
}

function MessagesMonitor(){
  const[rooms,setRooms]=useState([]);
  const[loading,setLoading]=useState(true);
  const[activeRoom,setActiveRoom]=useState(null);
  const[messages,setMessages]=useState([]);

  useEffect(()=>{
    supabase.from("chat_rooms").select("*").order("created_at",{ascending:false})
      .then(({data})=>{if(data)setRooms(data);setLoading(false);});
  },[]);

  const openRoom=async(room)=>{
    setActiveRoom(room);
    const{data}=await supabase.from("direct_messages").select("*").eq("room_id",room.id).order("created_at",{ascending:true});
    setMessages(data||[]);
  };

  const flagMsg=async(id)=>{
    await supabase.from("direct_messages").update({flagged:true,flag_reason:"Flagged by admin"}).eq("id",id);
    setMessages(p=>p.map(m=>m.id===id?{...m,flagged:true}:m));
  };

  if(activeRoom) return(
    <div>
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
        <button onClick={()=>{setActiveRoom(null);setMessages([]);}} className="btn btn-outline" style={{padding:"6px 14px"}}>← All Rooms</button>
        <div style={{flex:1}}>
          <div style={{fontFamily:"Fraunces,serif",fontSize:16,fontWeight:800}}>{activeRoom.listing_name||"Chat Room"}</div>
          <div style={{fontSize:11,color:"#888"}}>Room: {activeRoom.id?.slice(0,12)} · Status: {activeRoom.status}</div>
        </div>
      </div>
      <div className="panel" style={{padding:0,overflow:"hidden"}}>
        <div style={{padding:"10px 16px",background:"#F7F0E3",borderBottom:"1px solid #EDE4CC",fontSize:11,color:"#888"}}>Admin view — all messages visible. Flag any message to hide it from both parties.</div>
        <div style={{maxHeight:"60vh",overflowY:"auto",padding:"14px 16px"}}>
          {messages.map((msg,i)=>(
            <div key={msg.id||i} style={{marginBottom:12,padding:"10px 12px",borderRadius:10,background:msg.flagged?"rgba(192,57,43,0.05)":msg.sender_role==="business"?"rgba(10,107,62,0.03)":"white",border:"1px solid",borderColor:msg.flagged?"rgba(192,57,43,0.2)":"#EDE4CC"}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                <div style={{display:"flex",gap:6}}>
                  <Badge type={msg.sender_role==="business"?"success":msg.sender_role==="platform"?"gray":"blue"}>{msg.sender_role}</Badge>
                  <Badge type={msg.type==="text"?"gray":"gold"}>{msg.type}</Badge>
                  {msg.flagged&&<Badge type="danger">⚠️ Flagged</Badge>}
                </div>
                <span style={{fontSize:10,color:"#aaa"}}>{new Date(msg.created_at).toLocaleString()}</span>
              </div>
              <div style={{fontSize:12,color:"#333",lineHeight:1.6,marginBottom:8}}>
                {(msg.type==="image"||msg.type==="file")&&msg.metadata?.url?(
                  msg.metadata.isImage?(
                    <div><img src={safeHref(msg.metadata.url)} alt={msg.metadata.name||"image"} onClick={()=>window.open(safeHref(msg.metadata.url),"_blank","noopener")} style={{maxWidth:"100%",maxHeight:220,borderRadius:8,cursor:"pointer",display:"block"}}/>
                      <div style={{fontSize:10,color:"#999",marginTop:3}}>{msg.metadata.name} {fmtBytes(msg.metadata.size)}</div></div>
                  ):(
                    <a href={safeHref(msg.metadata.url)} target="_blank" rel="noopener noreferrer" style={{display:"inline-flex",gap:8,alignItems:"center",padding:"6px 10px",background:"#F3F6F4",borderRadius:8,textDecoration:"none",color:"#0A6B3E",fontWeight:700}}>
                      📄 {msg.metadata.name||"Document"} <span style={{color:"#999",fontWeight:400}}>{fmtBytes(msg.metadata.size)}</span>
                    </a>
                  )
                ):msg.content}
              </div>
              {!msg.flagged&&<button onClick={()=>flagMsg(msg.id)} style={{fontSize:10,padding:"3px 10px",borderRadius:5,border:"1px solid rgba(192,57,43,0.3)",background:"transparent",color:"#C0392B",cursor:"pointer",fontFamily:"Outfit,sans-serif",fontWeight:700}}>🚩 Flag</button>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return(
    <div>
      <div style={{fontSize:11,color:"#888",marginBottom:16}}>{rooms.length} total chat rooms on the platform</div>
      {loading?<div style={{padding:40,textAlign:"center",color:"#888"}}>Loading…</div>:
      rooms.length===0?<div style={{padding:40,textAlign:"center",color:"#888"}}>No chat rooms yet</div>:
      <div className="panel" style={{overflow:"hidden"}}>
        <table>
          <thead><tr><th>Listing / Request</th><th>Status</th><th>Created</th><th>Action</th></tr></thead>
          <tbody>
            {rooms.map(r=>(
              <tr key={r.id}>
                <td style={{fontWeight:600}}>{r.listing_name||"Chat"}<div style={{fontSize:10,color:"#aaa"}}>{r.id?.slice(0,10)}…</div></td>
                <td><Badge type={r.status==="active"?"success":"gray"}>{r.status}</Badge></td>
                <td style={{fontSize:11,color:"#888"}}>{new Date(r.created_at).toLocaleDateString()}</td>
                <td><button onClick={()=>openRoom(r)} className="btn btn-sm btn-outline">View Chat</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>}
    </div>
  );
}

export default function AdminPanel() {
  const [page, setPage] = useState("dashboard");
  const [adminUser, setAdminUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPwd, setLoginPwd] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [pendingCount, setPendingCount] = useState(0);
  const [flaggedCount, setFlaggedCount] = useState(0);
  const [pendingKYC, setPendingKYC] = useState(0);
  const [pendingCases, setPendingCases] = useState(0);

  // Check Supabase session on load — only allow is_admin=true users
  useEffect(()=>{
    supabase.auth.getSession().then(async({data:{session}})=>{
      if(session?.user){
        const{data:isAdmin}=await supabase.rpc("check_is_admin",{user_uuid:session.user.id});
        if(isAdmin){
          setAdminUser({id:session.user.id,email:session.user.email});
          supabase.from("business_accounts").select("id",{count:"exact"}).eq("kyc_status","submitted").then(({count})=>setPendingKYC(count||0));
          supabase.from("listings").select("id",{count:"exact"}).eq("status","pending").then(({count})=>setPendingCount(count||0));
          supabase.from("community_questions").select("id",{count:"exact"}).eq("flagged",true).then(({count})=>setFlaggedCount(count||0));
          supabase.from("leads").select("id",{count:"exact"}).eq("listing_category","health").eq("status","new").then(({count})=>setPendingCases(count||0));
        }
      }
      setAuthLoading(false);
    });
  },[]);

  const adminLogin=async()=>{
    setLoginErr("");
    if(!loginEmail.includes("@")){setLoginErr("Enter a valid email.");return;}
    const{data,error}=await supabase.auth.signInWithPassword({
      email:loginEmail.trim().toLowerCase(),password:loginPwd
    });
    if(error||!data?.user){setLoginErr("Incorrect email or password.");return;}
    // Use security definer function — bypasses RLS completely
    const{data:isAdmin,error:fnErr}=await supabase.rpc("check_is_admin",{user_uuid:data.user.id});
    if(fnErr||!isAdmin){
      // Fallback: direct query
      const{data:profile}=await supabase.from("profiles").select("is_admin").eq("id",data.user.id).single();
      if(!profile?.is_admin){
        await supabase.auth.signOut();
        setLoginErr("No admin access. Set is_admin=true in Supabase → profiles table.");
        return;
      }
    }
    setAdminUser({id:data.user.id,email:data.user.email});
  };

  const adminLogout=async()=>{
    await supabase.auth.signOut();
    setAdminUser(null);
  };

  // Loading state
  if(authLoading){
    return(
      <>
        <style>{css}</style>
        <div style={{height:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#F3E9D2"}}>
          <div style={{fontFamily:"'Fraunces',serif",fontSize:28,fontWeight:900,color:"#0A6B3E"}}>Loading…</div>
        </div>
      </>
    );
  }

  // Login gate — blocks anyone without is_admin=true
  if(!adminUser){
    return(
      <>
        <style>{css}</style>
        <div style={{height:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#03311A"}}>
          <div style={{background:"white",borderRadius:18,padding:40,width:360,boxShadow:"0 20px 60px rgba(0,0,0,0.3)"}}>
            <div style={{fontFamily:"'Fraunces',serif",fontSize:28,fontWeight:900,marginBottom:4}}>
              <span style={{color:"#0A6B3E"}}>X</span>airod<span style={{color:"#C8861A"}}>.</span>
            </div>
            <div style={{fontSize:13,color:"#888",marginBottom:24}}>Admin Panel — Authorised Access Only</div>
            {loginErr&&<div style={{background:"#FDECEA",color:"#C0392B",borderRadius:8,padding:"10px 14px",fontSize:12,marginBottom:16}}>⚠️ {loginErr}</div>}
            <div style={{marginBottom:14}}>
              <label style={{fontSize:12,fontWeight:600,display:"block",marginBottom:4}}>Email</label>
              <input value={loginEmail} onChange={e=>setLoginEmail(e.target.value)} type="email" placeholder="admin@xairod.com"
                style={{width:"100%",padding:"10px 12px",borderRadius:8,border:"1.5px solid #EDE4CC",fontFamily:"'Outfit',sans-serif",fontSize:13}}/>
            </div>
            <div style={{marginBottom:20}}>
              <label style={{fontSize:12,fontWeight:600,display:"block",marginBottom:4}}>Password</label>
              <input value={loginPwd} onChange={e=>setLoginPwd(e.target.value)} type="password" placeholder="Your password"
                onKeyDown={e=>e.key==="Enter"&&adminLogin()}
                style={{width:"100%",padding:"10px 12px",borderRadius:8,border:"1.5px solid #EDE4CC",fontFamily:"'Outfit',sans-serif",fontSize:13}}/>
            </div>
            <button onClick={adminLogin}
              style={{width:"100%",padding:"12px",borderRadius:10,border:"none",background:"#0A6B3E",color:"white",fontFamily:"'Outfit',sans-serif",fontSize:14,fontWeight:700,cursor:"pointer"}}>
              Sign In to Admin →
            </button>
          </div>
        </div>
      </>
    );
  }

  const navItems = [
    { id:"dashboard",  icon:"📊", label:"Dashboard" },
    { id:"listings",   icon:"🗂️", label:"Listings",      badge:pendingCount },
    { id:"kyc",        icon:"🔍", label:"KYC Review",    badge:pendingKYC },
    { id:"businesses", icon:"🏢", label:"Businesses" },
    { id:"cases",      icon:"🏥", label:"Medical Cases",  badge:pendingCases },
    { id:"messages",   icon:"💬", label:"Messages" },
    { id:"leads",      icon:"📥", label:"Leads" },
    { id:"payouts",    icon:"💸", label:"Payouts" },
    { id:"currencies", icon:"🌍", label:"Currencies" },
    { id:"deletions",  icon:"🗑️", label:"Deletion Requests" },
    { id:"analytics",  icon:"📈", label:"Discovery Analytics" },
    { id:"users",      icon:"👥", label:"Users" },
    { id:"qa",         icon:"🤝", label:"Q&A Moderation", badge:flaggedCount },
    { id:"revenue",    icon:"💳", label:"Revenue" },
    { id:"waitlist",   icon:"📋", label:"Waitlist" },
    { id:"universities",icon:"🎓",label:"Universities" },
    { id:"settings",   icon:"⚙️", label:"Settings" },
  ];

  const pageTitles = {payouts:"Payouts",currencies:"Currencies",deletions:"Deletion Requests",analytics:"Discovery Analytics",dashboard:"Dashboard",listings:"Listings",kyc:"KYC Review",businesses:"Businesses",cases:"Medical Cases",messages:"Messages",leads:"Leads",users:"Users",qa:"Q&A",revenue:"Revenue",waitlist:"Waitlist",universities:"Universities",settings:"Settings"};

  return (
    <>
      <style>{css}</style>
      <div className="admin-layout">
        {/* SIDEBAR */}
        <aside className="sidebar">
          <div className="sidebar-logo">
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div className="sidebar-logo-text">
                <span className="x">X</span><span className="r">airod</span><span className="d">.</span>
              </div>
              <span className="sidebar-badge">ADMIN</span>
            </div>
          </div>

          <nav className="sidebar-nav">
            <div className="nav-section">Main</div>
            {navItems.slice(0,3).map(item=>(
              <button key={item.id} className={`nav-item${page===item.id?" active":""}`} onClick={()=>setPage(item.id)}>
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
                {item.badge>0&&<span className="nav-badge">{item.badge}</span>}
              </button>
            ))}
            <div className="nav-section">Operations</div>
            {navItems.slice(3,6).map(item=>(
              <button key={item.id} className={`nav-item${page===item.id?" active":""}`} onClick={()=>setPage(item.id)}>
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
                {item.badge>0&&<span className="nav-badge">{item.badge}</span>}
              </button>
            ))}
            <div className="nav-section">Growth</div>
            {navItems.slice(6).map(item=>(
              <button key={item.id} className={`nav-item${page===item.id?" active":""}`} onClick={()=>setPage(item.id)}>
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
                {item.badge>0&&<span className="nav-badge">{item.badge}</span>}
              </button>
            ))}
          </nav>

          <div className="sidebar-footer">
            <div className="sidebar-user">
              <div className="sidebar-avatar">👤</div>
              <div className="sidebar-user-info">
                <div className="sidebar-user-name">Usman Alnijiry</div>
                <div className="sidebar-user-role">Founder & CEO</div>
              </div>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="main">
          <div className="topbar">
            <div className="topbar-title">{pageTitles[page]||page}</div>
            <div className="topbar-right">
              <div className="topbar-search">
                <span>🔍</span>
                <input placeholder="Search..."/>
              </div>
              <div className="topbar-date">🌍 Cairo, Egypt · {adminUser?.email}</div>
              <button onClick={adminLogout}
                style={{padding:"6px 14px",borderRadius:8,border:"1.5px solid #EDE4CC",background:"white",fontFamily:"'Outfit',sans-serif",fontSize:12,fontWeight:600,cursor:"pointer",color:"#C0392B"}}>
                Sign Out
              </button>
            </div>
          </div>
          <div className="content">
            {page==="dashboard"    && <Dashboard/>}
            {page==="listings"     && <ListingsManager/>}
            {page==="kyc"          && <KYCManager/>}
            {page==="businesses"   && <BusinessManager/>}
            {page==="cases"        && <CasesManager/>}
            {page==="messages"     && <MessagesMonitor/>}
            {page==="leads"        && <LeadsManager/>}
            {page==="users"        && <UsersManager/>}
            {page==="qa"           && <QAModeration/>}
            {page==="revenue"      && <Revenue/>}
            {page==="waitlist"     && <WaitlistView/>}
            {page==="payouts"      && <PayoutsManager/>}
            {page==="currencies"   && <CurrencyManager/>}
            {page==="deletions"    && <DeletionRequests/>}
            {page==="analytics"    && <DiscoveryAnalytics/>}
            {page==="universities" && <UniversitiesManager/>}
            {page==="settings"     && <Settings/>}
          </div>
        </main>
      </div>
    </>
  );
}
