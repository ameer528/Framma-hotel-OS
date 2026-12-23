import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard, CalendarDays, BedDouble, Users, ConciergeBell, Utensils,
  ClipboardList, Wallet, BarChart3, UserCog, Settings, Search, Bell, Plus,
  ChevronDown, ArrowUpRight, ArrowDownRight, MoreHorizontal, Menu, X,
  CheckCircle2, Clock3, AlertCircle, LogOut, Building2, Sparkles, Filter,
  Download, Phone, Mail, MapPin, CreditCard, Wrench, Package, Ticket,
  ShieldCheck, CircleDollarSign, CalendarCheck, DoorOpen, Eye, Pencil,
  Trash2, Check, XCircle
} from 'lucide-react';

const initial = {
  reservations: [
    {id:'FR-2048',guest:'Amara Okafor',room:'Deluxe King · 204',checkin:'2026-12-23',checkout:'2026-12-26',guests:2,status:'Checked in',amount:285000},
    {id:'FR-2049',guest:'Daniel Williams',room:'Executive Suite · 301',checkin:'2026-12-23',checkout:'2026-12-25',guests:2,status:'Confirmed',amount:340000},
    {id:'FR-2050',guest:'Zainab Bello',room:'Standard Queen · 108',checkin:'2026-12-24',checkout:'2026-12-27',guests:1,status:'Pending',amount:165000},
    {id:'FR-2051',guest:'Tunde Adebayo',room:'Deluxe King · 206',checkin:'2026-12-24',checkout:'2026-12-28',guests:2,status:'Confirmed',amount:380000},
    {id:'FR-2052',guest:'Grace Mensah',room:'Presidential Suite · 401',checkin:'2026-12-25',checkout:'2026-12-27',guests:3,status:'Pending',amount:520000},
  ],
  rooms: [
    {number:'101',type:'Standard Queen',floor:'1st Floor',rate:55000,status:'Available'},
    {number:'102',type:'Standard Queen',floor:'1st Floor',rate:55000,status:'Occupied'},
    {number:'108',type:'Standard Queen',floor:'1st Floor',rate:55000,status:'Reserved'},
    {number:'204',type:'Deluxe King',floor:'2nd Floor',rate:95000,status:'Occupied'},
    {number:'206',type:'Deluxe King',floor:'2nd Floor',rate:95000,status:'Reserved'},
    {number:'301',type:'Executive Suite',floor:'3rd Floor',rate:170000,status:'Occupied'},
    {number:'302',type:'Executive Suite',floor:'3rd Floor',rate:170000,status:'Cleaning'},
    {number:'401',type:'Presidential Suite',floor:'4th Floor',rate:260000,status:'Available'},
  ],
  guests: [
    {name:'Amara Okafor',email:'amara@example.com',phone:'+234 803 555 0142',visits:4,spent:680000},
    {name:'Daniel Williams',email:'daniel@example.com',phone:'+234 809 555 0188',visits:2,spent:410000},
    {name:'Zainab Bello',email:'zainab@example.com',phone:'+234 706 555 0119',visits:1,spent:165000},
    {name:'Tunde Adebayo',email:'tunde@example.com',phone:'+234 812 555 0120',visits:3,spent:725000},
  ],
  orders: [
    {id:'ORD-081',table:'Room 204',items:'Grilled chicken, Fresh juice',total:28500,status:'Preparing'},
    {id:'ORD-082',table:'Table 06',items:'Jollof rice, 2 Chapman',total:18500,status:'Ready'},
    {id:'ORD-083',table:'Room 301',items:'Club sandwich, Coffee',total:14500,status:'New'},
  ],
  staff: [
    {name:'Olivia James',role:'Front Desk Manager',department:'Front Office',shift:'Morning',status:'On duty'},
    {name:'Samuel Ade',role:'Head Chef',department:'Kitchen',shift:'Morning',status:'On duty'},
    {name:'Fatima Yusuf',role:'Housekeeping',department:'Housekeeping',shift:'Morning',status:'On duty'},
    {name:'David Okoro',role:'Accountant',department:'Finance',shift:'Day',status:'Off duty'},
  ],
  tasks: [
    {room:'302',task:'Checkout cleaning',assignee:'Fatima Yusuf',priority:'High',status:'In progress'},
    {room:'108',task:'Prepare arrival room',assignee:'John Peter',priority:'Normal',status:'Pending'},
    {room:'205',task:'Replace bedside lamp',assignee:'Maintenance',priority:'Normal',status:'Pending'},
  ]
};

const nav = [
  {section:'OVERVIEW',items:[['Dashboard',LayoutDashboard],['Reservations',CalendarDays],['Rooms',BedDouble],['Guests',Users]]},
  {section:'OPERATIONS',items:[['Front Desk',ConciergeBell],['Restaurant & Orders',Utensils],['Housekeeping',ClipboardList],['Staff',UserCog]]},
  {section:'BUSINESS',items:[['Finance',Wallet],['Reports & Analytics',BarChart3],['Settings',Settings]]}
];
const money = n => '₦' + Number(n).toLocaleString('en-NG');
const today = '23 Dec 2026';

const responsiveStyles = `
  * { box-sizing: border-box; }
  html, body, #root { width: 100%; min-height: 100%; margin: 0; }
  body { overflow-x: hidden; }
  .app { width: 100%; min-width: 0; min-height: 100vh; overflow-x: clip; }
  .main { min-width: 0; width: calc(100% - 260px); max-width: calc(100% - 260px); }
  .content { min-width: 0; width: 100%; }
  .topbar, .top-left, .top-actions { min-width: 0; }
  .page-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; flex-wrap: wrap; }
  .page-head > div:first-child { min-width: 0; }
  .stat-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
  .dashboard-grid { display: grid; grid-template-columns: minmax(0, 1.65fr) minmax(260px, 1fr); gap: 16px; }
  .lower-grid { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(280px, 1fr); gap: 16px; }
  .quick-grid, .settings-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
  .room-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
  .order-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
  .stat-card, .panel, .room-card, .order-card, .quick-card, .setting-card { min-width: 0; }
  .table-wrap { width: 100%; max-width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }
  .table-wrap table { min-width: 680px; width: 100%; }
  img, svg { max-width: 100%; }
  input, select, textarea { max-width: 100%; }
  @media (max-width: 1180px) {
    .stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .room-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .quick-grid, .settings-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .order-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 900px) {
    .sidebar { position: fixed !important; z-index: 1001; inset: 0 auto 0 0; height: 100dvh; width: min(290px, 86vw); max-width: 86vw; overflow-y: auto; transform: translateX(-105%); transition: transform .25s ease; }
    .sidebar.open { transform: translateX(0); }
    .mobile-close, .hamb { display: inline-flex !important; }
    .scrim { position: fixed; inset: 0; z-index: 1000; background: rgba(12, 18, 30, .48); }
    .main { margin-left: 0 !important; width: 100% !important; max-width: 100% !important; }
    .topbar { padding-left: 18px; padding-right: 18px; }
    .content { padding-left: 18px; padding-right: 18px; }
    .dashboard-grid, .lower-grid { grid-template-columns: minmax(0, 1fr); }
    .room-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .footer { padding-left: 18px; padding-right: 18px; gap: 8px; flex-wrap: wrap; }
  }
  @media (max-width: 640px) {
    .topbar { min-height: 64px; height: auto; padding: 12px 14px; gap: 10px; }
    .top-left { flex: 1 1 auto; gap: 8px; }
    .crumb { font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .top-actions { gap: 8px; }
    .searchbox { width: min(42vw, 190px); min-width: 0; }
    .searchbox input { width: 100%; min-width: 0; }
    .searchbox kbd, .top-user > div:not(.avatar), .top-user > svg, .notification { display: none !important; }
    .top-user { padding: 0; }
    .content { padding: 18px 14px 24px; }
    .page-head { gap: 14px; margin-bottom: 18px; }
    .page-head h1 { font-size: clamp(23px, 7vw, 30px); line-height: 1.15; }
    .page-head p { font-size: 13px; line-height: 1.5; }
    .page-head > :last-child { width: 100%; display: flex; flex-wrap: wrap; gap: 8px; }
    .page-head > :last-child button { flex: 1 1 auto; justify-content: center; }
    .stat-grid, .stat-grid.compact { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .stat-card { padding: 13px !important; }
    .stat-value { font-size: clamp(19px, 5vw, 25px) !important; overflow-wrap: anywhere; }
    .stat-top { gap: 8px; }
    .stat-top > span { font-size: 11px; }
    .stat-foot small { font-size: 10px; }
    .dashboard-grid, .lower-grid { gap: 12px; }
    .panel { padding: 14px !important; border-radius: 14px; }
    .panel-head { align-items: flex-start; gap: 10px; flex-wrap: wrap; }
    .panel-head h3 { font-size: 15px; }
    .panel-head p { font-size: 12px; }
    .revenue-total strong { font-size: 25px; }
    .room-grid, .order-grid, .quick-grid, .settings-grid { grid-template-columns: minmax(0, 1fr); gap: 12px; }
    .room-summary { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .room-card { padding: 14px; }
    .filter-row { align-items: stretch; flex-wrap: wrap; gap: 10px; }
    .tabs { max-width: 100%; overflow-x: auto; }
    .tabs button { white-space: nowrap; }
    .modal-backdrop { padding: 12px !important; align-items: flex-end !important; }
    .modal { width: 100% !important; max-width: 100% !important; max-height: 92dvh; overflow-y: auto; padding: 18px !important; }
    .form-row { grid-template-columns: minmax(0, 1fr) !important; }
    .footer { font-size: 10px; padding: 14px; }
    .chart { min-width: 0; }
    .chart-y { font-size: 9px; }
    .bars { gap: 5px; }
    .bar-wrap small { font-size: 9px; }
  }
  @media (max-width: 380px) {
    .searchbox { width: 36vw; }
    .crumb { max-width: 150px; }
    .stat-grid, .stat-grid.compact { grid-template-columns: minmax(0, 1fr); }
    .room-summary { grid-template-columns: minmax(0, 1fr); }
  }
`;
function Badge({children}) { const c=String(children).toLowerCase(); let cls='neutral'; if(['available','checked in','ready','on duty','completed'].includes(c))cls='green'; if(['pending','cleaning','preparing','in progress'].includes(c))cls='amber'; if(['occupied','new','high'].includes(c))cls='blue'; if(['cancelled','maintenance','off duty'].includes(c))cls='red'; if(['confirmed','reserved'].includes(c))cls='violet'; return <span className={'badge '+cls}>{children}</span>; }
function App(){
  const [page,setPage]=useState('Dashboard'),[data,setData]=useState(()=>{try{return {...initial,...JSON.parse(localStorage.getItem('framma-demo')||'{}')}}catch{return initial}});
  const [sidebar,setSidebar]=useState(false),[query,setQuery]=useState(''),[modal,setModal]=useState(''),[notice,setNotice]=useState('');
  useEffect(()=>localStorage.setItem('framma-demo',JSON.stringify(data)),[data]);
  useEffect(()=>{if(notice){const t=setTimeout(()=>setNotice(''),2600);return()=>clearTimeout(t)}},[notice]);
  const set=(key,val)=>setData(d=>({...d,[key]:val}));
  const filtered=(arr,keys)=>arr.filter(x=>keys.some(k=>String(x[k]??'').toLowerCase().includes(query.toLowerCase())));
  const addReservation=(e)=>{e.preventDefault();const f=new FormData(e.currentTarget);const r={id:'FR-'+Math.floor(2053+Math.random()*900),guest:f.get('guest'),room:f.get('room'),checkin:f.get('checkin'),checkout:f.get('checkout'),guests:Number(f.get('guests')),status:'Pending',amount:Number(f.get('amount'))};set('reservations',[r,...data.reservations]);setModal('');setNotice('Reservation created successfully');};
  const updateStatus=(key,id,status)=>{set(key,data[key].map(x=>(x.id===id||x.number===id)?{...x,status}:x));setNotice('Status updated');};
  const title=page==='Restaurant & Orders'?'Restaurant & Orders':page;
  return <div className="app"><style>{responsiveStyles}</style>
    <aside className={'sidebar '+(sidebar?'open':'')}>
      <div className="brand"><div className="brand-mark">F</div><div><b>FRAMMA</b><small>HOTEL MANAGEMENT</small></div><button className="mobile-close" onClick={()=>setSidebar(false)}><X size={18}/></button></div>
      <div className="property"><div className="property-icon"><Building2 size={18}/></div><div><b>Grand Framma Hotel</b><small>Demo property · Ibadan</small></div><ChevronDown size={15}/></div>
      {nav.map(group=><div className="nav-group" key={group.section}><div className="nav-label">{group.section}</div>{group.items.map(([name,Icon])=><button key={name} className={'nav-item '+(page===name?'active':'')} onClick={()=>{setPage(name);setSidebar(false)}}><Icon size={18}/><span>{name}</span>{name==='Reservations'&&<i>5</i>}</button>)}</div>)}
      <div className="sidebar-bottom"><div className="help-card"><Sparkles size={17}/><b>Need a hand?</b><p>Visit the Framma support centre for help and guidance.</p><button onClick={()=>setNotice('Support centre coming soon')}>Get support <ArrowUpRight size={14}/></button></div><div className="profile-mini"><div className="avatar">AO</div><div><b>Admin Operator</b><small>Super administrator</small></div><MoreHorizontal size={19}/></div></div>
    </aside>
    {sidebar&&<div className="scrim" onClick={()=>setSidebar(false)}></div>}
    <main className="main">
      <header className="topbar"><div className="top-left"><button className="hamb" onClick={()=>setSidebar(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>{title}</b></div></div><div className="top-actions"><div className="searchbox"><Search size={16}/><input placeholder="Search anything..." value={query} onChange={e=>setQuery(e.target.value)}/><kbd>⌘ K</kbd></div><button className="icon-btn notification" onClick={()=>setNotice('You are all caught up')}><Bell size={18}/><i></i></button><div className="top-user"><div className="avatar">AO</div><div><b>Admin Operator</b><small>Super Admin</small></div><ChevronDown size={15}/></div></div></header>
      <div className="content">
        {page==='Dashboard'&&<Dashboard data={data} setPage={setPage} setModal={setModal}/>}
        {page==='Reservations'&&<Reservations rows={filtered(data.reservations,['id','guest','room','status'])} setModal={setModal} updateStatus={updateStatus}/>}
        {page==='Rooms'&&<Rooms rows={filtered(data.rooms,['number','type','status'])} updateStatus={updateStatus}/>}
        {page==='Guests'&&<Guests rows={filtered(data.guests,['name','email','phone'])}/>}
        {page==='Front Desk'&&<FrontDesk data={data} setPage={setPage} updateStatus={updateStatus}/>}
        {page==='Restaurant & Orders'&&<Orders rows={filtered(data.orders,['id','table','items','status'])} updateStatus={updateStatus}/>}
        {page==='Housekeeping'&&<Housekeeping rows={data.tasks} updateStatus={updateStatus}/>}
        {page==='Staff'&&<Staff rows={data.staff}/>}
        {page==='Finance'&&<Finance/>}
        {page==='Reports & Analytics'&&<Reports data={data}/>}
        {page==='Settings'&&<SettingsPage/>}
      </div>
      <footer className="footer"><span>© 2026 FRAMMA Technologies. All rights reserved.</span><span>Hospitality, connected. <b>v1.0.0 demo</b></span></footer>
    </main>
    {modal==='reservation'&&<div className="modal-backdrop" onClick={()=>setModal('')}><form className="modal" onClick={e=>e.stopPropagation()} onSubmit={addReservation}><div className="modal-head"><div><h2>New reservation</h2><p>Create a guest room reservation.</p></div><button type="button" className="icon-btn" onClick={()=>setModal('')}><X/></button></div><label>Guest full name<input name="guest" required placeholder="e.g. Adaeze Okoro"/></label><label>Room<select name="room"><option>Deluxe King · 204</option><option>Executive Suite · 301</option><option>Standard Queen · 108</option><option>Presidential Suite · 401</option></select></label><div className="form-row"><label>Check-in<input type="date" name="checkin" required defaultValue="2026-12-24"/></label><label>Check-out<input type="date" name="checkout" required defaultValue="2026-12-26"/></label></div><div className="form-row"><label>Guests<input type="number" name="guests" min="1" defaultValue="2"/></label><label>Total amount (₦)<input type="number" name="amount" min="0" required placeholder="150000"/></label></div><div className="modal-actions"><button type="button" className="btn secondary" onClick={()=>setModal('')}>Cancel</button><button className="btn primary"><Plus size={16}/> Create reservation</button></div></form></div>}
    {notice&&<div className="toast"><CheckCircle2 size={18}/>{notice}</div>}
  </div>;
}
function PageHead({eyebrow,title,desc,action}){return <div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>}
function Button({children,onClick,secondary=false}){return <button className={'btn '+(secondary?'secondary':'primary')} onClick={onClick}>{children}</button>}
function Dashboard({data,setPage,setModal}){
 const arrivals=data.reservations.filter(r=>r.checkin==='2026-12-23').length;
 return <><PageHead eyebrow="WEDNESDAY, 23 DECEMBER 2026" title="Good afternoon, Admin" desc="Here's what's happening across your property today." action={<><Button secondary onClick={()=>setPage('Reports & Analytics')}><Download size={16}/> Export report</Button><Button onClick={()=>setModal('reservation')}><Plus size={17}/> New reservation</Button></>}/>
 <div className="stat-grid">{[['Total revenue',money(2845000),'+12.8%',Wallet],['Occupancy rate','78.4%','+6.2%',BedDouble],['Active reservations','42','+8.1%',CalendarCheck],['Available rooms','18','-2.4%',DoorOpen]].map(([l,v,c,I],i)=><div className="stat-card" key={l}><div className="stat-top"><span>{l}</span><div className="stat-icon"><I size={18}/></div></div><div className="stat-value">{v}</div><div className="stat-foot"><span className={i===3?'negative':'positive'}>{i===3?<ArrowDownRight size={14}/>:<ArrowUpRight size={14}/>} {c}</span><small>vs last month</small></div></div>)}</div>
 <div className="dashboard-grid"><section className="panel revenue-panel"><div className="panel-head"><div><h3>Revenue overview</h3><p>Track your property's financial performance</p></div><select><option>Last 7 days</option><option>Last 30 days</option><option>This year</option></select></div><div className="revenue-total"><strong>₦2,845,000</strong><span className="positive">↗ 12.8%</span></div><RevenueChart/></section>
 <section className="panel occupancy-panel"><div className="panel-head"><div><h3>Room occupancy</h3><p>Current room status</p></div><button className="text-link" onClick={()=>setPage('Rooms')}>View rooms <ArrowUpRight size={14}/></button></div><div className="donut-wrap"><div className="donut"><div><strong>78%</strong><small>Occupied</small></div></div></div><div className="legend"><span><i className="lg-green"></i>Occupied <b>62</b></span><span><i className="lg-amber"></i>Reserved <b>12</b></span><span><i className="lg-grey"></i>Available <b>18</b></span><span><i className="lg-blue"></i>Maintenance <b>3</b></span></div></section></div>
 <div className="lower-grid"><section className="panel"><div className="panel-head"><div><h3>Recent reservations</h3><p>Latest guest bookings and updates</p></div><button className="text-link" onClick={()=>setPage('Reservations')}>View all <ArrowUpRight size={14}/></button></div><ReservationTable rows={data.reservations.slice(0,4)}/></section><section className="panel activity"><div className="panel-head"><div><h3>Today's activity</h3><p>Live operational snapshot</p></div><span className="live"><i></i> LIVE</span></div>{[['New booking received','Reservation FR-2052 · Grace Mensah','10:42 AM',CalendarDays],['Room service order','Order ORD-083 · Room 301','10:18 AM',Utensils],['Guest checked in','Amara Okafor · Room 204','09:56 AM',CheckCircle2],['Payment received','₦95,000 · Card payment','09:32 AM',CreditCard]].map(([a,b,c,I])=><div className="activity-row"><div className="activity-icon"><I size={16}/></div><div><b>{a}</b><small>{b}</small></div><time>{c}</time></div>)}</section></div>
 <div className="quick-grid">{[['Front desk','Manage arrivals and departures',ConciergeBell,'Front Desk'],['Housekeeping','Room cleaning and maintenance',ClipboardList,'Housekeeping'],['Restaurant orders','Track kitchen and room service',Utensils,'Restaurant & Orders'],['Staff management','Manage your hotel team',UserCog,'Staff']].map(([a,b,I,p])=><button className="quick-card" onClick={()=>setPage(p)}><div className="quick-icon"><I size={19}/></div><div><b>{a}</b
<p>{b}</p></div><ArrowUpRight size={17}/></button>)}</div>
 </>;
}

function RevenueChart(){
 const values=[42,58,48,72,60,85,68];
 const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
 return <div className="chart">
  <div className="chart-y"><span>₦600k</span><span>₦400k</span><span>₦200k</span><span>₦0</span></div>
  <div className="chart-area">
   <div className="chart-lines"><i/><i/><i/><i/></div>
   <div className="bars">{values.map((v,i)=><div className="bar-wrap" key={days[i]}><div className="bar" style={{height:v+'%'}}/><small>{days[i]}</small></div>)}</div>
  </div>
 </div>;
}

function ReservationTable({rows}){
 return <div className="table-wrap"><table><thead><tr><th>GUEST</th><th>ROOM</th><th>CHECK-IN</th><th>STATUS</th><th>AMOUNT</th></tr></thead><tbody>
 {rows.map(r=><tr key={r.id}><td><b>{r.guest}</b><small>{r.id}</small></td><td>{r.room}</td><td>{r.checkin}</td><td><Badge>{r.status}</Badge></td><td><b>{money(r.amount)}</b></td></tr>)}
 </tbody></table></div>;
}

function Reservations({rows,setModal,updateStatus}){
 return <><PageHead eyebrow="BOOKING MANAGEMENT" title="Reservations" desc="Manage bookings, arrivals, departures and guest stays." action={<Button onClick={()=>setModal('reservation')}><Plus size={16}/> New reservation</Button>}/>
 <section className="panel"><div className="panel-head"><div><h3>All reservations</h3><p>{rows.length} reservations found</p></div></div>
 <div className="table-wrap"><table><thead><tr><th>BOOKING ID</th><th>GUEST</th><th>ROOM</th><th>CHECK-IN</th><th>CHECK-OUT</th><th>GUESTS</th><th>STATUS</th><th>AMOUNT</th><th>ACTION</th></tr></thead><tbody>
 {rows.map(r=><tr key={r.id}><td><b>{r.id}</b></td><td>{r.guest}</td><td>{r.room}</td><td>{r.checkin}</td><td>{r.checkout}</td><td>{r.guests}</td><td><Badge>{r.status}</Badge></td><td>{money(r.amount)}</td><td><button className="text-link" onClick={()=>updateStatus('reservations',r.id,r.status==='Checked in'?'Confirmed':'Checked in')}>Update</button></td></tr>)}
 </tbody></table></div>
 </section></>;
}

function Rooms({rows,updateStatus}){
 return <><PageHead eyebrow="PROPERTY MANAGEMENT" title="Room management" desc="Monitor room availability, occupancy and housekeeping status."/>
 <div className="room-summary">{[['Available',rows.filter(r=>r.status==='Available').length],['Occupied',rows.filter(r=>r.status==='Occupied').length],['Reserved',rows.filter(r=>r.status==='Reserved').length],['Cleaning',rows.filter(r=>r.status==='Cleaning').length]].map(([a,b])=><div className="stat-card"><span>{a}</span><strong className="stat-value">{b}</strong></div>)}</div>
 <div className="room-grid">{rows.map(r=><div className="room-card" key={r.number}><div className="room-card-top"><div className="room-number">{r.number}</div><Badge>{r.status}</Badge></div><h3>{r.type}</h3><p>{r.floor}</p><div className="room-rate">{money(r.rate)} <small>/ night</small></div><button className="btn secondary" onClick={()=>updateStatus('rooms',r.number,r.status==='Available'?'Occupied':'Available')}>Change status</button></div>)}</div>
 </>;
}

function Guests({rows}){
 return <><PageHead eyebrow="CUSTOMER RELATIONSHIPS" title="Guest directory" desc="Guest profiles, contact information and stay history."/>
 <section className="panel"><div className="panel-head"><div><h3>Registered guests</h3><p>{rows.length} guest profiles</p></div></div>
 <div className="table-wrap"><table><thead><tr><th>GUEST</th><th>EMAIL</th><th>PHONE</th><th>VISITS</th><th>TOTAL SPENT</th></tr></thead><tbody>
 {rows.map(g=><tr key={g.email}><td><b>{g.name}</b></td><td>{g.email}</td><td>{g.phone}</td><td>{g.visits}</td><td><b>{money(g.spent)}</b></td></tr>)}
 </tbody></table></div></section></>;
}

function FrontDesk({data,setPage,updateStatus}){
 const arrivals=data.reservations.filter(r=>r.checkin==='2026-12-23'&&r.status!=='Checked in');
 const departures=data.reservations.filter(r=>r.checkout==='2026-12-23');
 return <><PageHead eyebrow="FRONT OFFICE" title="Front desk" desc="Coordinate guest arrivals, check-ins and departures."/>
 <div className="stat-grid">{[['Today's arrivals',arrivals.length],['Today's departures',departures.length],['Currently checked in',data.reservations.filter(r=>r.status==='Checked in').length],['Total rooms',data.rooms.length]].map(([a,b])=><div className="stat-card"><div className="stat-top"><span>{a}</span><div className="stat-icon"><ConciergeBell size={18}/></div></div><div className="stat-value">{b}</div></div>)}</div>
 <section className="panel"><div className="panel-head"><div><h3>Expected arrivals</h3><p>Guests scheduled to arrive today</p></div></div><ReservationTable rows={arrivals}/></section>
 <section className="panel"><div className="panel-head"><div><h3>Departures</h3><p>Guests scheduled to check out</p></div></div><ReservationTable rows={departures}/></section>
 </>;
}

function Orders({rows,updateStatus}){
 return <><PageHead eyebrow="FOOD & BEVERAGE" title="Restaurant & orders" desc="Manage restaurant sales, table orders and room service."/>
 <div className="order-grid">{rows.map(o=><div className="order-card" key={o.id}><div className="panel-head"><b>{o.id}</b><Badge>{o.status}</Badge></div><h3>{o.table}</h3><p>{o.items}</p><div className="room-rate">{money(o.total)}</div><button className="btn secondary" onClick={()=>updateStatus('orders',o.id,o.status==='Ready'?'Completed':o.status==='New'?'Preparing':'Ready')}>Update order</button></div>)}</div>
 </>;
}

function Housekeeping({rows,updateStatus}){
 return <><PageHead eyebrow="PROPERTY OPERATIONS" title="Housekeeping" desc="Track cleaning assignments, room preparation and maintenance."/>
 <section className="panel"><div className="panel-head"><div><h3>Housekeeping tasks</h3><p>{rows.length} assigned tasks</p></div></div>
 <div className="table-wrap"><table><thead><tr><th>ROOM</th><th>TASK</th><th>ASSIGNEE</th><th>PRIORITY</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
 {rows.map((t,i)=><tr key={i}><td><b>{t.room}</b></td><td>{t.task}</td><td>{t.assignee}</td><td><Badge>{t.priority}</Badge></td><td><Badge>{t.status}</Badge></td><td><button className="text-link" onClick={()=>updateStatus('tasks',t.room,t.status==='Completed'?'Pending':'Completed')}>Complete</button></td></tr>)}
 </tbody></table></div></section></>;
}

function Staff({rows}){
 return <><PageHead eyebrow="TEAM MANAGEMENT" title="Staff directory" desc="View hotel employees, departments and shift assignments."/>
 <div className="room-grid">{rows.map(s=><div className="room-card" key={s.name}><div className="room-card-top"><div className="avatar">{s.name.split(' ').map(x=>x[0]).join('')}</div><Badge>{s.status}</Badge></div><h3>{s.name}</h3><p>{s.role}</p><div className="room-rate">{s.department}</div><small>{s.shift} shift</small></div>)}</div>
 </>;
}

function Finance(){
 return <><PageHead eyebrow="BUSINESS PERFORMANCE" title="Finance" desc="A snapshot of revenue, collections and operating expenses."/>
 <div className="stat-grid">{[['Total revenue',money(2845000)],['Payments received',money(2450000)],['Outstanding',money(395000)],['Operating expenses',money(680000)]].map(([a,b])=><div className="stat-card"><div className="stat-top"><span>{a}</span><Wallet size={18}/></div><div className="stat-value">{b}</div></div>)}</div>
 <section className="panel"><h3>Financial overview</h3><p>Demo financial figures for presentation purposes. Connect a payment provider and accounting database for live reporting.</p></section>
 </>;
}

function Reports({data}){
 return <><PageHead eyebrow="INSIGHTS & PERFORMANCE" title="Reports & analytics" desc="Review key operational indicators across your property."/>
 <div className="stat-grid">{[['Reservations',data.reservations.length],['Guest profiles',data.guests.length],['Room inventory',data.rooms.length],['Restaurant orders',data.orders.length]].map(([a,b])=><div className="stat-card"><div className="stat-top"><span>{a}</span><BarChart3 size={18}/></div><div className="stat-value">{b}</div></div>)}</div>
 <section className="panel"><h3>Operational report</h3><p>Your demo property currently has {data.reservations.length} reservations, {data.rooms.length} configured rooms and {data.orders.length} restaurant orders.</p></section>
 </>;
}

function SettingsPage(){
 return <><PageHead eyebrow="WORKSPACE CONFIGURATION" title="Settings" desc="Manage property preferences and workspace configuration."/>
 <div className="settings-grid">{[['Property profile','Hotel name, address and contact details',Building2],['User permissions','Roles and access control',ShieldCheck],['Payment settings','Payment methods and billing',CreditCard],['Notifications','Alerts and operational updates',Bell],['Room configuration','Room types, rates and inventory',BedDouble],['Integrations','Connect external services',Wrench],['Supplies','Inventory and stock management',Package],['Booking policies','Cancellation and check-in rules',CalendarCheck]].map(([a,b,I])=><div className="setting-card"><div className="quick-icon"><I size={19}/></div><b>{a}</b><p>{b}</p><ArrowUpRight size={16}/></div>)}</div>
 </>;
}

export default App;
