import { useState, useEffect, useCallback, useMemo, useRef, useReducer } from "react";
import { BarChart2, ShoppingCart, Package, DollarSign, TrendingUp, FileText, Calculator, Settings, ChevronRight, Plus, Trash2, Edit3, X, Search, Download, Printer, ArrowUpRight, ArrowDownRight, AlertTriangle, CheckCircle, Menu, ChevronDown, ChevronUp, RefreshCw, Users, CreditCard, Smartphone, BookOpen } from "lucide-react";

/* ─────────────────────────────────────────
   GLOBAL STYLES + FONTS
───────────────────────────────────────── */
const G = {
  gold:"#d97706", goldLight:"#f59e0b", goldPale:"#fef3c7", goldGlow:"rgba(217,119,6,0.18)",
  ink:"#1c1917", inkMid:"#292524", inkSoft:"#44403c",
  green:"#16a34a", greenPale:"#dcfce7",
  red:"#dc2626", redPale:"#fee2e2",
  sky:"#0284c7", skyPale:"#e0f2fe",
  cream:"#fafaf9", sand:"#f5f5f4", sand2:"#e7e5e4", sand3:"#d6d3d1", sand4:"#a8a29e",
  white:"#ffffff",
};

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800;900&family=Nunito:wght@400;500;600;700&display=swap');`;

/* ─────────────────────────────────────────
   SEED DATA
───────────────────────────────────────── */
const NAMES=["James Mwangi","Sarah Wanjiku","Mike Otieno","Emily Nduta","John Kamau","Aisha Patel","Lucas Ochieng","Maria Njeri","Oliver Kimani","Priya Nair","Tom Muthomi","Jessica Akinyi","David Mwenda","Sophie Wafula","Chris Njoroge"];
const SVCS=["tunnel","self","chemical","hand"];
const STATUSES=["pending","confirmed","completed","completed","completed","cancelled"];
const HOURS=["08:00 AM","09:00 AM","10:00 AM","11:00 AM","12:00 PM","01:00 PM","02:00 PM","03:00 PM","04:00 PM","05:00 PM"];
const LOCATIONS=["CBD Branch","Westlands","Eastleigh","Karen","Thika Road","Mombasa Rd"];

let _id = 2000;
const nextId = () => ++_id;

const prevDate = (days) => { const d=new Date(); d.setDate(d.getDate()-days); return d; };
const todayStr = () => new Date().toISOString().split("T")[0];
const dateStr = (d) => d instanceof Date ? d.toISOString().split("T")[0] : String(d).split("T")[0];

function genSeedItems() {
  return [
    { id:nextId(), name:"Maize Flour 2kg", cat:"Food & Grocery", buy:100, sell:140, qty:50, low:10, emoji:"🌽", unit:"bag" },
    { id:nextId(), name:"Sugar 1kg", cat:"Food & Grocery", buy:90, sell:120, qty:40, low:10, emoji:"🍚", unit:"kg" },
    { id:nextId(), name:"Cooking Oil 1L", cat:"Food & Grocery", buy:220, sell:280, qty:30, low:8, emoji:"🫙", unit:"bottle" },
    { id:nextId(), name:"Milk 500ml", cat:"Beverages", buy:55, sell:70, qty:25, low:5, emoji:"🥛", unit:"pkt" },
    { id:nextId(), name:"Bread Loaf", cat:"Food & Grocery", buy:50, sell:65, qty:20, low:5, emoji:"🍞", unit:"loaf" },
    { id:nextId(), name:"Soda 500ml", cat:"Beverages", buy:45, sell:60, qty:48, low:10, emoji:"🥤", unit:"bottle" },
    { id:nextId(), name:"Washing Powder", cat:"Household", buy:180, sell:230, qty:15, low:5, emoji:"🧼", unit:"pkt" },
    { id:nextId(), name:"Soap Bar", cat:"Toiletries", buy:40, sell:60, qty:60, low:15, emoji:"🧴", unit:"bar" },
    { id:nextId(), name:"Matches Box", cat:"Household", buy:10, sell:20, qty:4, low:10, emoji:"🔥", unit:"box" },
    { id:nextId(), name:"Biscuits 200g", cat:"Food & Grocery", buy:35, sell:50, qty:36, low:10, emoji:"🍪", unit:"pkt" },
    { id:nextId(), name:"Tea Leaves 100g", cat:"Beverages", buy:60, sell:85, qty:28, low:8, emoji:"🍵", unit:"pkt" },
    { id:nextId(), name:"Salt 1kg", cat:"Food & Grocery", buy:25, sell:40, qty:55, low:10, emoji:"🧂", unit:"kg" },
    { id:nextId(), name:"Pen (Bic)", cat:"Stationery", buy:8, sell:20, qty:80, low:20, emoji:"✏️", unit:"pcs" },
    { id:nextId(), name:"Exercise Book", cat:"Stationery", buy:25, sell:40, qty:45, low:10, emoji:"📓", unit:"pcs" },
    { id:nextId(), name:"Airtime KES 50", cat:"Electronics", buy:50, sell:50, qty:200, low:30, emoji:"📱", unit:"pcs" },
  ];
}

function genSeedSales(items) {
  const sales = [];
  const pms=["cash","mpesa","card","credit"];
  for (let d=13; d>=0; d--) {
    const numS = 3 + Math.floor(Math.random()*6);
    for (let s=0; s<numS; s++) {
      const numI = 1 + Math.floor(Math.random()*4);
      const sItems=[];
      let sub=0, cost=0;
      for (let i=0; i<numI; i++) {
        const item=items[Math.floor(Math.random()*items.length)];
        const qty=1+Math.floor(Math.random()*3);
        sItems.push({ itemId:item.id, name:item.name, qty, price:item.sell, cost:item.buy });
        sub+=item.sell*qty; cost+=item.buy*qty;
      }
      const total=sub, profit=total-cost;
      const dt=prevDate(d);
      dt.setHours(8+Math.floor(Math.random()*10), Math.floor(Math.random()*60));
      sales.push({ id:nextId(), items:sItems, customers:1+Math.floor(Math.random()*3), subTotal:sub, discount:0, total, costTotal:cost, profit, payMethod:pms[Math.floor(Math.random()*4)], createdAt:dt.toISOString() });
    }
  }
  return sales;
}

function genSeedExpenses() {
  return [
    { id:nextId(), cat:"Rent", desc:"Monthly shop rent", amount:8000, date:dateStr(prevDate(14)) },
    { id:nextId(), cat:"Utilities", desc:"Electricity bill", amount:1500, date:dateStr(prevDate(7)) },
    { id:nextId(), cat:"Transport", desc:"Stock delivery", amount:500, date:dateStr(prevDate(3)) },
    { id:nextId(), cat:"Salaries", desc:"Staff wages", amount:5000, date:dateStr(prevDate(1)) },
  ];
}

/* ─────────────────────────────────────────
   UTILITIES
───────────────────────────────────────── */
const CAT_COLORS={ "Food & Grocery":"#16a34a","Beverages":"#0284c7","Household":"#7c3aed","Electronics":"#d97706","Clothing":"#db2777","Stationery":"#0891b2","Toiletries":"#65a30d","Hardware":"#92400e","Other":"#6b7280" };

function fmt(n, cur="KES") { return `${cur} ${(Number(n)||0).toLocaleString("en-KE",{maximumFractionDigits:0})}`; }
function fmtPct(n) { return `${(Number(n)||0).toFixed(1)}%`; }
function friendlyDate(iso) { if(!iso) return ""; return new Date(iso).toLocaleDateString("en-KE",{day:"numeric",month:"short",year:"numeric"}); }
function friendlyTime(iso) { if(!iso) return ""; return new Date(iso).toLocaleTimeString("en-KE",{hour:"2-digit",minute:"2-digit"}); }
function timeAgo(iso) {
  const diff=Date.now()-new Date(iso).getTime(), m=Math.floor(diff/60000);
  if(m<1) return "Just now"; if(m<60) return `${m}m ago`;
  const h=Math.floor(m/60); if(h<24) return `${h}h ago`; return `${Math.floor(h/24)}d ago`;
}
function filterByPeriod(arr, period, key="createdAt") {
  const now=new Date(); now.setHours(23,59,59,999);
  const ts=new Date(); ts.setHours(0,0,0,0);
  const ws=new Date(ts); ws.setDate(ws.getDate()-6);
  const ms=new Date(ts); ms.setDate(ms.getDate()-29);
  return arr.filter(r=>{
    const raw=r[key]; if(!raw) return false;
    const d=new Date(raw.includes("T")?raw:raw+"T00:00:00");
    if(period==="today") return d>=ts;
    if(period==="week") return d>=ws;
    if(period==="month") return d>=ms;
    return true;
  });
}
function pmIcon(pm) { return {cash:"💵",mpesa:"📱",card:"💳",credit:"📒"}[pm]||"💰"; }
function catEmoji(cat) { const m={"Food & Grocery":"🌽","Beverages":"🥤","Household":"🏠","Electronics":"📱","Clothing":"👕","Stationery":"✏️","Toiletries":"🧴","Hardware":"🔧","Other":"📦"}; return m[cat]||"📦"; }

function downloadCSV(filename, headers, rows) {
  const csv=[headers,...rows].map(r=>r.map(v=>`"${v}"`).join(",")).join("\n");
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
  a.download=filename; a.click();
}

/* ─────────────────────────────────────────
   SMALL REUSABLE COMPONENTS
───────────────────────────────────────── */
const Badge=({c="gray",children,small})=>{
  const cols={green:{bg:G.greenPale,text:G.green},red:{bg:G.redPale,text:G.red},gold:{bg:G.goldPale,text:G.gold},sky:{bg:G.skyPale,text:G.sky},gray:{bg:G.sand,text:G.sand4}};
  const s=cols[c]||cols.gray;
  return <span style={{display:"inline-flex",alignItems:"center",padding:small?"1px 6px":"2px 9px",borderRadius:99,fontSize:small?10:11,fontWeight:700,background:s.bg,color:s.text,whiteSpace:"nowrap"}}>{children}</span>;
};

const KpiCard=({label,value,delta,icon,variant="white"})=>{
  const isGold=variant==="gold", isGreen=variant==="green";
  return (
    <div style={{background:isGold?G.gold:isGreen?G.green:G.white,borderRadius:16,padding:"1.2rem 1.4rem",border:`1px solid ${isGold||isGreen?"transparent":G.sand2}`,boxShadow:"0 2px 12px rgba(0,0,0,0.07)",position:"relative",overflow:"hidden",transition:"transform 0.15s"}}
      onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"}
      onMouseLeave={e=>e.currentTarget.style.transform="translateY(0)"}>
      <div style={{position:"absolute",top:12,right:14,fontSize:22,opacity:isGold||isGreen?0.4:0.15}}>{icon}</div>
      <div style={{fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.07em",color:isGold||isGreen?"rgba(255,255,255,0.7)":G.sand4,marginBottom:4}}>{label}</div>
      <div style={{fontFamily:"'Outfit',sans-serif",fontSize:"1.9rem",fontWeight:900,color:isGold||isGreen?"white":G.ink,lineHeight:1}}>{value}</div>
      {delta&&<div style={{fontSize:11,marginTop:5,fontWeight:700,color:isGold||isGreen?"rgba(255,255,255,0.8)":G.sand4}}>{delta}</div>}
    </div>
  );
};

const Card=({children,style={}})=>(
  <div style={{background:G.white,borderRadius:16,border:`1px solid ${G.sand2}`,boxShadow:"0 2px 12px rgba(0,0,0,0.07)",...style}}>{children}</div>
);

const CardHeader=({title,right,style={}})=>(
  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"1rem 1.3rem",borderBottom:`1px solid ${G.sand}`,gap:10,...style}}>
    <span style={{fontFamily:"'Outfit',sans-serif",fontSize:"0.93rem",fontWeight:700,color:G.ink}}>{title}</span>
    <div>{right}</div>
  </div>
);

const Btn=({children,variant="outline",size="md",full=false,onClick,disabled=false,style={}})=>{
  const sizes={sm:{padding:"0.3rem 0.75rem",fontSize:12},md:{padding:"0.55rem 1.1rem",fontSize:13},lg:{padding:"0.75rem 1.4rem",fontSize:14}};
  const variants={
    gold:{background:G.gold,color:"white",border:"none"},
    green:{background:G.green,color:"white",border:"none"},
    red:{background:G.red,color:"white",border:"none"},
    outline:{background:G.white,color:G.inkSoft,border:`1.5px solid ${G.sand2}`},
    ghost:{background:"transparent",color:G.sand4,border:"none"},
    dark:{background:G.ink,color:"white",border:"none"},
  };
  return (
    <button onClick={onClick} disabled={disabled}
      style={{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:6,fontFamily:"'Nunito',sans-serif",fontWeight:700,borderRadius:9,cursor:disabled?"not-allowed":"pointer",opacity:disabled?0.6:1,transition:"all 0.15s",whiteSpace:"nowrap",...sizes[size],...variants[variant],...(full?{width:"100%"}:{}),boxSizing:"border-box",...style}}
      onMouseEnter={e=>{ if(!disabled){e.currentTarget.style.filter="brightness(0.9)"; e.currentTarget.style.transform="translateY(-1px)";}}}
      onMouseLeave={e=>{ e.currentTarget.style.filter="brightness(1)"; e.currentTarget.style.transform="translateY(0)";}}>
      {children}
    </button>
  );
};

const Input=({label,id,...props})=>(
  <div style={{display:"flex",flexDirection:"column",gap:4,marginBottom:"0.85rem"}}>
    {label&&<label htmlFor={id} style={{fontSize:11,fontWeight:700,color:G.inkSoft}}>{label}</label>}
    <input id={id} {...props}
      style={{border:`1.5px solid ${G.sand2}`,borderRadius:9,padding:"0.6rem 0.85rem",fontSize:"0.88rem",fontFamily:"'Nunito',sans-serif",background:G.cream,color:G.ink,outline:"none",width:"100%",boxSizing:"border-box",...props.style}}
      onFocus={e=>{ e.currentTarget.style.borderColor=G.gold; e.currentTarget.style.background=G.white; }}
      onBlur={e=>{ e.currentTarget.style.borderColor=G.sand2; e.currentTarget.style.background=G.cream; }} />
  </div>
);

const Select=({label,children,...props})=>(
  <div style={{display:"flex",flexDirection:"column",gap:4,marginBottom:"0.85rem"}}>
    {label&&<label style={{fontSize:11,fontWeight:700,color:G.inkSoft}}>{label}</label>}
    <select {...props}
      style={{border:`1.5px solid ${G.sand2}`,borderRadius:9,padding:"0.6rem 0.85rem",fontSize:"0.88rem",fontFamily:"'Nunito',sans-serif",background:G.cream,color:G.ink,outline:"none",cursor:"pointer",width:"100%",boxSizing:"border-box",...props.style}}
      onFocus={e=>e.currentTarget.style.borderColor=G.gold}
      onBlur={e=>e.currentTarget.style.borderColor=G.sand2}>
      {children}
    </select>
  </div>
);

const Modal=({open,onClose,title,children,maxWidth=500})=>{
  if(!open) return null;
  return (
    <div onClick={e=>{ if(e.target===e.currentTarget) onClose(); }}
      style={{position:"fixed",inset:0,background:"rgba(28,25,23,0.55)",backdropFilter:"blur(3px)",zIndex:999,display:"flex",alignItems:"center",justifyContent:"center",padding:"1rem"}}>
      <div style={{background:G.white,borderRadius:18,padding:"1.6rem",width:"100%",maxWidth,maxHeight:"90vh",overflowY:"auto",boxShadow:"0 40px 80px rgba(0,0,0,0.25)",animation:"modalIn 0.22s ease"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1.2rem"}}>
          <span style={{fontFamily:"'Outfit',sans-serif",fontSize:"1.15rem",fontWeight:800,color:G.ink}}>{title}</span>
          <button onClick={onClose} style={{background:G.sand,border:"none",borderRadius:8,width:32,height:32,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:G.inkSoft}}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────
   TOAST SYSTEM
───────────────────────────────────────── */
const ToastContainer=({toasts,removeToast})=>(
  <div style={{position:"fixed",bottom:"1.5rem",right:"1.5rem",zIndex:9999,display:"flex",flexDirection:"column",gap:8}}>
    {toasts.map(t=>(
      <div key={t.id} style={{background:G.ink,color:"white",borderRadius:10,padding:"0.75rem 1.1rem",display:"flex",alignItems:"center",gap:10,boxShadow:"0 12px 40px rgba(0,0,0,0.2)",minWidth:240,maxWidth:340,borderLeft:`4px solid ${t.type==="success"?G.green:t.type==="error"?G.red:G.gold}`,animation:"toastIn 0.25s ease"}}>
        <div style={{flex:1}}>
          <div style={{fontWeight:700,fontSize:13}}>{t.type==="success"?"✅":t.type==="error"?"❌":"⚠️"} {t.title}</div>
          {t.msg&&<div style={{fontSize:11,color:"rgba(255,255,255,0.55)",marginTop:2}}>{t.msg}</div>}
        </div>
        <button onClick={()=>removeToast(t.id)} style={{background:"none",border:"none",color:"rgba(255,255,255,0.4)",cursor:"pointer",fontSize:14}}>✕</button>
      </div>
    ))}
  </div>
);

/* ─────────────────────────────────────────
   PROGRESS BAR
───────────────────────────────────────── */
const ProgBar=({pct,color=G.gold,height=6})=>(
  <div style={{height,background:G.sand,borderRadius:99,overflow:"hidden",marginTop:3}}>
    <div style={{height:"100%",width:`${Math.min(pct,100)}%`,background:color,borderRadius:99,transition:"width 0.8s ease"}} />
  </div>
);

/* ─────────────────────────────────────────
   DASHBOARD PAGE
───────────────────────────────────────── */
const DashboardPage=({items,sales,expenses,settings,onNavigate,onViewTxn})=>{
  const cur=settings.currency||"KES";
  const today=todayStr();
  const yest=dateStr(prevDate(1));
  const todaySales=sales.filter(s=>dateStr(s.createdAt)===today);
  const yestSales=sales.filter(s=>dateStr(s.createdAt)===yest);
  const todayExp=expenses.filter(e=>(e.date||"").startsWith(today)).reduce((a,e)=>a+e.amount,0);
  const todayRev=todaySales.reduce((a,s)=>a+s.total,0);
  const yestRev=yestSales.reduce((a,s)=>a+s.total,0);
  const todayCost=todaySales.reduce((a,s)=>a+s.costTotal,0);
  const todayGP=todaySales.reduce((a,s)=>a+s.profit,0);
  const todayNet=todayGP-todayExp;
  const todayCust=todaySales.reduce((a,s)=>a+s.customers,0);
  const revDelta=yestRev>0?((todayRev-yestRev)/yestRev*100).toFixed(0):null;

  // 7-day data
  const weekData=useMemo(()=>{
    const days=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    return Array.from({length:7},(_,i)=>{
      const d=dateStr(prevDate(6-i));
      const rev=sales.filter(s=>dateStr(s.createdAt)===d).reduce((a,s)=>a+s.total,0);
      const dt=prevDate(6-i);
      return {d,rev,label:days[dt.getDay()],isToday:d===today};
    });
  },[sales]);
  const maxRev=Math.max(...weekData.map(b=>b.rev),1);

  // top sellers
  const topSellers=useMemo(()=>{
    const agg={};
    todaySales.forEach(s=>s.items.forEach(it=>{
      if(!agg[it.name]) agg[it.name]={qty:0,rev:0};
      agg[it.name].qty+=it.qty; agg[it.name].rev+=it.qty*it.price;
    }));
    return Object.entries(agg).sort((a,b)=>b[1].rev-a[1].rev).slice(0,5);
  },[todaySales]);

  const lowItems=items.filter(i=>i.qty<=(i.low||5)).sort((a,b)=>a.qty-b.qty);
  const recent=[...sales].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,5);
  const stockVal=items.reduce((a,i)=>a+i.qty*i.buy,0);
  const margin=todayRev>0?(todayGP/todayRev*100).toFixed(1):0;

  return (
    <div>
      {/* KPIs */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:"1rem",marginBottom:"1.2rem"}}>
        <KpiCard label="Today's Revenue" value={fmt(todayRev,cur)} delta={revDelta!==null?`${revDelta>=0?"↑":"↓"} ${Math.abs(revDelta)}% vs yesterday`:"First sales!"} icon="💰" variant="gold"/>
        <KpiCard label="Today's Profit" value={fmt(todayNet,cur)} delta={`Gross: ${fmt(todayGP,cur)}`} icon="📈" variant="green"/>
        <KpiCard label="Customers Served" value={todayCust} delta={`${todaySales.length} transactions`} icon="👥"/>
        <KpiCard label="Transactions" value={todaySales.length} delta={`Avg ${fmt(todaySales.length?todayRev/todaySales.length:0,cur)}/sale`} icon="🛍️"/>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:"1.2rem",marginBottom:"1.2rem"}}>
        {/* 7-day chart */}
        <Card>
          <CardHeader title="Revenue — Last 7 Days" right={<span style={{fontSize:11,color:G.sand4}}>7-day: {fmt(weekData.reduce((a,b)=>a+b.rev,0),cur)}</span>}/>
          <div style={{padding:"1.2rem 1.3rem"}}>
            <div style={{display:"flex",alignItems:"flex-end",gap:6,height:120}}>
              {weekData.map((b,i)=>(
                <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3,height:"100%",justifyContent:"flex-end"}}>
                  <span style={{fontSize:9,color:G.sand4,fontWeight:700,height:14,display:"flex",alignItems:"center"}}>{b.rev>0?`${Math.round(b.rev/1000)}k`:""}</span>
                  <div title={`${b.label}: ${fmt(b.rev,cur)}`}
                    style={{width:"100%",height:`${Math.max(Math.round(b.rev/maxRev*100),b.rev>0?4:0)}%`,background:b.isToday?G.gold:G.sand3,borderRadius:"5px 5px 0 0",transition:"height 0.6s ease",cursor:"default"}}/>
                </div>
              ))}
            </div>
            <div style={{display:"flex",gap:6,marginTop:6}}>
              {weekData.map((b,i)=>(
                <div key={i} style={{flex:1,textAlign:"center",fontSize:10,fontWeight:b.isToday?800:600,color:b.isToday?G.gold:G.sand4}}>{b.label}</div>
              ))}
            </div>
          </div>
        </Card>

        {/* P&L */}
        <Card>
          <CardHeader title="Today P&L"/>
          <div style={{padding:"0.8rem 1.2rem",display:"flex",flexDirection:"column",gap:8}}>
            {[["Revenue",todayRev,G.gold],["Cost of Goods",-todayCost,G.red],["Gross Profit",todayGP,G.green],["Expenses",-todayExp,G.red]].map(([l,v,c])=>(
              <div key={l} style={{display:"flex",justifyContent:"space-between",alignItems:"center",paddingBottom:8,borderBottom:`1px solid ${G.sand}`}}>
                <span style={{fontSize:12,color:G.sand4,fontWeight:600}}>{l}</span>
                <span style={{fontFamily:"'Outfit',sans-serif",fontWeight:700,fontSize:14,color:c}}>{fmt(v,cur)}</span>
              </div>
            ))}
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:4}}>
              <span style={{fontFamily:"'Outfit',sans-serif",fontWeight:800,fontSize:14}}>Net Profit</span>
              <span style={{fontFamily:"'Outfit',sans-serif",fontWeight:900,fontSize:"1.2rem",color:todayNet>=0?G.green:G.red}}>{fmt(todayNet,cur)}</span>
            </div>
            <div style={{textAlign:"center",fontSize:11,color:G.sand4,marginTop:2}}>Gross margin: {margin}%</div>
          </div>
        </Card>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1.2rem",marginBottom:"1.2rem"}}>
        {/* Top sellers */}
        <Card>
          <CardHeader title="🏆 Top Sellers Today" right={<Btn size="sm" onClick={()=>onNavigate("analytics")}>Full Analytics →</Btn>}/>
          <div style={{padding:"0.5rem 0"}}>
            {!topSellers.length
              ?<div style={{padding:"2rem",textAlign:"center",color:G.sand4,fontSize:13}}>📊 No sales yet today</div>
              :topSellers.map(([name,d],i)=>(
                <div key={name} style={{display:"flex",alignItems:"center",gap:10,padding:"0.6rem 1.2rem",borderBottom:i<topSellers.length-1?`1px solid ${G.sand}`:"none"}}>
                  <div style={{width:24,height:24,borderRadius:6,background:i===0?G.gold:i===1?G.sand3:i===2?"#92400e":G.sand,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:800,color:i<3?"white":G.sand4,flexShrink:0}}>{i+1}</div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:13,fontWeight:700,color:G.ink,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{name}</div>
                    <div style={{fontSize:11,color:G.sand4}}>{d.qty} sold</div>
                  </div>
                  <div style={{fontFamily:"'Outfit',sans-serif",fontSize:13,fontWeight:800,color:G.green}}>{fmt(d.rev,cur)}</div>
                </div>
              ))}
          </div>
        </Card>

        {/* Recent transactions */}
        <Card>
          <CardHeader title="Recent Transactions" right={<Btn size="sm" onClick={()=>onNavigate("reports")}>All →</Btn>}/>
          <div style={{padding:"0.5rem 0"}}>
            {!recent.length
              ?<div style={{padding:"2rem",textAlign:"center",color:G.sand4,fontSize:13}}>🧾 No transactions yet</div>
              :recent.map((s,i)=>(
                <div key={s.id} onClick={()=>onViewTxn(s)} style={{display:"flex",alignItems:"center",gap:10,padding:"0.55rem 1.2rem",borderBottom:i<recent.length-1?`1px solid ${G.sand}`:"none",cursor:"pointer"}}
                  onMouseEnter={e=>e.currentTarget.style.background=G.cream}
                  onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <div style={{flex:1}}>
                    <div style={{fontSize:12,fontWeight:700,color:G.ink}}>{s.items.length} item{s.items.length>1?"s":""} · {s.customers} cust.</div>
                    <div style={{fontSize:11,color:G.sand4}}>{friendlyTime(s.createdAt)} · {pmIcon(s.payMethod)} {s.payMethod}</div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontFamily:"'Outfit',sans-serif",fontWeight:800,fontSize:13,color:G.green}}>{fmt(s.total,cur)}</div>
                    <div style={{fontSize:10,color:G.sand4}}>{dateStr(s.createdAt)===today?"today":friendlyDate(s.createdAt)}</div>
                  </div>
                </div>
              ))}
          </div>
        </Card>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:"1.2rem"}}>
        {/* Low stock */}
        <Card>
          <CardHeader title="⚠️ Low Stock Alerts"/>
          <div>
            {!lowItems.length
              ?<div style={{padding:"1.5rem",textAlign:"center",color:G.sand4,fontSize:13}}>✅ All stock levels OK</div>
              :lowItems.slice(0,6).map((i,idx)=>(
                <div key={i.id} style={{display:"flex",alignItems:"center",gap:10,padding:"0.55rem 1.2rem",borderBottom:idx<Math.min(lowItems.length,6)-1?`1px solid ${G.sand}`:"none"}}>
                  <span style={{fontSize:18}}>{i.emoji||"📦"}</span>
                  <div style={{flex:1,fontSize:12,fontWeight:700,color:G.ink}}>{i.name}</div>
                  <Badge c={i.qty===0?"red":"gold"}>{i.qty===0?"OUT":`${i.qty} left`}</Badge>
                </div>
              ))}
          </div>
        </Card>

        {/* Today expenses */}
        <Card>
          <CardHeader title="💸 Today's Expenses" right={<Btn size="sm" onClick={()=>onNavigate("expenses")}>Add →</Btn>}/>
          <div style={{padding:"0.8rem 1.2rem"}}>
            {!expenses.filter(e=>(e.date||"").startsWith(today)).length
              ?<div style={{textAlign:"center",color:G.sand4,fontSize:13,padding:"1rem 0"}}>💸 No expenses today</div>
              :expenses.filter(e=>(e.date||"").startsWith(today)).map(e=>(
                <div key={e.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                  <span style={{fontSize:12,color:G.inkSoft}}>{e.cat} <span style={{color:G.sand4}}>— {e.desc}</span></span>
                  <span style={{fontSize:12,fontWeight:700,color:G.red}}>{fmt(e.amount,cur)}</span>
                </div>
              ))}
            <div style={{borderTop:`1px solid ${G.sand}`,paddingTop:8,marginTop:4,display:"flex",justifyContent:"space-between"}}>
              <span style={{fontSize:12,fontWeight:700}}>Total</span>
              <span style={{fontWeight:700,color:G.red,fontSize:12}}>{fmt(todayExp,cur)}</span>
            </div>
          </div>
        </Card>

        {/* Stock snapshot */}
        <Card>
          <CardHeader title="📦 Stock Snapshot"/>
          <div style={{padding:"1rem 1.2rem",display:"flex",flexDirection:"column",gap:12}}>
            {[["Total Products",`${items.length} SKUs`,"📦"],["Stock Value",fmt(stockVal,cur),"💰"],["Low Stock",`${lowItems.filter(i=>i.qty>0).length} items`,"⚠️",lowItems.filter(i=>i.qty>0).length>0?G.red:G.green],["Out of Stock",`${items.filter(i=>i.qty===0).length} items`,"❌",items.filter(i=>i.qty===0).length>0?G.red:G.green]].map(([l,v,ic,vc])=>(
              <div key={l} style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{fontSize:12,color:G.inkSoft}}>{ic} {l}</span>
                <span style={{fontSize:12,fontWeight:700,color:vc||G.ink}}>{v}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────
   SALES / POS PAGE
───────────────────────────────────────── */
const SalesPage=({items,setItems,sales,setSales,settings,addToast})=>{
  const cur=settings.currency||"KES";
  const [cart,setCart]=useState([]);
  const [search,setSearch]=useState("");
  const [posCat,setPosCat]=useState("all");
  const [customers,setCustomers]=useState(1);
  const [payMethod,setPayMethod]=useState("cash");
  const [discount,setDiscount]=useState("");
  const [discType,setDiscType]=useState("fixed");
  const [receipt,setReceipt]=useState(null);
  const [loading,setLoading]=useState(false);
  const [cartOpen,setCartOpen]=useState(false); // mobile

  const cats=useMemo(()=>["all",...new Set(items.map(i=>i.cat))]  ,[items]);
  const filtered=useMemo(()=>items.filter(i=>{
    const mc=posCat==="all"||i.cat===posCat;
    const mq=!search||i.name.toLowerCase().includes(search.toLowerCase());
    return mc&&mq;
  }),[items,posCat,search]);

  const subTotal=cart.reduce((a,c)=>a+c.price*c.qty,0);
  const discVal=parseFloat(discount)||0;
  const discAmt=discType==="pct"?subTotal*discVal/100:discVal;
  const vat=settings.vat?(subTotal-discAmt)*settings.vat/100:0;
  const total=subTotal-discAmt+vat;
  const costTotal=cart.reduce((a,c)=>a+c.cost*c.qty,0);
  const profit=total-costTotal;

  const addToCart=(item)=>{
    if(item.qty<=0) return;
    setCart(prev=>{
      const ex=prev.find(c=>c.itemId===item.id);
      if(ex){ if(ex.qty>=item.qty){addToast("warning","Stock Limit",`Only ${item.qty} available`);return prev;} return prev.map(c=>c.itemId===item.id?{...c,qty:c.qty+1}:c); }
      return [...prev,{itemId:item.id,name:item.name,qty:1,price:item.sell,cost:item.buy,maxQty:item.qty}];
    });
    if(window.innerWidth<768) setCartOpen(true);
  };

  const adjQty=(itemId,delta)=>setCart(prev=>{
    const item=items.find(i=>i.id===itemId);
    return prev.map(c=>c.itemId===itemId?{...c,qty:Math.max(0,Math.min(c.qty+delta,item?.qty||999))}:c).filter(c=>c.qty>0);
  });

  const completeSale=()=>{
    if(!cart.length){addToast("warning","Empty Cart","Add items first");return;}
    setLoading(true);
    setTimeout(()=>{
      const sale={id:++_id,items:cart.map(c=>({itemId:c.itemId,name:c.name,qty:c.qty,price:c.price,cost:c.cost})),customers,subTotal,discount:discAmt,vat,total,costTotal,profit,payMethod,createdAt:new Date().toISOString()};
      const updItems=items.map(i=>{const ci=cart.find(c=>c.itemId===i.id);return ci?{...i,qty:Math.max(0,i.qty-ci.qty)}:i;});
      setItems(updItems);
      setSales(prev=>[sale,...prev]);
      setReceipt(sale);
      setCart([]); setDiscount(""); setCustomers(1); setCartOpen(false);
      setLoading(false);
      addToast("success","Sale Recorded!",`${fmt(total,cur)} · ${sale.items.length} item(s)`);
    },400);
  };

  const receiptText=receipt?`${settings.shopName||"My Shop"}\n${"─".repeat(24)}\nDate: ${friendlyDate(receipt.createdAt)} ${friendlyTime(receipt.createdAt)}\nTXN #: ${receipt.id}\n${"─".repeat(24)}\n${receipt.items.map(it=>`${it.name}\n  ${it.qty} × ${fmt(it.price,cur)} = ${fmt(it.qty*it.price,cur)}`).join("\n")}\n${"─".repeat(24)}\n${receipt.discount>0?`Discount:  ${fmt(receipt.discount,cur)}\n":""}${receipt.vat>0?`VAT:       ${fmt(receipt.vat,cur)}\n":""}TOTAL:     ${fmt(receipt.total,cur)}\nPayment:   ${receipt.payMethod.toUpperCase()}\nCustomers: ${receipt.customers}\nProfit:    ${fmt(receipt.profit,cur)}\n${"─".repeat(24)}\nThank you for shopping!`:"";

  return (
    <div style={{height:"calc(100vh - 60px - 3rem)",display:"flex",flexDirection:"column"}}>
      {/* Mobile cart toggle */}
      {cart.length>0&&<div style={{display:"none"}} id="cart-mobile-hint"/>}

      <div style={{display:"grid",gridTemplateColumns:"1fr 320px",gap:"1rem",height:"100%",position:"relative"}}>
        {/* LEFT: items */}
        <div style={{display:"flex",flexDirection:"column",gap:10,overflow:"hidden",height:"100%"}}>
          <div style={{display:"flex",gap:8}}>
            <div style={{flex:1,position:"relative"}}>
              <Search size={14} style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:G.sand4}}/>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search items..."
                style={{width:"100%",paddingLeft:32,padding:"0.65rem 0.85rem 0.65rem 32px",border:`1.5px solid ${G.sand2}`,borderRadius:10,fontSize:"0.88rem",fontFamily:"'Nunito',sans-serif",background:G.white,outline:"none",boxSizing:"border-box"}}
                onFocus={e=>e.currentTarget.style.borderColor=G.gold}
                onBlur={e=>e.currentTarget.style.borderColor=G.sand2}/>
            </div>
            {/* Mobile cart button */}
            <Btn variant="gold" onClick={()=>setCartOpen(true)} style={{display:"none",flexShrink:0}} id="mobile-cart-btn">
              🛒 {cart.reduce((a,c)=>a+c.qty,0)}
            </Btn>
          </div>

          {/* Category pills */}
          <div style={{display:"flex",gap:6,flexWrap:"nowrap",overflowX:"auto",paddingBottom:4}}>
            {cats.map(cat=>(
              <button key={cat} onClick={()=>setPosCat(cat)}
                style={{padding:"4px 12px",borderRadius:99,fontSize:11,fontWeight:700,border:`1.5px solid ${posCat===cat?G.gold:G.sand2}`,background:posCat===cat?G.gold:"white",color:posCat===cat?"white":G.inkSoft,cursor:"pointer",whiteSpace:"nowrap",flexShrink:0,transition:"all 0.15s"}}>
                {cat==="all"?"🏪 All":`${catEmoji(cat)} ${cat}`}
              </button>
            ))}
          </div>

          {/* Items grid */}
          <div style={{flex:1,overflowY:"auto",display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))",gap:8,paddingRight:4,alignContent:"start"}}>
            {!filtered.length
              ?<div style={{gridColumn:"1/-1",padding:"2rem",textAlign:"center",color:G.sand4,fontSize:13}}>🔍 No items found</div>
              :filtered.map(item=>{
                const isLow=item.qty>0&&item.qty<=(item.low||5);
                const isOut=item.qty===0;
                return (
                  <div key={item.id} onClick={()=>!isOut&&addToCart(item)}
                    style={{background:G.white,border:`1.5px solid ${G.sand2}`,borderRadius:12,padding:"0.85rem 0.75rem",cursor:isOut?"not-allowed":"pointer",opacity:isOut?0.5:1,transition:"all 0.15s",position:"relative"}}
                    onMouseEnter={e=>{ if(!isOut){e.currentTarget.style.borderColor=G.gold;e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow=`0 6px 20px ${G.goldGlow}`;} }}
                    onMouseLeave={e=>{ e.currentTarget.style.borderColor=G.sand2;e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none"; }}>
                    {isLow&&!isOut&&<div style={{position:"absolute",top:5,right:5,background:G.red,color:"white",fontSize:9,padding:"1px 5px",borderRadius:4,fontWeight:700}}>LOW</div>}
                    <div style={{fontSize:"1.7rem",marginBottom:4}}>{item.emoji||"📦"}</div>
                    <div style={{fontSize:11,fontWeight:700,color:G.ink,lineHeight:1.3,marginBottom:3}}>{item.name}</div>
                    <div style={{fontFamily:"'Outfit',sans-serif",fontSize:13,fontWeight:800,color:G.gold}}>{fmt(item.sell,cur)}</div>
                    <div style={{fontSize:10,color:G.sand4,marginTop:2}}>{item.qty} {item.unit||"pcs"}</div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* RIGHT: cart */}
        <div style={{background:G.white,border:`1px solid ${G.sand2}`,borderRadius:16,display:"flex",flexDirection:"column",overflow:"hidden",boxShadow:"0 2px 12px rgba(0,0,0,0.07)"}}>
          <div style={{padding:"0.9rem 1rem",background:G.ink,color:"white",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontFamily:"'Outfit',sans-serif",fontWeight:700}}>🛒 Sale Cart</span>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <span style={{background:G.gold,padding:"1px 8px",borderRadius:99,fontSize:11,fontWeight:700}}>{cart.reduce((a,c)=>a+c.qty,0)} items</span>
            </div>
          </div>

          {/* Customers */}
          <div style={{padding:"0.65rem 1rem",borderBottom:`1px solid ${G.sand}`,display:"flex",alignItems:"center",gap:8}}>
            <span style={{fontSize:11,fontWeight:700,color:G.sand4}}>👥 Customers:</span>
            <button onClick={()=>setCustomers(c=>Math.max(1,c-1))} style={{width:28,height:28,borderRadius:8,border:`1.5px solid ${G.sand2}`,background:"white",cursor:"pointer",fontWeight:700,fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}>−</button>
            <span style={{fontFamily:"'Outfit',sans-serif",fontWeight:800,fontSize:16,minWidth:24,textAlign:"center"}}>{customers}</span>
            <button onClick={()=>setCustomers(c=>c+1)} style={{width:28,height:28,borderRadius:8,border:`1.5px solid ${G.sand2}`,background:"white",cursor:"pointer",fontWeight:700,fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}>+</button>
          </div>

          {/* Cart items */}
          <div style={{flex:1,overflowY:"auto"}}>
            {!cart.length
              ?<div style={{padding:"2rem",textAlign:"center",color:G.sand4,fontSize:12}}>
                  <div style={{fontSize:32,marginBottom:8}}>🛒</div>Tap items to add
                </div>
              :cart.map(c=>(
                <div key={c.itemId} style={{display:"flex",alignItems:"center",gap:6,padding:"0.55rem 0.9rem",borderBottom:`1px solid ${G.sand}`}}>
                  <div style={{flex:1,fontSize:12,fontWeight:700,color:G.ink,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.name}</div>
                  <div style={{display:"flex",alignItems:"center",gap:4}}>
                    <button onClick={()=>adjQty(c.itemId,-1)} style={{width:20,height:20,borderRadius:5,border:`1.5px solid ${G.sand2}`,background:"white",cursor:"pointer",fontSize:11,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"}}>−</button>
                    <span style={{fontSize:12,fontWeight:700,minWidth:16,textAlign:"center"}}>{c.qty}</span>
                    <button onClick={()=>adjQty(c.itemId,1)} style={{width:20,height:20,borderRadius:5,border:`1.5px solid ${G.sand2}`,background:"white",cursor:"pointer",fontSize:11,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"}}>+</button>
                  </div>
                  <div style={{fontFamily:"'Outfit',sans-serif",fontSize:12,fontWeight:700,minWidth:64,textAlign:"right"}}>{fmt(c.price*c.qty,cur)}</div>
                  <button onClick={()=>setCart(prev=>prev.filter(x=>x.itemId!==c.itemId))} style={{background:"none",border:"none",cursor:"pointer",color:G.sand3,fontSize:12,padding:2}}>✕</button>
                </div>
              ))}
          </div>

          {/* Footer */}
          <div style={{padding:"0.85rem",borderTop:`1px solid ${G.sand2}`}}>
            {/* Summary */}
            {cart.length>0&&(
              <div style={{marginBottom:8}}>
                {[["Subtotal",fmt(subTotal,cur),G.inkSoft],...(discAmt>0?[["Discount",`− ${fmt(discAmt,cur)}`,G.red]]:[]),...(vat>0?[[`VAT (${settings.vat}%)`,fmt(vat,cur),G.inkSoft]]:[])].map(([l,v,c])=>(
                  <div key={l} style={{display:"flex",justifyContent:"space-between",fontSize:11,padding:"2px 0",color:c}}>
                    <span style={{fontWeight:600}}>{l}</span><span style={{fontWeight:700}}>{v}</span>
                  </div>
                ))}
                <div style={{display:"flex",justifyContent:"space-between",borderTop:`1.5px solid ${G.sand2}`,marginTop:4,paddingTop:6}}>
                  <span style={{fontFamily:"'Outfit',sans-serif",fontWeight:800,fontSize:14}}>TOTAL</span>
                  <span style={{fontFamily:"'Outfit',sans-serif",fontWeight:900,fontSize:14}}>{fmt(total,cur)}</span>
                </div>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:10,marginTop:3}}>
                  <span style={{color:G.sand4}}>Gross Profit</span>
                  <span style={{fontWeight:700,color:G.green}}>{fmt(profit,cur)}</span>
                </div>
              </div>
            )}
            {/* Discount */}
            <div style={{display:"flex",gap:6,marginBottom:8}}>
              <input value={discount} onChange={e=>setDiscount(e.target.value)} type="number" placeholder="Discount" min="0"
                style={{flex:1,padding:"0.45rem 0.7rem",border:`1.5px solid ${G.sand2}`,borderRadius:8,fontSize:12,fontFamily:"'Nunito',sans-serif",background:G.cream,outline:"none"}}
                onFocus={e=>e.currentTarget.style.borderColor=G.gold}
                onBlur={e=>e.currentTarget.style.borderColor=G.sand2}/>
              <select value={discType} onChange={e=>setDiscType(e.target.value)}
                style={{padding:"0.45rem 0.5rem",border:`1.5px solid ${G.sand2}`,borderRadius:8,fontSize:11,fontFamily:"'Nunito',sans-serif",background:G.cream,outline:"none",cursor:"pointer"}}>
                <option value="fixed">KES</option>
                <option value="pct">%</option>
              </select>
            </div>
            {/* Payment methods */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:5,marginBottom:8}}>
              {[["cash","💵 Cash"],["mpesa","📱 M-Pesa"],["card","💳 Card"],["credit","📒 Credit"]].map(([pm,lbl])=>(
                <button key={pm} onClick={()=>setPayMethod(pm)}
                  style={{padding:"5px 6px",borderRadius:8,border:`1.5px solid ${payMethod===pm?G.gold:G.sand2}`,background:payMethod===pm?G.goldPale:"white",color:payMethod===pm?G.gold:G.inkSoft,fontSize:11,fontWeight:700,cursor:"pointer",transition:"all 0.15s"}}>
                  {lbl}
                </button>
              ))}
            </div>
            <Btn variant="gold" full onClick={completeSale} disabled={loading||!cart.length} style={{fontSize:13,padding:"0.75rem"}}>
              {loading?<><span style={{width:14,height:14,borderRadius:"50%",border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"white",display:"inline-block",animation:"spin 0.6s linear infinite"}}/>Processing...</>:"✅ Complete Sale"}
            </Btn>
          </div>
        </div>
      </div>

      {/* Receipt Modal */}
      <Modal open={!!receipt} onClose={()=>setReceipt(null)} title="🧾 Sale Receipt">
        <pre style={{fontFamily:"'Courier New',monospace",fontSize:12,background:G.cream,borderRadius:10,padding:"1.1rem",border:`1px dashed ${G.sand2}`,whiteSpace:"pre-wrap",lineHeight:1.7}}>{receiptText}</pre>
        <div style={{display:"flex",gap:10,marginTop:"1rem"}}>
          <Btn variant="outline" full onClick={()=>setReceipt(null)}>Close</Btn>
          <Btn variant="gold" full onClick={()=>window.print()}>🖨️ Print</Btn>
        </div>
      </Modal>
    </div>
  );
};

/* ─────────────────────────────────────────
   INVENTORY PAGE
───────────────────────────────────────── */
const InventoryPage=({items,setItems,settings,addToast})=>{
  const cur=settings.currency||"KES";
  const [search,setSearch]=useState("");
  const [catF,setCatF]=useState("");
  const [statusF,setStatusF]=useState("");
  const [page,setPage]=useState(1);
  const [editItem,setEditItem]=useState(null);
  const [showAdd,setShowAdd]=useState(false);
  const [showStockTake,setShowStockTake]=useState(false);
  const [stCounts,setStCounts]=useState({});
  const PAGE_SZ=20;

  const form=useRef({name:"",cat:"Food & Grocery",buy:"",sell:"",qty:"",low:"5",unit:"pcs",emoji:"📦"});
  const [formData,setFormData]=useState({...form.current});

  const cats=[...new Set(items.map(i=>i.cat))];
  const filtered=useMemo(()=>items.filter(i=>{
    const mq=!search||i.name.toLowerCase().includes(search.toLowerCase())||i.cat.toLowerCase().includes(search.toLowerCase());
    const mc=!catF||i.cat===catF;
    const isLow=i.qty>0&&i.qty<=(i.low||5), isOut=i.qty===0;
    const ms=!statusF||(statusF==="low"&&isLow)||(statusF==="out"&&isOut)||(statusF==="ok"&&!isLow&&!isOut);
    return mq&&mc&&ms;
  }),[items,search,catF,statusF]);

  const totalPages=Math.ceil(filtered.length/PAGE_SZ);
  const pageItems=filtered.slice((page-1)*PAGE_SZ,page*PAGE_SZ);
  const stockVal=items.reduce((a,i)=>a+i.qty*i.buy,0);
  const lowCount=items.filter(i=>i.qty>0&&i.qty<=(i.low||5)).length;
  const outCount=items.filter(i=>i.qty===0).length;

  const openAdd=()=>{ setFormData({name:"",cat:"Food & Grocery",buy:"",sell:"",qty:"",low:"5",unit:"pcs",emoji:"📦"}); setEditItem(null); setShowAdd(true); };
  const openEdit=(item)=>{ setFormData({name:item.name,cat:item.cat,buy:item.buy,sell:item.sell,qty:item.qty,low:item.low||5,unit:item.unit||"pcs",emoji:item.emoji||"📦"}); setEditItem(item.id); setShowAdd(true); };

  const saveItem=()=>{
    const{name,cat,buy,sell,qty,low,unit,emoji}=formData;
    if(!name){addToast("error","Missing Name","");return;}
    if(!sell){addToast("error","Missing Price","");return;}
    if(editItem){ setItems(prev=>prev.map(i=>i.id===editItem?{...i,name,cat,buy:+buy,sell:+sell,qty:+qty,low:+low,unit,emoji}:i)); }
    else { setItems(prev=>[{id:++_id,name,cat,buy:+buy,sell:+sell,qty:+qty,low:+low||5,unit,emoji,createdAt:new Date().toISOString()},...prev]); }
    setShowAdd(false);
    addToast("success",editItem?"Item Updated":"Item Added",name);
  };

  const delItem=(id)=>{ if(!confirm("Delete this item?")) return; setItems(prev=>prev.filter(i=>i.id!==id)); addToast("warning","Deleted",""); };

  const updateQty=(id,val)=>{ setItems(prev=>prev.map(i=>i.id===id?{...i,qty:Math.max(0,parseInt(val)||0)}:i)); };

  const applyStockTake=()=>{
    let changed=0;
    setItems(prev=>prev.map(i=>{ const v=stCounts[i.id]; if(v!==undefined&&v!==""){const nq=Math.max(0,parseInt(v)||0); if(nq!==i.qty){changed++;return{...i,qty:nq};}} return i; }));
    setShowStockTake(false); setStCounts({});
    addToast("success","Stock Take Applied",`${changed} item(s) updated`);
  };

  const margin=(b,s)=>s>0?((s-b)/s*100).toFixed(0):0;
  const fd=(k)=>v=>setFormData(p=>({...p,[k]:v}));

  return (
    <div>
      {/* KPIs */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:"1rem",marginBottom:"1.2rem"}}>
        <KpiCard label="Total Products" value={items.length} delta="Active SKUs" icon="📦"/>
        <KpiCard label="Stock Cost Value" value={fmt(stockVal,cur)} delta="At buying price" icon="💰"/>
        <KpiCard label="Retail Value" value={fmt(items.reduce((a,i)=>a+i.qty*i.sell,0),cur)} delta="At selling price" icon="🏷️"/>
        <KpiCard label="Stock Alerts" value={lowCount+outCount} delta={`${outCount} out · ${lowCount} low`} icon="⚠️" variant={lowCount+outCount>0?"":"white"}/>
      </div>

      {/* Toolbar */}
      <div style={{display:"flex",gap:8,marginBottom:"1rem",flexWrap:"wrap"}}>
        <div style={{flex:1,minWidth:200,position:"relative"}}>
          <Search size={14} style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:G.sand4}}/>
          <input value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} placeholder="Search inventory..."
            style={{width:"100%",paddingLeft:32,padding:"0.6rem 0.85rem 0.6rem 32px",border:`1.5px solid ${G.sand2}`,borderRadius:9,fontSize:"0.85rem",fontFamily:"'Nunito',sans-serif",background:G.white,outline:"none",boxSizing:"border-box"}}
            onFocus={e=>e.currentTarget.style.borderColor=G.gold}
            onBlur={e=>e.currentTarget.style.borderColor=G.sand2}/>
        </div>
        <select value={catF} onChange={e=>{setCatF(e.target.value);setPage(1);}}
          style={{padding:"0.6rem 0.85rem",border:`1.5px solid ${G.sand2}`,borderRadius:9,fontSize:13,fontFamily:"'Nunito',sans-serif",background:G.white,outline:"none",cursor:"pointer"}}>
          <option value="">All Categories</option>
          {cats.map(c=><option key={c} value={c}>{c}</option>)}
        </select>
        <select value={statusF} onChange={e=>{setStatusF(e.target.value);setPage(1);}}
          style={{padding:"0.6rem 0.85rem",border:`1.5px solid ${G.sand2}`,borderRadius:9,fontSize:13,fontFamily:"'Nunito',sans-serif",background:G.white,outline:"none",cursor:"pointer"}}>
          <option value="">All Stock</option>
          <option value="ok">In Stock</option>
          <option value="low">Low Stock</option>
          <option value="out">Out of Stock</option>
        </select>
        <Btn variant="outline" size="sm" onClick={()=>setShowStockTake(true)}>📋 Stock Take</Btn>
        <Btn variant="gold" size="sm" onClick={openAdd}><Plus size={14}/> Add Item</Btn>
      </div>

      {/* Table */}
      <Card>
        <div style={{padding:"0.8rem 1.2rem",borderBottom:`1px solid ${G.sand}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{fontFamily:"'Outfit',sans-serif",fontSize:"0.92rem",fontWeight:700}}>Inventory Items</span>
          <span style={{fontSize:11,color:G.sand4}}>{filtered.length} item{filtered.length!==1?"s":""}</span>
        </div>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",minWidth:700}}>
            <thead>
              <tr style={{background:G.sand}}>
                {["Item","Category","Buy Price","Sell Price","Margin","Stock Qty","Value","Status","Actions"].map(h=>(
                  <th key={h} style={{padding:"0.6rem 0.9rem",textAlign:"left",fontSize:10,fontWeight:700,color:G.sand4,textTransform:"uppercase",letterSpacing:"0.06em",borderBottom:`1px solid ${G.sand2}`,whiteSpace:"nowrap"}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!pageItems.length
                ?<tr><td colSpan={9} style={{padding:"2.5rem",textAlign:"center",color:G.sand4,fontSize:13}}>📦 No items found</td></tr>
                :pageItems.map(item=>{
                  const m=margin(item.buy,item.sell);
                  const isLow=item.qty>0&&item.qty<=(item.low||5);
                  const isOut=item.qty===0;
                  return (
                    <tr key={item.id} onMouseEnter={e=>e.currentTarget.style.background=G.cream} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                      <td style={{padding:"0.75rem 0.9rem"}}><span style={{fontWeight:700,fontSize:13}}>{item.emoji||"📦"} {item.name}</span></td>
                      <td style={{padding:"0.75rem 0.9rem"}}><span style={{display:"inline-flex",alignItems:"center",gap:4,fontSize:12}}><span style={{width:8,height:8,borderRadius:"50%",background:CAT_COLORS[item.cat]||G.sand4,display:"inline-block"}}></span>{item.cat}</span></td>
                      <td style={{padding:"0.75rem 0.9rem",fontSize:13}}>{fmt(item.buy,cur)}</td>
                      <td style={{padding:"0.75rem 0.9rem",fontWeight:700,color:G.gold,fontSize:13}}>{fmt(item.sell,cur)}</td>
                      <td style={{padding:"0.75rem 0.9rem"}}><Badge c={m>=30?"green":m>=15?"gold":"red"}>{m}%</Badge></td>
                      <td style={{padding:"0.75rem 0.9rem"}}>
                        <input type="number" defaultValue={item.qty} min={0}
                          onChange={e=>updateQty(item.id,e.target.value)}
                          style={{width:65,padding:"3px 6px",border:`1.5px solid ${G.sand2}`,borderRadius:7,fontSize:12,fontFamily:"'Nunito',sans-serif",textAlign:"center",outline:"none"}}
                          onFocus={e=>e.currentTarget.style.borderColor=G.gold}
                          onBlur={e=>e.currentTarget.style.borderColor=G.sand2}/>
                      </td>
                      <td style={{padding:"0.75rem 0.9rem",fontSize:12,color:G.inkSoft}}>{fmt(item.qty*item.buy,cur)}</td>
                      <td style={{padding:"0.75rem 0.9rem"}}><Badge c={isOut?"red":isLow?"gold":"green"}>{isOut?"OUT":isLow?"LOW":"OK"}</Badge></td>
                      <td style={{padding:"0.75rem 0.9rem",whiteSpace:"nowrap"}}>
                        <Btn size="sm" variant="outline" onClick={()=>openEdit(item)} style={{marginRight:4}}>Edit</Btn>
                        <Btn size="sm" variant="outline" onClick={()=>delItem(item.id)} style={{color:G.red,borderColor:G.redPale,background:G.redPale}}>Del</Btn>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        {totalPages>1&&(
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0.75rem 1.2rem",borderTop:`1px solid ${G.sand}`}}>
            <span style={{fontSize:11,color:G.sand4}}>Showing {(page-1)*PAGE_SZ+1}–{Math.min(page*PAGE_SZ,filtered.length)} of {filtered.length}</span>
            <div style={{display:"flex",gap:4}}>
              {page>1&&<button onClick={()=>setPage(p=>p-1)} style={{width:30,height:30,borderRadius:7,border:`1.5px solid ${G.sand2}`,background:"white",cursor:"pointer",fontSize:12,fontWeight:700,color:G.sand4}}>‹</button>}
              {Array.from({length:Math.min(totalPages,5)},(_,i)=>Math.max(1,page-2)+i).filter(p=>p<=totalPages).map(p=>(
                <button key={p} onClick={()=>setPage(p)} style={{width:30,height:30,borderRadius:7,border:`1.5px solid ${p===page?G.gold:G.sand2}`,background:p===page?G.gold:"white",color:p===page?"white":G.sand4,cursor:"pointer",fontSize:11,fontWeight:700}}>{p}</button>
              ))}
              {page<totalPages&&<button onClick={()=>setPage(p=>p+1)} style={{width:30,height:30,borderRadius:7,border:`1.5px solid ${G.sand2}`,background:"white",cursor:"pointer",fontSize:12,fontWeight:700,color:G.sand4}}>›</button>}
            </div>
          </div>
        )}
      </Card>

      {/* Add/Edit Modal */}
      <Modal open={showAdd} onClose={()=>setShowAdd(false)} title={editItem?"Edit Item":"Add New Item"}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 1rem"}}>
          <Input label="Item Name *" value={formData.name} onChange={e=>fd("name")(e.target.value)} placeholder="e.g. Maize Flour 2kg"/>
          <div style={{display:"flex",flexDirection:"column",gap:4,marginBottom:"0.85rem"}}>
            <label style={{fontSize:11,fontWeight:700,color:G.inkSoft}}>Category *</label>
            <select value={formData.cat} onChange={e=>fd("cat")(e.target.value)}
              style={{border:`1.5px solid ${G.sand2}`,borderRadius:9,padding:"0.6rem 0.85rem",fontSize:"0.88rem",fontFamily:"'Nunito',sans-serif",background:G.cream,color:G.ink,outline:"none"}}>
              {["Food & Grocery","Beverages","Household","Electronics","Clothing","Stationery","Toiletries","Hardware","Other"].map(c=><option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <Input label="Buying Price (KES) *" value={formData.buy} onChange={e=>fd("buy")(e.target.value)} type="number" min="0" placeholder="0"/>
          <Input label="Selling Price (KES) *" value={formData.sell} onChange={e=>fd("sell")(e.target.value)} type="number" min="0" placeholder="0"/>
          <Input label="Stock Quantity *" value={formData.qty} onChange={e=>fd("qty")(e.target.value)} type="number" min="0" placeholder="0"/>
          <Input label="Low Stock Alert" value={formData.low} onChange={e=>fd("low")(e.target.value)} type="number" min="0" placeholder="5"/>
          <Input label="Unit" value={formData.unit} onChange={e=>fd("unit")(e.target.value)} placeholder="pcs, kg, ltrs"/>
          <Input label="Emoji Icon" value={formData.emoji} onChange={e=>fd("emoji")(e.target.value)} placeholder="📦"/>
        </div>
        {formData.sell&&formData.buy&&(
          <div style={{background:G.cream,borderRadius:9,padding:"8px 12px",marginBottom:"0.85rem",display:"flex",justifyContent:"space-between",fontSize:12}}>
            <span style={{color:G.sand4}}>Profit Margin:</span>
            <span style={{fontWeight:800,color:formData.sell>formData.buy?G.green:G.red}}>
              {((formData.sell-formData.buy)/formData.sell*100).toFixed(1)}% ({fmt(formData.sell-formData.buy,cur)} per unit)
            </span>
          </div>
        )}
        <div style={{display:"flex",gap:10}}>
          <Btn variant="outline" full onClick={()=>setShowAdd(false)}>Cancel</Btn>
          <Btn variant="gold" full onClick={saveItem}>{editItem?"Update Item":"Save Item"}</Btn>
        </div>
      </Modal>

      {/* Stock Take Modal */}
      <Modal open={showStockTake} onClose={()=>setShowStockTake(false)} title="📋 Stock Take — Update Quantities" maxWidth={600}>
        <p style={{fontSize:12,color:G.sand4,marginBottom:"1rem"}}>Enter the actual counted quantity for each item. Leave blank to keep unchanged.</p>
        <div style={{maxHeight:"50vh",overflowY:"auto",display:"flex",flexDirection:"column",gap:6,marginBottom:"1rem"}}>
          {items.map(item=>(
            <div key={item.id} style={{display:"flex",alignItems:"center",gap:10,padding:"6px 4px",borderBottom:`1px solid ${G.sand}`}}>
              <span style={{fontSize:16}}>{item.emoji||"📦"}</span>
              <span style={{flex:1,fontSize:13,fontWeight:700}}>{item.name}</span>
              <span style={{fontSize:11,color:G.sand4,minWidth:64}}>Current: {item.qty}</span>
              <input type="number" min="0" placeholder="Count"
                value={stCounts[item.id]||""}
                onChange={e=>setStCounts(p=>({...p,[item.id]:e.target.value}))}
                style={{width:80,padding:"4px 8px",border:`1.5px solid ${G.sand2}`,borderRadius:7,fontSize:12,outline:"none"}}
                onFocus={e=>e.currentTarget.style.borderColor=G.gold}
                onBlur={e=>e.currentTarget.style.borderColor=G.sand2}/>
            </div>
          ))}
        </div>
        <div style={{display:"flex",gap:10}}>
          <Btn variant="outline" full onClick={()=>setShowStockTake(false)}>Cancel</Btn>
          <Btn variant="gold" full onClick={applyStockTake}>Apply Stock Take</Btn>
        </div>
      </Modal>
    </div>
  );
};

/* ─────────────────────────────────────────
   EXPENSES PAGE
───────────────────────────────────────── */
const ExpensesPage=({expenses,setExpenses,settings,addToast})=>{
  const cur=settings.currency||"KES";
  const [period,setPeriod]=useState("today");
  const [page,setPage]=useState(1);
  const [form,setForm]=useState({cat:"Rent",desc:"",amount:"",date:todayStr()});
  const PAGE_SZ=20;
  const fd=k=>v=>setForm(p=>({...p,[k]:v}));

  const filtered=useMemo(()=>filterByPeriod(expenses,period,"date").sort((a,b)=>new Date(b.date)-new Date(a.date)),[expenses,period]);
  const totalExp=filtered.reduce((a,e)=>a+e.amount,0);
  const todayExp=expenses.filter(e=>(e.date||"").startsWith(todayStr())).reduce((a,e)=>a+e.amount,0);
  const monthExp=filterByPeriod(expenses,"month","date").reduce((a,e)=>a+e.amount,0);
  const catTotals=useMemo(()=>{const t={};filtered.forEach(e=>{t[e.cat]=(t[e.cat]||0)+e.amount;});return Object.entries(t).sort((a,b)=>b[1]-a[1]);  },[filtered]);
  const maxCat=catTotals[0]?.[1]||1;

  const logExpense=()=>{
    const{cat,desc,amount,date}=form;
    if(!desc){addToast("error","Missing Description","");return;}
    if(!amount||+amount<=0){addToast("error","Invalid Amount","");return;}
    if(!date){addToast("error","Missing Date","");return;}
    setExpenses(prev=>[{id:++_id,cat,desc,amount:+amount,date,createdAt:new Date().toISOString()},...prev]);
    setForm(p=>({...p,desc:"",amount:""}));
    addToast("success","Expense Logged",`${fmt(amount,cur)} — ${cat}`);
  };

  const delExp=(id)=>{ setExpenses(prev=>prev.filter(e=>e.id!==id)); addToast("warning","Deleted",""); };
  const pageItems=filtered.slice((page-1)*PAGE_SZ,page*PAGE_SZ);
  const totalPages=Math.ceil(filtered.length/PAGE_SZ);

  return (
    <div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:"1rem",marginBottom:"1.2rem"}}>
        <KpiCard label="Period Total" value={fmt(totalExp,cur)} delta={`${filtered.length} entries`} icon="💸"/>
        <KpiCard label="Today's Expenses" value={fmt(todayExp,cur)} delta="Today's costs" icon="📅"/>
        <KpiCard label="This Month" value={fmt(monthExp,cur)} delta="Running costs" icon="📆"/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:"1.2rem"}}>
        <div>
          <Card style={{marginBottom:"1.2rem"}}>
            <CardHeader title="Expense Log"
              right={<div style={{display:"flex",gap:8,alignItems:"center"}}>
                <select value={period} onChange={e=>setPeriod(e.target.value)}
                  style={{padding:"4px 8px",border:`1.5px solid ${G.sand2}`,borderRadius:8,fontSize:11,fontFamily:"'Nunito',sans-serif",outline:"none",cursor:"pointer"}}>
                  <option value="today">Today</option><option value="week">This Week</option>
                  <option value="month">This Month</option><option value="all">All Time</option>
                </select>
                <Btn size="sm" variant="outline" onClick={()=>downloadCSV("expenses.csv",["ID","Date","Category","Description","Amount"],expenses.map(e=>[e.id,e.date,e.cat,e.desc,e.amount]))}>⬇ CSV</Btn>
              </div>}/>
            <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse"}}>
                <thead>
                  <tr style={{background:G.sand}}>
                    {["Date","Category","Description","Amount",""].map(h=>(
                      <th key={h} style={{padding:"0.6rem 1rem",textAlign:"left",fontSize:10,fontWeight:700,color:G.sand4,textTransform:"uppercase",letterSpacing:"0.06em",borderBottom:`1px solid ${G.sand2}`,whiteSpace:"nowrap"}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {!pageItems.length
                    ?<tr><td colSpan={5} style={{padding:"2rem",textAlign:"center",color:G.sand4,fontSize:13}}>💸 No expenses</td></tr>
                    :pageItems.map(e=>(
                      <tr key={e.id} onMouseEnter={ev=>ev.currentTarget.style.background=G.cream} onMouseLeave={ev=>ev.currentTarget.style.background="transparent"}>
                        <td style={{padding:"0.7rem 1rem",fontSize:12,color:G.inkSoft}}>{e.date}</td>
                        <td style={{padding:"0.7rem 1rem"}}><Badge c="gold">{e.cat}</Badge></td>
                        <td style={{padding:"0.7rem 1rem",fontSize:12}}>{e.desc}</td>
                        <td style={{padding:"0.7rem 1rem",fontWeight:700,color:G.red,fontFamily:"'Outfit',sans-serif",fontSize:13}}>{fmt(e.amount,cur)}</td>
                        <td style={{padding:"0.7rem 1rem"}}><Btn size="sm" onClick={()=>delExp(e.id)} style={{background:G.redPale,color:G.red,border:"none"}}>Del</Btn></td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            {totalPages>1&&(
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0.75rem 1.2rem",borderTop:`1px solid ${G.sand}`}}>
                <span style={{fontSize:11,color:G.sand4}}>Showing {(page-1)*PAGE_SZ+1}–{Math.min(page*PAGE_SZ,filtered.length)} of {filtered.length}</span>
                <div style={{display:"flex",gap:4}}>
                  {page>1&&<button onClick={()=>setPage(p=>p-1)} style={{width:30,height:30,borderRadius:7,border:`1.5px solid ${G.sand2}`,background:"white",cursor:"pointer",fontSize:12}}>‹</button>}
                  {page<totalPages&&<button onClick={()=>setPage(p=>p+1)} style={{width:30,height:30,borderRadius:7,border:`1.5px solid ${G.sand2}`,background:"white",cursor:"pointer",fontSize:12}}>›</button>}
                </div>
              </div>
            )}
          </Card>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:"1.2rem"}}>
          <Card>
            <CardHeader title="Log an Expense"/>
            <div style={{padding:"1.2rem"}}>
              <Select label="Category" value={form.cat} onChange={e=>fd("cat")(e.target.value)}>
                {["Rent","Utilities","Transport","Salaries","Stock Purchase","Equipment","Marketing","Other"].map(c=><option key={c} value={c}>{c}</option>)}
              </Select>
              <Input label="Description" value={form.desc} onChange={e=>fd("desc")(e.target.value)} placeholder="e.g. Monthly shop rent"/>
              <Input label={`Amount (${cur})`} value={form.amount} onChange={e=>fd("amount")(e.target.value)} type="number" min="0" placeholder="0.00"/>
              <Input label="Date" value={form.date} onChange={e=>fd("date")(e.target.value)} type="date"/>
              <Btn variant="gold" full onClick={logExpense}>Log Expense</Btn>
            </div>
          </Card>
          <Card>
            <CardHeader title="By Category"/>
            <div style={{padding:"0.8rem 1.2rem",display:"flex",flexDirection:"column",gap:8}}>
              {!catTotals.length
                ?<div style={{textAlign:"center",color:G.sand4,fontSize:12,padding:"1rem 0"}}>No data</div>
                :catTotals.map(([cat,amt])=>(
                  <div key={cat}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                      <span style={{fontSize:12,fontWeight:700}}>{cat}</span>
                      <span style={{fontSize:12,fontWeight:700,color:G.red}}>{fmt(amt,cur)}</span>
                    </div>
                    <ProgBar pct={amt/maxCat*100} color={G.red}/>
                  </div>
                ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────
   ANALYTICS PAGE
───────────────────────────────────────── */
const AnalyticsPage=({items,sales,expenses,settings})=>{
  const cur=settings.currency||"KES";
  const [period,setPeriod]=useState("month");
  const fSales=useMemo(()=>filterByPeriod(sales,period),[sales,period]);
  const fExp=useMemo(()=>filterByPeriod(expenses,period,"date"),[expenses,period]);

  const totRev=fSales.reduce((a,s)=>a+s.total,0);
  const totCost=fSales.reduce((a,s)=>a+s.costTotal,0);
  const totGP=fSales.reduce((a,s)=>a+s.profit,0);
  const totExp=fExp.reduce((a,e)=>a+e.amount,0);
  const netProfit=totGP-totExp;
  const totCust=fSales.reduce((a,s)=>a+s.customers,0);
  const avgTxn=fSales.length?totRev/fSales.length:0;
  const gm=totRev>0?(totGP/totRev*100):0;

  const itemAgg=useMemo(()=>{
    const agg={};
    fSales.forEach(s=>s.items.forEach(it=>{
      if(!agg[it.name]) agg[it.name]={qty:0,rev:0,profit:0};
      agg[it.name].qty+=it.qty; agg[it.name].rev+=it.qty*it.price;
      agg[it.name].profit+=it.qty*(it.price-it.cost);
    }));
    return agg;
  },[fSales]);

  const byRev=Object.entries(itemAgg).sort((a,b)=>b[1].rev-a[1].rev);
  const byVol=Object.entries(itemAgg).sort((a,b)=>b[1].qty-a[1].qty);
  const maxRev=byRev[0]?.[1].rev||1;
  const maxVol=byVol[0]?.[1].qty||1;

  const soldIds=new Set(Object.values(itemAgg).map((_,i)=>i));
  const soldNames=new Set(Object.keys(itemAgg));
  const slowMovers=items.filter(i=>i.qty>0&&!soldNames.has(i.name));

  const byMargin=byRev.map(([name,d])=>({name,margin:d.rev>0?d.profit/d.rev*100:0,profit:d.profit})).sort((a,b)=>b.margin-a.margin);

  const pmCounts={}, pmRevs={};
  fSales.forEach(s=>{ pmCounts[s.payMethod]=(pmCounts[s.payMethod]||0)+1; pmRevs[s.payMethod]=(pmRevs[s.payMethod]||0)+s.total; });
  const pmSorted=Object.entries(pmCounts).sort((a,b)=>b[1]-a[1]);
  const maxPM=pmSorted[0]?.[1]||1;

  // 28-day heatmap
  const heatmap=useMemo(()=>Array.from({length:28},(_,i)=>{
    const d=dateStr(prevDate(27-i));
    const rev=sales.filter(s=>dateStr(s.createdAt)===d).reduce((a,s)=>a+s.total,0);
    return {d,rev,day:prevDate(27-i).getDate()};
  }),[sales]);
  const maxHeat=Math.max(...heatmap.map(b=>b.rev),1);

  const heatColor=(rev)=>{
    const p=rev/maxHeat;
    if(p===0) return G.sand;
    if(p<0.2) return "#bbf7d0";
    if(p<0.4) return "#86efac";
    if(p<0.65) return "#4ade80";
    if(p<0.85) return "#16a34a";
    return "#15803d";
  };

  const TopList=({data,maxVal,valKey,valFmt,color=G.gold})=>(
    <div style={{display:"flex",flexDirection:"column",gap:1}}>
      {!data.length?<div style={{padding:"1.5rem",textAlign:"center",color:G.sand4,fontSize:12}}>No data yet</div>
        :data.slice(0,8).map(([name,d],i)=>(
          <div key={name} style={{display:"flex",alignItems:"center",gap:10,padding:"0.5rem 0.2rem",borderBottom:i<data.slice(0,8).length-1?`1px solid ${G.sand}`:"none"}}>
            <div style={{width:22,height:22,borderRadius:6,background:i===0?G.gold:i===1?G.sand3:i===2?"#92400e":G.sand,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:800,color:i<3?"white":G.sand4,flexShrink:0}}>{i+1}</div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:12,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{name}</div>
              <ProgBar pct={d[valKey]/maxVal*100} color={color} height={4}/>
            </div>
            <div style={{fontFamily:"'Outfit',sans-serif",fontSize:12,fontWeight:800,color,flexShrink:0}}>{valFmt(d[valKey])}</div>
          </div>
        ))}
    </div>
  );

  return (
    <div>
      <div style={{display:"flex",gap:10,marginBottom:"1.2rem",flexWrap:"wrap",alignItems:"center"}}>
        {["today","week","month","all"].map(p=>(
          <button key={p} onClick={()=>setPeriod(p)}
            style={{padding:"6px 16px",borderRadius:99,fontSize:12,fontWeight:700,border:`1.5px solid ${period===p?G.gold:G.sand2}`,background:period===p?G.gold:"white",color:period===p?"white":G.inkSoft,cursor:"pointer",transition:"all 0.15s"}}>
            {{today:"Today",week:"7 Days",month:"30 Days",all:"All Time"}[p]}
          </button>
        ))}
      </div>

      {/* Insight cards */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:"1rem",marginBottom:"1.2rem"}}>
        {[["Total Revenue",fmt(totRev,cur),`${fSales.length} transactions`,G.gold],["Net Profit",fmt(netProfit,cur),`Margin: ${gm.toFixed(1)}%`,G.green],["Customers Served",totCust,`Avg ${fmt(avgTxn,cur)}/txn`,G.sky]].map(([l,v,s,c])=>(
          <div key={l} style={{background:G.ink,borderRadius:16,padding:"1.3rem 1.4rem",position:"relative",overflow:"hidden",boxShadow:"0 4px 20px rgba(0,0,0,0.12)"}}>
            <div style={{position:"absolute",top:-15,right:-15,width:80,height:80,borderRadius:"50%",background:"rgba(255,255,255,0.04)"}}/>
            <div style={{fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.07em",color:"rgba(255,255,255,0.45)",marginBottom:6}}>{l}</div>
            <div style={{fontFamily:"'Outfit',sans-serif",fontSize:"1.9rem",fontWeight:900,color:c}}>{v}</div>
            <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",marginTop:4}}>{s}</div>
          </div>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1.2rem",marginBottom:"1.2rem"}}>
        <Card><CardHeader title="🏆 Top Items by Revenue"/>
          <div style={{padding:"0.5rem 1.2rem"}}><TopList data={byRev} maxVal={maxRev} valKey="rev" valFmt={v=>fmt(v,cur)} color={G.gold}/></div>
        </Card>
        <Card><CardHeader title="📦 Top Items by Volume"/>
          <div style={{padding:"0.5rem 1.2rem"}}><TopList data={byVol} maxVal={maxVol} valKey="qty" valFmt={v=>`${v} sold`} color={G.sky}/></div>
        </Card>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1.2rem",marginBottom:"1.2rem"}}>
        <Card><CardHeader title="🐌 Slow Movers" right={<span style={{fontSize:10,color:G.sand4}}>Consider promotions</span>}/>
          <div style={{padding:"0.5rem 1.2rem"}}>
            {!slowMovers.length
              ?<div style={{padding:"1.5rem",textAlign:"center",color:G.sand4,fontSize:12}}>🚀 All items selling!</div>
              :slowMovers.slice(0,6).map((i,idx)=>(
                <div key={i.id} style={{display:"flex",alignItems:"center",gap:10,padding:"0.5rem 0",borderBottom:idx<Math.min(slowMovers.length,6)-1?`1px solid ${G.sand}`:"none"}}>
                  <span style={{fontSize:18}}>{i.emoji||"📦"}</span>
                  <div style={{flex:1}}><div style={{fontSize:12,fontWeight:700}}>{i.name}</div><div style={{fontSize:10,color:G.sand4}}>{i.qty} {i.unit||"pcs"} · {fmt(i.sell,cur)}</div></div>
                  <Badge c="red">Slow</Badge>
                </div>
              ))}
          </div>
        </Card>
        <Card><CardHeader title="💹 Profit Margins" right={<span style={{fontSize:10,color:G.sand4}}>Best margin items</span>}/>
          <div style={{padding:"0.5rem 1.2rem"}}>
            {!byMargin.length?<div style={{padding:"1.5rem",textAlign:"center",color:G.sand4,fontSize:12}}>No data</div>
              :byMargin.slice(0,6).map((d,i)=>(
                <div key={d.name} style={{display:"flex",alignItems:"center",gap:10,padding:"0.5rem 0",borderBottom:i<5?`1px solid ${G.sand}`:"none"}}>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:12,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{d.name}</div>
                    <ProgBar pct={Math.min(d.margin,100)} color={d.margin>=30?G.green:d.margin>=15?G.gold:G.red} height={4}/>
                  </div>
                  <div style={{textAlign:"right",minWidth:55}}>
                    <div style={{fontSize:12,fontWeight:700,color:d.margin>=30?G.green:d.margin>=15?G.gold:G.red}}>{d.margin.toFixed(0)}%</div>
                    <div style={{fontSize:10,color:G.sand4}}>{fmt(d.profit,cur)}</div>
                  </div>
                </div>
              ))}
          </div>
        </Card>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1.2rem"}}>
        <Card><CardHeader title="💳 Payment Methods"/>
          <div style={{padding:"0.5rem 1.2rem"}}>
            {!pmSorted.length?<div style={{padding:"1.5rem",textAlign:"center",color:G.sand4,fontSize:12}}>No data</div>
              :pmSorted.map(([pm,cnt],i)=>(
                <div key={pm} style={{display:"flex",alignItems:"center",gap:10,padding:"0.5rem 0",borderBottom:i<pmSorted.length-1?`1px solid ${G.sand}`:"none"}}>
                  <span style={{fontSize:18}}>{pmIcon(pm)}</span>
                  <div style={{flex:1}}>
                    <div style={{fontSize:12,fontWeight:700,textTransform:"capitalize"}}>{pm}</div>
                    <ProgBar pct={cnt/maxPM*100} color={G.sky}/>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontSize:12,fontWeight:700}}>{cnt} txns</div>
                    <div style={{fontSize:10,color:G.sand4}}>{fmt(pmRevs[pm],cur)}</div>
                  </div>
                </div>
              ))}
          </div>
        </Card>
        <Card><CardHeader title="📅 Revenue Heatmap (28 Days)"/>
          <div style={{padding:"1rem 1.2rem"}}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4}}>
              {heatmap.map((b,i)=>(
                <div key={i} title={`${b.d}: ${fmt(b.rev,cur)}`}
                  style={{aspectRatio:"1",borderRadius:4,background:heatColor(b.rev),display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700,color:b.rev>maxHeat*0.4?"rgba(255,255,255,0.8)":G.sand4,cursor:"default",transition:"transform 0.1s"}}
                  onMouseEnter={e=>e.currentTarget.style.transform="scale(1.2)"}
                  onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}>
                  {b.day}
                </div>
              ))}
            </div>
            <div style={{display:"flex",alignItems:"center",gap:4,marginTop:8}}>
              <span style={{fontSize:10,color:G.sand4}}>Less</span>
              {[G.sand,"#bbf7d0","#4ade80","#16a34a","#15803d"].map((c,i)=>(
                <div key={i} style={{width:12,height:12,borderRadius:2,background:c}}/>
              ))}
              <span style={{fontSize:10,color:G.sand4}}>More</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────
   REPORTS PAGE
───────────────────────────────────────── */
const ReportsPage=({items,sales,expenses,settings,onViewTxn})=>{
  const cur=settings.currency||"KES";
  const [period,setPeriod]=useState("today");
  const [page,setPage]=useState(1);
  const PAGE_SZ=20;

  const fSales=useMemo(()=>filterByPeriod(sales,period).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)),[sales,period]);
  const fExp=useMemo(()=>filterByPeriod(expenses,period,"date"),[expenses,period]);

  const totRev=fSales.reduce((a,s)=>a+s.total,0);
  const totCost=fSales.reduce((a,s)=>a+s.costTotal,0);
  const totGP=fSales.reduce((a,s)=>a+s.profit,0);
  const totExp=fExp.reduce((a,e)=>a+e.amount,0);
  const netProfit=totGP-totExp;
  const totCust=fSales.reduce((a,s)=>a+s.customers,0);

  const pageItems=fSales.slice((page-1)*PAGE_SZ,page*PAGE_SZ);
  const totalPages=Math.ceil(fSales.length/PAGE_SZ);

  const printSummary=()=>{
    const w=window.open("","_blank");
    w.document.write(`<html><head><title>Report</title><style>body{font-family:monospace;padding:20px;max-width:400px;margin:0 auto}.row{display:flex;justify-content:space-between}hr{border:1px dashed #ccc}</style></head><body>
      <h2>${settings.shopName||"My Shop"}</h2><p>${new Date().toLocaleDateString()}</p><hr>
      <div class="row"><span>Revenue:</span><span>${cur} ${totRev.toLocaleString()}</span></div>
      <div class="row"><span>Gross Profit:</span><span>${cur} ${totGP.toLocaleString()}</span></div>
      <div class="row"><span>Expenses:</span><span>${cur} ${totExp.toLocaleString()}</span></div>
      <hr><div class="row"><b><span>NET PROFIT:</span><span>${cur} ${netProfit.toLocaleString()}</span></b></div>
      <hr><div class="row"><span>Transactions:</span><span>${fSales.length}</span></div>
      <div class="row"><span>Customers:</span><span>${totCust}</span></div>
      <script>window.print();<\/script></body></html>`);
  };

  const AR=(l,v,c,bold)=>(
    <div style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:`1px solid ${G.sand}`}}>
      <span style={{fontSize:12,fontWeight:bold?800:600,color:bold?G.ink:G.sand4}}>{l}</span>
      <span style={{fontFamily:"'Outfit',sans-serif",fontWeight:bold?900:700,fontSize:bold?15:13,color:{gold:G.gold,green:G.green,red:G.red}[c]||G.ink}}>{v}</span>
    </div>
  );

  return (
    <div>
      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:"1.2rem"}}>
        <div>
          <Card>
            <CardHeader title="Sales History"
              right={<div style={{display:"flex",gap:8}}>
                <select value={period} onChange={e=>{setPeriod(e.target.value);setPage(1);}}
                  style={{padding:"4px 8px",border:`1.5px solid ${G.sand2}`,borderRadius:8,fontSize:11,fontFamily:"'Nunito',sans-serif",outline:"none",cursor:"pointer"}}>
                  <option value="today">Today</option><option value="week">This Week</option>
                  <option value="month">This Month</option><option value="all">All Time</option>
                </select>
                <Btn size="sm" variant="outline" onClick={()=>downloadCSV("sales.csv",["ID","Date","Time","Items","Customers","Payment","Total","Profit"],fSales.map(s=>[s.id,dateStr(s.createdAt),friendlyTime(s.createdAt),s.items.map(i=>i.name).join("; "),s.customers,s.payMethod,s.total,s.profit]))}>⬇ CSV</Btn>
              </div>}/>
            <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse",minWidth:600}}>
                <thead>
                  <tr style={{background:G.sand}}>
                    {["#","Time","Items","Cust.","Payment","Revenue","Profit",""].map(h=>(
                      <th key={h} style={{padding:"0.6rem 0.9rem",textAlign:"left",fontSize:10,fontWeight:700,color:G.sand4,textTransform:"uppercase",borderBottom:`1px solid ${G.sand2}`,whiteSpace:"nowrap"}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {!pageItems.length
                    ?<tr><td colSpan={8} style={{padding:"2rem",textAlign:"center",color:G.sand4,fontSize:13}}>🧾 No sales in this period</td></tr>
                    :pageItems.map(s=>(
                      <tr key={s.id} onMouseEnter={e=>e.currentTarget.style.background=G.cream} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                        <td style={{padding:"0.7rem 0.9rem",fontSize:11,color:G.sand4}}>#{s.id}</td>
                        <td style={{padding:"0.7rem 0.9rem",fontSize:11,color:G.inkSoft,whiteSpace:"nowrap"}}>{friendlyDate(s.createdAt)}<br/><span style={{color:G.sand4}}>{friendlyTime(s.createdAt)}</span></td>
                        <td style={{padding:"0.7rem 0.9rem",fontSize:11,maxWidth:140,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{s.items.map(i=>i.name).join(", ")}</td>
                        <td style={{padding:"0.7rem 0.9rem",fontSize:12,textAlign:"center"}}>{s.customers}</td>
                        <td style={{padding:"0.7rem 0.9rem"}}><Badge c="gray">{pmIcon(s.payMethod)} {s.payMethod}</Badge></td>
                        <td style={{padding:"0.7rem 0.9rem",fontFamily:"'Outfit',sans-serif",fontWeight:800,fontSize:13}}>{fmt(s.total,cur)}</td>
                        <td style={{padding:"0.7rem 0.9rem",fontFamily:"'Outfit',sans-serif",fontWeight:700,fontSize:13,color:s.profit>=0?G.green:G.red}}>{fmt(s.profit,cur)}</td>
                        <td style={{padding:"0.7rem 0.9rem"}}><Btn size="sm" variant="outline" onClick={()=>onViewTxn(s)}>View</Btn></td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            {totalPages>1&&(
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0.75rem 1.2rem",borderTop:`1px solid ${G.sand}`}}>
                <span style={{fontSize:11,color:G.sand4}}>Showing {(page-1)*PAGE_SZ+1}–{Math.min(page*PAGE_SZ,fSales.length)} of {fSales.length}</span>
                <div style={{display:"flex",gap:4}}>
                  {page>1&&<button onClick={()=>setPage(p=>p-1)} style={{width:30,height:30,borderRadius:7,border:`1.5px solid ${G.sand2}`,background:"white",cursor:"pointer",fontSize:12}}>‹</button>}
                  {page<totalPages&&<button onClick={()=>setPage(p=>p+1)} style={{width:30,height:30,borderRadius:7,border:`1.5px solid ${G.sand2}`,background:"white",cursor:"pointer",fontSize:12}}>›</button>}
                </div>
              </div>
            )}
          </Card>
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:"1.2rem"}}>
          <Card>
            <CardHeader title="🔍 Business Audit"/>
            <div style={{padding:"0.8rem 1.2rem"}}>
              {AR("Period",{today:"Today",week:"Last 7 Days",month:"Last 30 Days",all:"All Time"}[period],"")}
              {AR("Total Revenue",fmt(totRev,cur),"gold")}
              {AR("Cost of Goods",fmt(totCost,cur),"red")}
              {AR("Gross Profit",fmt(totGP,cur),"green")}
              {AR("Expenses",fmt(totExp,cur),"red")}
              {AR("NET PROFIT",fmt(netProfit,cur),netProfit>=0?"green":"red",true)}
              {AR("Gross Margin",`${totRev>0?(totGP/totRev*100).toFixed(1):0}%`,"")}
              {AR("Transactions",fSales.length,"")}
              {AR("Customers",totCust,"")}
              {AR("Avg Sale Value",fmt(fSales.length?totRev/fSales.length:0,cur),"")}
            </div>
          </Card>
          <Card>
            <CardHeader title="📤 Export Reports"/>
            <div style={{padding:"1rem",display:"flex",flexDirection:"column",gap:8}}>
              <Btn variant="outline" full size="sm" onClick={()=>downloadCSV("sales.csv",["ID","Date","Items","Customers","Payment","Total","Profit"],fSales.map(s=>[s.id,dateStr(s.createdAt),s.items.map(i=>i.name).join("; "),s.customers,s.payMethod,s.total,s.profit]))}>⬇ Sales CSV</Btn>
              <Btn variant="outline" full size="sm" onClick={()=>downloadCSV("expenses.csv",["ID","Date","Category","Description","Amount"],expenses.map(e=>[e.id,e.date,e.cat,e.desc,e.amount]))}>⬇ Expenses CSV</Btn>
              <Btn variant="outline" full size="sm" onClick={()=>downloadCSV("inventory.csv",["ID","Name","Category","Buy","Sell","Margin%","Qty","Value"],items.map(i=>[i.id,i.name,i.cat,i.buy,i.sell,((i.sell-i.buy)/i.sell*100).toFixed(1),i.qty,i.qty*i.buy]))}>⬇ Stock CSV</Btn>
              <Btn variant="gold" full size="sm" onClick={printSummary}>🖨️ Print Summary</Btn>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────
   CALCULATOR PAGE
───────────────────────────────────────── */
const CalculatorPage=({items,settings,addToast,onNavigate,cartRef})=>{
  const cur=settings.currency||"KES";
  const [mode,setMode]=useState("standard");
  const [display,setDisplay]=useState("0");
  const [expr,setExpr]=useState("");
  const [prev,setPrev]=useState(null);
  const [op,setOp]=useState(null);
  const [justEvaled,setJustEvaled]=useState(false);
  const [history,setHistory]=useState([]);
  const [restockItems,setRestockItems]=useState([]);
  const [restockForm,setRestockForm]=useState({name:"",qty:"1",price:"",quick:""});
  const [custItems,setCustItems]=useState([]);
  const [custForm,setCustForm]=useState({name:"",qty:"1",price:"",quick:""});
  const [custDisc,setCustDisc]=useState("");
  const [custDiscType,setCustDiscType]=useState("fixed");
  const [paid,setPaid]=useState("");
  const [marginCost,setMarginCost]=useState("");

  // Standard calc
  const doCalc=(a,b,o)=>{ switch(o){case"+":return+(a+b).toFixed(10);case"−":return+(a-b).toFixed(10);case"×":return+(a*b).toFixed(10);case"÷":return b!==0?+(a/b).toFixed(10):0;} return b; };
  const fmtN=(n)=>{ const x=parseFloat(n); return isNaN(x)?n:x.toLocaleString("en-KE",{maximumFractionDigits:6}); };

  const btnInput=(key)=>{
    if(key==="AC"){ setDisplay("0"); setExpr(""); setPrev(null); setOp(null); setJustEvaled(false); return; }
    if(key==="⌫"){ setDisplay(d=>d.length>1?d.slice(0,-1):"0"); return; }
    if(key==="±"){ setDisplay(d=>d.startsWith("-")?d.slice(1):(d==="0"?"0":"-"+d)); return; }
    if(key==="%"){ setDisplay(d=>String(parseFloat(d)/100)); setJustEvaled(true); return; }
    if(["+","−","×","÷"].includes(key)){
      const cur2=parseFloat(display);
      if(op&&!justEvaled){ const r=doCalc(parseFloat(prev),cur2,op); setDisplay(String(r)); setPrev(String(r)); }
      else { setPrev(display); }
      setOp(key); setExpr(fmtN(display)+" "+key); setJustEvaled(false); setDisplay("0"); return;
    }
    if(key==="="){
      if(op&&prev!==null){
        const a=parseFloat(prev),b=parseFloat(display);
        const r=doCalc(a,b,op);
        const e=`${fmtN(a)} ${op} ${fmtN(b)} =`;
        setHistory(h=>[{expr:e,result:fmtN(r),ts:new Date().toISOString()},...h].slice(0,50));
        setExpr(e); setDisplay(String(r)); setPrev(null); setOp(null); setJustEvaled(true); return;
      }
    }
    if(key==="."){
      if(!display.includes(".")) setDisplay(d=>d+"."); return;
    }
    // digit
    setDisplay(d=>{ if(justEvaled||d==="0"){ setJustEvaled(false); return key; } return (d+key).slice(0,14); });
  };

  const BtnK=({k,variant="num",span=1})=>{
    const bg={num:"rgba(255,255,255,0.04)",op:"rgba(217,119,6,0.12)",eq:G.gold,fn:"rgba(255,255,255,0.07)"}[variant];
    const tc={num:"white",op:G.goldLight,eq:"white",fn:"rgba(255,255,255,0.55)"}[variant];
    return (
      <button onClick={()=>btnInput(k)}
        style={{gridColumn:`span ${span}`,padding:"1rem 0",fontFamily:"'Outfit',sans-serif",fontSize:"1.1rem",fontWeight:700,background:bg,color:tc,border:"none",cursor:"pointer",transition:"all 0.1s",WebkitTapHighlightColor:"transparent"}}
        onMouseDown={e=>e.currentTarget.style.transform="scale(0.93)"}
        onMouseUp={e=>e.currentTarget.style.transform="scale(1)"}
        onTouchStart={e=>e.currentTarget.style.transform="scale(0.93)"}
        onTouchEnd={e=>e.currentTarget.style.transform="scale(1)"}>
        {k}
      </button>
    );
  };

  // Restock
  const addRestock=()=>{
    const{name,qty,price}=restockForm;
    if(!name||!price){addToast("warning","Missing fields","");return;}
    setRestockItems(p=>[...p,{id:++_id,name,qty:+qty||1,price:+price,total:(+qty||1)*(+price)}]);
    setRestockForm(p=>({...p,name:"",qty:"1",price:"",quick:""}));
  };
  const restockTotal=restockItems.reduce((a,i)=>a+i.total,0);
  const restockUnits=restockItems.reduce((a,i)=>a+i.qty,0);

  // Customer bill
  const addCust=()=>{
    const{name,qty,price}=custForm;
    if(!name||!price){addToast("warning","Missing fields","");return;}
    setCustItems(p=>[...p,{id:++_id,name,qty:+qty||1,price:+price,total:(+qty||1)*(+price)}]);
    setCustForm(p=>({...p,name:"",qty:"1",price:"",quick:""}));
  };
  const custSub=custItems.reduce((a,i)=>a+i.total,0);
  const custDiscAmt=custDiscType==="pct"?custSub*(parseFloat(custDisc)||0)/100:(parseFloat(custDisc)||0);
  const custTotal=Math.max(0,custSub-custDiscAmt);
  const change=paid?(parseFloat(paid)-custTotal):null;

  const marginMargins=[10,15,20,25,30,40,50];
  const mc=parseFloat(marginCost)||0;

  const calcInput=(id,placeholder,value,onChange,type="text")=>(
    <input type={type} placeholder={placeholder} value={value} onChange={e=>onChange(e.target.value)}
      style={{flex:1,background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:7,padding:"6px 8px",fontSize:12,fontFamily:"'Nunito',sans-serif",color:"white",outline:"none",minWidth:0}}
      onFocus={e=>e.currentTarget.style.borderColor=G.gold}
      onBlur={e=>e.currentTarget.style.borderColor="rgba(255,255,255,0.1)"}/>
  );

  return (
    <div style={{display:"grid",gridTemplateColumns:"360px 1fr",gap:"1.4rem",alignItems:"start"}}>
      {/* Calculator */}
      <div style={{background:G.ink,borderRadius:18,overflow:"hidden",boxShadow:"0 12px 40px rgba(0,0,0,0.2)"}}>
        {/* Mode tabs */}
        <div style={{display:"flex",borderBottom:"1px solid rgba(255,255,255,0.07)"}}>
          {[["standard","🔢 Calc"],["restock","📦 Restock"],["customer","🧾 Bill"]].map(([m,lbl])=>(
            <button key={m} onClick={()=>setMode(m)}
              style={{flex:1,padding:"9px 4px",fontSize:10,fontWeight:700,color:mode===m?G.goldLight:"rgba(255,255,255,0.4)",background:"none",border:"none",cursor:"pointer",borderBottom:`2px solid ${mode===m?G.gold:"transparent"}`,transition:"all 0.15s"}}>
              {lbl}
            </button>
          ))}
        </div>

        {/* Standard calc */}
        {mode==="standard"&&(
          <>
            <div style={{padding:"1rem 1.2rem 0.6rem",textAlign:"right",borderBottom:"1px solid rgba(255,255,255,0.06)"}}>
              <div style={{fontSize:11,color:"rgba(255,255,255,0.35)",minHeight:18,fontFamily:"'Outfit',sans-serif"}}>{expr}</div>
              <div style={{fontFamily:"'Outfit',sans-serif",fontSize:"2.3rem",fontWeight:800,color:"white",lineHeight:1.1,wordBreak:"break-all"}}>{fmtN(parseFloat(display)||0)}</div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:1,background:"rgba(255,255,255,0.04)"}}>
              <BtnK k="AC" variant="fn"/><BtnK k="±" variant="fn"/><BtnK k="%" variant="fn"/><BtnK k="÷" variant="op"/>
              <BtnK k="7"/><BtnK k="8"/><BtnK k="9"/><BtnK k="×" variant="op"/>
              <BtnK k="4"/><BtnK k="5"/><BtnK k="6"/><BtnK k="−" variant="op"/>
              <BtnK k="1"/><BtnK k="2"/><BtnK k="3"/><BtnK k="+" variant="op"/>
              <BtnK k="0" span={2}/><BtnK k="."/><BtnK k="=" variant="eq"/>
            </div>
            <div style={{display:"flex",gap:8,padding:"0.75rem"}}>
              <button onClick={()=>btnInput("⌫")} style={{flex:1,padding:"8px",background:"rgba(255,255,255,0.05)",color:"rgba(255,255,255,0.55)",border:"none",borderRadius:8,fontSize:12,fontWeight:700,cursor:"pointer"}}>⌫ Del</button>
              <button onClick={()=>{ if(display&&display!=="0"){setHistory(h=>[{expr:"Manual entry",result:fmtN(parseFloat(display)),ts:new Date().toISOString()},...h].slice(0,50));addToast("success","Saved",fmtN(parseFloat(display)));} }} style={{flex:1,padding:"8px",background:G.gold,color:"white",border:"none",borderRadius:8,fontSize:12,fontWeight:700,cursor:"pointer"}}>+ Save</button>
            </div>
          </>
        )}

        {/* Restock */}
        {mode==="restock"&&(
          <div style={{padding:"1rem"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <span style={{fontSize:10,fontWeight:700,color:"rgba(255,255,255,0.4)",textTransform:"uppercase",letterSpacing:"0.08em"}}>Restock Items</span>
              <button onClick={()=>setRestockItems([])} style={{fontSize:10,background:"none",border:"none",color:"rgba(255,255,255,0.35)",cursor:"pointer"}}>Clear All</button>
            </div>
            <select value={restockForm.quick} onChange={e=>{ const item=items.find(i=>i.id===+e.target.value); if(item){setRestockForm(p=>({...p,name:item.name,price:item.buy,quick:e.target.value}));} }}
              style={{width:"100%",marginBottom:8,background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:7,padding:"6px 8px",fontSize:12,fontFamily:"'Nunito',sans-serif",color:"white",outline:"none",cursor:"pointer"}}>
              <option value="">⚡ Quick-add from inventory...</option>
              {items.map(i=><option key={i.id} value={i.id}>{i.emoji||""} {i.name} — Buy: {fmt(i.buy,cur)}</option>)}
            </select>
            <div style={{display:"flex",gap:4,marginBottom:8}}>
              {calcInput("rn","Item name",restockForm.name,v=>setRestockForm(p=>({...p,name:v})))}
              {calcInput("rq","Qty",restockForm.qty,v=>setRestockForm(p=>({...p,qty:v})),"number")}
              {calcInput("rp","Unit cost",restockForm.price,v=>setRestockForm(p=>({...p,price:v})),"number")}
              <button onClick={addRestock} style={{background:G.gold,border:"none",borderRadius:7,color:"white",fontWeight:700,fontSize:12,padding:"6px 10px",cursor:"pointer",flexShrink:0}}>Add</button>
            </div>
            <div style={{maxHeight:180,overflowY:"auto",display:"flex",flexDirection:"column",gap:3,marginBottom:8}}>
              {!restockItems.length?<div style={{textAlign:"center",padding:"1.5rem",color:"rgba(255,255,255,0.2)",fontSize:12}}>No items yet</div>
                :restockItems.map((it,i)=>(
                  <div key={it.id} style={{display:"flex",alignItems:"center",gap:6,background:"rgba(255,255,255,0.05)",borderRadius:7,padding:"5px 8px"}}>
                    <span style={{flex:1,fontSize:11,color:"rgba(255,255,255,0.7)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{it.name}</span>
                    <span style={{fontSize:11,color:"rgba(255,255,255,0.4)",minWidth:28,textAlign:"center"}}>{it.qty}×</span>
                    <span style={{fontFamily:"'Outfit',sans-serif",fontSize:11,fontWeight:700,color:G.goldLight,minWidth:70,textAlign:"right"}}>{fmt(it.total,cur)}</span>
                    <button onClick={()=>setRestockItems(p=>p.filter((_,j)=>j!==i))} style={{background:"none",border:"none",cursor:"pointer",color:"rgba(255,255,255,0.2)",fontSize:12}}>✕</button>
                  </div>
                ))}
            </div>
            <div style={{background:"rgba(217,119,6,0.1)",borderRadius:10,padding:"10px 12px",border:"1px solid rgba(217,119,6,0.2)"}}>
              <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",textTransform:"uppercase",letterSpacing:"0.07em",marginBottom:4}}>💰 Total Restock Cost</div>
              <div style={{fontFamily:"'Outfit',sans-serif",fontSize:"1.6rem",fontWeight:900,color:G.goldLight}}>{fmt(restockTotal,cur)}</div>
              <div style={{fontSize:10,color:"rgba(255,255,255,0.35)",marginTop:3}}>{restockItems.length} lines · {restockUnits} units</div>
            </div>
            <div style={{display:"flex",gap:6,marginTop:8}}>
              <button onClick={()=>downloadCSV("restock.csv",["Item","Qty","Unit Cost","Total"],restockItems.map(i=>[i.name,i.qty,i.price,i.total]))} style={{flex:1,padding:"7px",background:"rgba(255,255,255,0.07)",color:"rgba(255,255,255,0.5)",border:"none",borderRadius:7,fontSize:11,fontWeight:700,cursor:"pointer"}}>⬇ Export</button>
            </div>
          </div>
        )}

        {/* Customer Bill */}
        {mode==="customer"&&(
          <div style={{padding:"1rem"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <span style={{fontSize:10,fontWeight:700,color:"rgba(255,255,255,0.4)",textTransform:"uppercase",letterSpacing:"0.08em"}}>Customer Items</span>
              <button onClick={()=>{setCustItems([]);setPaid("");}} style={{fontSize:10,background:"none",border:"none",color:"rgba(255,255,255,0.35)",cursor:"pointer"}}>Clear</button>
            </div>
            <select value={custForm.quick} onChange={e=>{ const item=items.find(i=>i.id===+e.target.value); if(item){setCustForm(p=>({...p,name:item.name,price:item.sell,quick:e.target.value}));} }}
              style={{width:"100%",marginBottom:8,background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:7,padding:"6px 8px",fontSize:12,fontFamily:"'Nunito',sans-serif",color:"white",outline:"none",cursor:"pointer"}}>
              <option value="">⚡ Quick-add from inventory...</option>
              {items.map(i=><option key={i.id} value={i.id}>{i.emoji||""} {i.name} — {fmt(i.sell,cur)}</option>)}
            </select>
            <div style={{display:"flex",gap:4,marginBottom:8}}>
              {calcInput("cn","Item",custForm.name,v=>setCustForm(p=>({...p,name:v})))}
              {calcInput("cq","Qty",custForm.qty,v=>setCustForm(p=>({...p,qty:v})),"number")}
              {calcInput("cp","Price",custForm.price,v=>setCustForm(p=>({...p,price:v})),"number")}
              <button onClick={addCust} style={{background:G.gold,border:"none",borderRadius:7,color:"white",fontWeight:700,fontSize:12,padding:"6px 10px",cursor:"pointer",flexShrink:0}}>Add</button>
            </div>
            <div style={{maxHeight:150,overflowY:"auto",display:"flex",flexDirection:"column",gap:3,marginBottom:8}}>
              {!custItems.length?<div style={{textAlign:"center",padding:"1rem",color:"rgba(255,255,255,0.2)",fontSize:12}}>Add items to bill</div>
                :custItems.map((it,i)=>(
                  <div key={it.id} style={{display:"flex",alignItems:"center",gap:6,background:"rgba(255,255,255,0.05)",borderRadius:7,padding:"5px 8px"}}>
                    <span style={{flex:1,fontSize:11,color:"rgba(255,255,255,0.7)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{it.name}</span>
                    <span style={{fontSize:11,color:"rgba(255,255,255,0.4)"}}>{it.qty}×</span>
                    <span style={{fontFamily:"'Outfit',sans-serif",fontSize:11,fontWeight:700,color:G.goldLight,minWidth:70,textAlign:"right"}}>{fmt(it.total,cur)}</span>
                    <button onClick={()=>setCustItems(p=>p.filter((_,j)=>j!==i))} style={{background:"none",border:"none",cursor:"pointer",color:"rgba(255,255,255,0.2)",fontSize:12}}>✕</button>
                  </div>
                ))}
            </div>
            {/* Discount */}
            <div style={{display:"flex",gap:6,marginBottom:8,alignItems:"center"}}>
              <span style={{fontSize:11,color:"rgba(255,255,255,0.35)",whiteSpace:"nowrap"}}>Discount:</span>
              {calcInput("cd","0",custDisc,setCustDisc,"number")}
              <select value={custDiscType} onChange={e=>setCustDiscType(e.target.value)}
                style={{background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:7,padding:"6px 6px",fontSize:11,color:"white",outline:"none",cursor:"pointer"}}>
                <option value="fixed">{cur}</option><option value="pct">%</option>
              </select>
            </div>
            <div style={{background:"rgba(217,119,6,0.1)",borderRadius:10,padding:"10px 12px",border:"1px solid rgba(217,119,6,0.2)",marginBottom:8}}>
              <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",marginBottom:3}}>🧾 Customer Total</div>
              <div style={{fontFamily:"'Outfit',sans-serif",fontSize:"1.5rem",fontWeight:900,color:G.goldLight}}>{fmt(custTotal,cur)}</div>
              <div style={{fontSize:10,color:"rgba(255,255,255,0.35)",marginTop:2}}>{custItems.length} items{custDiscAmt>0?` · Discount: ${fmt(custDiscAmt,cur)}`:""}</div>
            </div>
            {/* Change calc */}
            <div style={{background:"rgba(16,163,74,0.1)",borderRadius:10,padding:"10px 12px",border:"1px solid rgba(16,163,74,0.2)"}}>
              <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",marginBottom:6}}>💵 Change Calculator</div>
              {calcInput("pd","Cash given by customer",paid,setPaid,"number")}
              <div style={{fontFamily:"'Outfit',sans-serif",fontSize:"1.4rem",fontWeight:900,marginTop:6,color:change===null?"rgba(255,255,255,0.3)":change>=0?"#4ade80":"#f87171"}}>
                {change===null?"—":change>=0?fmt(change,cur)+` change`:fmt(Math.abs(change),cur)+" SHORT"}
              </div>
              {change!==null&&change<0&&<div style={{fontSize:10,color:"rgba(255,255,255,0.4)"}}>Customer needs to pay more</div>}
            </div>
          </div>
        )}
      </div>

      {/* Right panel */}
      <div style={{display:"flex",flexDirection:"column",gap:"1.2rem"}}>
        {/* History */}
        <Card>
          <CardHeader title="📜 Calculation History" right={<Btn size="sm" variant="outline" onClick={()=>setHistory([])}>Clear</Btn>}/>
          <div style={{maxHeight:250,overflowY:"auto"}}>
            {!history.length
              ?<div style={{padding:"2rem",textAlign:"center",color:G.sand4,fontSize:12}}>📋 No calculations yet</div>
              :history.slice(0,30).map((h,i)=>(
                <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",padding:"0.6rem 1.2rem",borderBottom:`1px solid ${G.sand}`,cursor:"pointer"}}
                  onMouseEnter={e=>e.currentTarget.style.background=G.cream}
                  onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <div>
                    <div style={{fontSize:11,color:G.sand4}}>{h.expr}</div>
                    <div style={{fontSize:10,color:G.sand3}}>{friendlyTime(h.ts)}</div>
                  </div>
                  <div style={{fontFamily:"'Outfit',sans-serif",fontWeight:800,fontSize:14,color:G.ink}}>{h.result}</div>
                </div>
              ))}
          </div>
        </Card>

        {/* Quick tips */}
        <Card>
          <CardHeader title="💡 How to Use"/>
          <div style={{padding:"1rem 1.2rem",display:"flex",flexDirection:"column",gap:12}}>
            {[["🔢","Standard","Full calculator for quick maths — prices, change, percentages."],["📦","Restock","Add items with unit cost × quantity. See total needed for restocking."],["🧾","Customer Bill","Build customer basket, apply discount, then calculate change instantly."]].map(([ic,t,d])=>(
              <div key={t} style={{display:"flex",gap:10}}>
                <span style={{fontSize:20}}>{ic}</span>
                <div><div style={{fontSize:12,fontWeight:700}}>{t}</div><div style={{fontSize:11,color:G.sand4}}>{d}</div></div>
              </div>
            ))}
          </div>
        </Card>

        {/* Margin reference */}
        <Card>
          <CardHeader title="📐 Margin Reference"/>
          <div style={{padding:"1rem 1.2rem"}}>
            <div style={{fontSize:11,color:G.sand4,marginBottom:8}}>Enter cost price → see suggested selling prices</div>
            <Input placeholder="Cost price" value={marginCost} onChange={e=>setMarginCost(e.target.value)} type="number"/>
            {mc>0&&(
              <div style={{display:"flex",flexDirection:"column",gap:4}}>
                {marginMargins.map(m=>{
                  const sellP=mc/(1-m/100); const prof=sellP-mc;
                  return (
                    <div key={m} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"5px 0",borderBottom:`1px solid ${G.sand}`}}>
                      <Badge c={m>=30?"green":m>=20?"gold":"red"}>{m}% margin</Badge>
                      <div style={{textAlign:"right"}}>
                        <div style={{fontFamily:"'Outfit',sans-serif",fontWeight:800,fontSize:13}}>{fmt(Math.ceil(sellP),cur)}</div>
                        <div style={{fontSize:10,color:G.sand4}}>+{fmt(Math.round(prof),cur)} profit</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────
   SETTINGS MODAL
───────────────────────────────────────── */
const SettingsModal=({open,onClose,settings,onSave})=>{
  const [form,setForm]=useState({...settings});
  useEffect(()=>{ if(open) setForm({...settings}); },[open,settings]);
  const fd=k=>v=>setForm(p=>({...p,[k]:v}));
  return (
    <Modal open={open} onClose={onClose} title="⚙️ Shop Settings">
      <Input label="Shop Name" value={form.shopName||""} onChange={e=>fd("shopName")(e.target.value)} placeholder="My Shop"/>
      <Input label="Owner Name" value={form.ownerName||""} onChange={e=>fd("ownerName")(e.target.value)} placeholder="Owner name"/>
      <Input label="Location / Address" value={form.location||""} onChange={e=>fd("location")(e.target.value)} placeholder="Nairobi, Kenya"/>
      <Select label="Currency" value={form.currency||"KES"} onChange={e=>fd("currency")(e.target.value)}>
        <option value="KES">KES — Kenyan Shilling</option>
        <option value="UGX">UGX — Ugandan Shilling</option>
        <option value="TZS">TZS — Tanzanian Shilling</option>
        <option value="NGN">NGN — Nigerian Naira</option>
        <option value="GHS">GHS — Ghanaian Cedi</option>
        <option value="ZAR">ZAR — South African Rand</option>
        <option value="ETB">ETB — Ethiopian Birr</option>
        <option value="USD">USD — US Dollar</option>
      </Select>
      <Input label="VAT / Tax Rate (%)" value={form.vat||""} onChange={e=>fd("vat")(e.target.value)} type="number" min="0" max="100" placeholder="0"/>
      <div style={{display:"flex",gap:10,marginTop:4}}>
        <Btn variant="outline" full onClick={onClose}>Cancel</Btn>
        <Btn variant="gold" full onClick={()=>{onSave(form);onClose();}}>Save Settings</Btn>
      </div>
    </Modal>
  );
};

/* ─────────────────────────────────────────
   FLOATING CALCULATOR WIDGET
───────────────────────────────────────── */
const FloatingCalc=({open,onToggle,items,settings})=>{
  const cur=settings.currency||"KES";
  const [mode,setMode]=useState("standard");
  const [display,setDisplay]=useState("0");
  const [prev,setPrev]=useState(null);
  const [op,setOp]=useState(null);
  const [justEvaled,setJustEvaled]=useState(false);
  const [restockItems,setRestockItems]=useState([]);
  const [custItems,setCustItems]=useState([]);
  const [paid,setPaid]=useState("");
  const [rf,setRf]=useState({name:"",qty:"1",price:""});
  const [cf,setCf]=useState({name:"",qty:"1",price:""});

  const doCalc=(a,b,o)=>{ switch(o){case"+":return+(a+b).toFixed(10);case"−":return+(a-b).toFixed(10);case"×":return+(a*b).toFixed(10);case"÷":return b!==0?+(a/b).toFixed(10):0;} return b; };
  const fN=n=>{ const x=parseFloat(n); return isNaN(x)?n:x.toLocaleString("en-KE",{maximumFractionDigits:4}); };

  const inp=(key)=>{
    if(key==="AC"){ setDisplay("0");setPrev(null);setOp(null);setJustEvaled(false);return; }
    if(key==="⌫"){ setDisplay(d=>d.length>1?d.slice(0,-1):"0");return; }
    if(key==="%"){ setDisplay(d=>String(parseFloat(d)/100));setJustEvaled(true);return; }
    if(["+","−","×","÷"].includes(key)){
      if(op&&!justEvaled){setDisplay(String(doCalc(parseFloat(prev),parseFloat(display),op)));setPrev(String(doCalc(parseFloat(prev),parseFloat(display),op)));}
      else setPrev(display);
      setOp(key);setJustEvaled(false);setDisplay("0");return;
    }
    if(key==="="){
      if(op&&prev!==null){const r=doCalc(parseFloat(prev),parseFloat(display),op);setDisplay(String(r));setPrev(null);setOp(null);setJustEvaled(true);}
      return;
    }
    if(key==="."){if(!display.includes(".")) setDisplay(d=>d+".");return;}
    setDisplay(d=>{ if(justEvaled||d==="0"){setJustEvaled(false);return key;} return (d+key).slice(0,12); });
  };

  const WBtn=({k,v="n"})=>{
    const bg={n:"rgba(255,255,255,0.04)",o:"rgba(217,119,6,0.12)",e:G.gold,f:"rgba(255,255,255,0.07)"}[v];
    const tc={n:"white",o:G.goldLight,e:"white",f:"rgba(255,255,255,0.55)"}[v];
    return <button onClick={()=>inp(k)} style={{padding:"0.9rem 0",fontFamily:"'Outfit',sans-serif",fontSize:"1rem",fontWeight:700,background:bg,color:tc,border:"none",cursor:"pointer",transition:"transform 0.1s",WebkitTapHighlightColor:"transparent"}}
      onMouseDown={e=>e.currentTarget.style.transform="scale(0.9)"} onMouseUp={e=>e.currentTarget.style.transform="scale(1)"}>{k}</button>;
  };

  const restockTotal=restockItems.reduce((a,i)=>a+i.total,0);
  const custTotal=custItems.reduce((a,i)=>a+i.total,0);
  const change=paid?(parseFloat(paid)-custTotal):null;

  const calcIn=(ph,val,set,type="text")=>(
    <input type={type} placeholder={ph} value={val} onChange={e=>set(e.target.value)}
      style={{flex:1,background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:6,padding:"5px 7px",fontSize:11,color:"white",outline:"none",minWidth:0,fontFamily:"'Nunito',sans-serif"}}/>
  );

  if(!open) return null;

  return (
    <div style={{position:"fixed",bottom:"5rem",left:260,zIndex:91,width:320,background:G.ink,borderRadius:18,boxShadow:"0 20px 60px rgba(0,0,0,0.35)",overflow:"hidden",animation:"calcPop 0.22s ease"}}>
      {/* Mode tabs */}
      <div style={{display:"flex",borderBottom:"1px solid rgba(255,255,255,0.07)"}}>
        {[["standard","🔢"],["restock","📦"],["customer","🧾"]].map(([m,ic])=>(
          <button key={m} onClick={()=>setMode(m)}
            style={{flex:1,padding:"8px 4px",fontSize:10,fontWeight:700,color:mode===m?G.goldLight:"rgba(255,255,255,0.35)",background:"none",border:"none",cursor:"pointer",borderBottom:`2px solid ${mode===m?G.gold:"transparent"}`}}>
            {ic} {m==="standard"?"Calc":m==="restock"?"Restock":"Bill"}
          </button>
        ))}
      </div>

      {mode==="standard"&&(
        <>
          <div style={{padding:"0.8rem 1rem 0.5rem",textAlign:"right",borderBottom:"1px solid rgba(255,255,255,0.06)"}}>
            <div style={{fontSize:"2rem",fontFamily:"'Outfit',sans-serif",fontWeight:800,color:"white",wordBreak:"break-all"}}>{fN(parseFloat(display)||0)}</div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:1,background:"rgba(255,255,255,0.04)"}}>
            <WBtn k="AC" v="f"/><WBtn k="⌫" v="f"/><WBtn k="%" v="f"/><WBtn k="÷" v="o"/>
            <WBtn k="7"/><WBtn k="8"/><WBtn k="9"/><WBtn k="×" v="o"/>
            <WBtn k="4"/><WBtn k="5"/><WBtn k="6"/><WBtn k="−" v="o"/>
            <WBtn k="1"/><WBtn k="2"/><WBtn k="3"/><WBtn k="+" v="o"/>
            <button onClick={()=>inp("0")} style={{gridColumn:"span 2",padding:"0.9rem",fontFamily:"'Outfit',sans-serif",fontSize:"1rem",fontWeight:700,background:"rgba(255,255,255,0.04)",color:"white",border:"none",cursor:"pointer"}}>0</button>
            <WBtn k="."/><WBtn k="=" v="e"/>
          </div>
        </>
      )}

      {mode==="restock"&&(
        <div style={{padding:"0.8rem"}}>
          <div style={{display:"flex",gap:4,marginBottom:6}}>
            {calcIn("Item name",rf.name,v=>setRf(p=>({...p,name:v})))}
            {calcIn("Qty",rf.qty,v=>setRf(p=>({...p,qty:v})),"number")}
            {calcIn("Cost",rf.price,v=>setRf(p=>({...p,price:v})),"number")}
            <button onClick={()=>{ if(!rf.name||!rf.price)return; setRestockItems(p=>[...p,{id:++_id,name:rf.name,qty:+rf.qty||1,price:+rf.price,total:(+rf.qty||1)*(+rf.price)}]); setRf(p=>({...p,name:"",price:"",qty:"1"})); }}
              style={{background:G.gold,border:"none",borderRadius:6,color:"white",fontSize:11,fontWeight:700,padding:"5px 8px",cursor:"pointer",flexShrink:0}}>+</button>
          </div>
          <div style={{maxHeight:130,overflowY:"auto",marginBottom:6}}>
            {!restockItems.length?<div style={{textAlign:"center",padding:"1rem",color:"rgba(255,255,255,0.2)",fontSize:11}}>Add items above</div>
              :restockItems.map((it,i)=>(
                <div key={it.id} style={{display:"flex",gap:5,padding:"4px 2px",borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
                  <span style={{flex:1,fontSize:11,color:"rgba(255,255,255,0.6)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{it.name}</span>
                  <span style={{fontSize:11,color:"rgba(255,255,255,0.4)"}}>{it.qty}×</span>
                  <span style={{fontFamily:"'Outfit',sans-serif",fontSize:11,fontWeight:700,color:G.goldLight}}>{fmt(it.total,cur)}</span>
                  <button onClick={()=>setRestockItems(p=>p.filter((_,j)=>j!==i))} style={{background:"none",border:"none",cursor:"pointer",color:"rgba(255,255,255,0.2)",fontSize:11}}>✕</button>
                </div>
              ))}
          </div>
          <div style={{background:"rgba(217,119,6,0.1)",borderRadius:8,padding:"8px 10px",border:"1px solid rgba(217,119,6,0.2)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontSize:10,color:"rgba(255,255,255,0.4)"}}>Total Cost:</span>
            <span style={{fontFamily:"'Outfit',sans-serif",fontWeight:900,fontSize:"1.1rem",color:G.goldLight}}>{fmt(restockTotal,cur)}</span>
          </div>
        </div>
      )}

      {mode==="customer"&&(
        <div style={{padding:"0.8rem"}}>
          <div style={{display:"flex",gap:4,marginBottom:6}}>
            {calcIn("Item",cf.name,v=>setCf(p=>({...p,name:v})))}
            {calcIn("Qty",cf.qty,v=>setCf(p=>({...p,qty:v})),"number")}
            {calcIn("Price",cf.price,v=>setCf(p=>({...p,price:v})),"number")}
            <button onClick={()=>{ if(!cf.name||!cf.price)return; setCustItems(p=>[...p,{id:++_id,name:cf.name,qty:+cf.qty||1,price:+cf.price,total:(+cf.qty||1)*(+cf.price)}]); setCf(p=>({...p,name:"",price:"",qty:"1"})); }}
              style={{background:G.gold,border:"none",borderRadius:6,color:"white",fontSize:11,fontWeight:700,padding:"5px 8px",cursor:"pointer",flexShrink:0}}>+</button>
          </div>
          <div style={{maxHeight:110,overflowY:"auto",marginBottom:6}}>
            {!custItems.length?<div style={{textAlign:"center",padding:"1rem",color:"rgba(255,255,255,0.2)",fontSize:11}}>Add items to bill</div>
              :custItems.map((it,i)=>(
                <div key={it.id} style={{display:"flex",gap:5,padding:"4px 2px",borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
                  <span style={{flex:1,fontSize:11,color:"rgba(255,255,255,0.6)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{it.name}</span>
                  <span style={{fontFamily:"'Outfit',sans-serif",fontSize:11,fontWeight:700,color:G.goldLight}}>{fmt(it.total,cur)}</span>
                  <button onClick={()=>setCustItems(p=>p.filter((_,j)=>j!==i))} style={{background:"none",border:"none",cursor:"pointer",color:"rgba(255,255,255,0.2)",fontSize:11}}>✕</button>
                </div>
              ))}
          </div>
          <div style={{background:"rgba(217,119,6,0.1)",borderRadius:8,padding:"8px 10px",border:"1px solid rgba(217,119,6,0.2)",marginBottom:6,display:"flex",justifyContent:"space-between"}}>
            <span style={{fontSize:10,color:"rgba(255,255,255,0.4)"}}>Bill:</span>
            <span style={{fontFamily:"'Outfit',sans-serif",fontWeight:900,fontSize:"1rem",color:G.goldLight}}>{fmt(custTotal,cur)}</span>
          </div>
          <div style={{display:"flex",gap:6,alignItems:"center",marginBottom:6}}>
            <span style={{fontSize:10,color:"rgba(255,255,255,0.35)",whiteSpace:"nowrap"}}>Cash:</span>
            {calcIn("Amount given",paid,setPaid,"number")}
          </div>
          <div style={{background:"rgba(16,163,74,0.1)",borderRadius:8,padding:"8px 10px",border:"1px solid rgba(16,163,74,0.2)",display:"flex",justifyContent:"space-between"}}>
            <span style={{fontSize:10,color:"rgba(255,255,255,0.35)"}}>Change:</span>
            <span style={{fontFamily:"'Outfit',sans-serif",fontWeight:900,fontSize:"1rem",color:change===null?"rgba(255,255,255,0.3)":change>=0?"#4ade80":"#f87171"}}>
              {change===null?"—":change>=0?fmt(change,cur):fmt(Math.abs(change),cur)+" SHORT"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

/* ─────────────────────────────────────────
   TRANSACTION VIEW MODAL
───────────────────────────────────────── */
const TxnModal=({txn,onClose,settings})=>{
  const cur=settings.currency||"KES";
  const shop=settings.shopName||"My Shop";
  if(!txn) return null;
  const text=`${shop}\n${"─".repeat(24)}\nDate: ${friendlyDate(txn.createdAt)} ${friendlyTime(txn.createdAt)}\nTXN #: ${txn.id}\n${"─".repeat(24)}\n${txn.items.map(it=>`${it.name}\n  ${it.qty} × ${fmt(it.price,cur)} = ${fmt(it.qty*it.price,cur)}`).join("\n")}\n${"─".repeat(24)}\n${txn.discount>0?`Discount:  ${fmt(txn.discount,cur)}\n":""}TOTAL:     ${fmt(txn.total,cur)}\nPayment:   ${txn.payMethod.toUpperCase()}\nCustomers: ${txn.customers}\nProfit:    ${fmt(txn.profit,cur)}\n${"─".repeat(24)}\nThank you!`;
  return (
    <Modal open={!!txn} onClose={onClose} title={`Transaction #${txn.id}`}>
      <pre style={{fontFamily:"'Courier New',monospace",fontSize:12,background:G.cream,borderRadius:10,padding:"1rem",border:`1px dashed ${G.sand2}`,whiteSpace:"pre-wrap",lineHeight:1.7}}>{text}</pre>
      <div style={{display:"flex",gap:10,marginTop:"1rem"}}>
        <Btn variant="outline" full onClick={onClose}>Close</Btn>
        <Btn variant="gold" full onClick={()=>window.print()}>🖨️ Print</Btn>
      </div>
    </Modal>
  );
};

/* ─────────────────────────────────────────
   MAIN APP
───────────────────────────────────────── */
export default function App() {
  const seedItems=useMemo(()=>genSeedItems(),[]);
  const [items,setItems]=useState(()=>genSeedItems());
  const [sales,setSales]=useState(()=>genSeedSales(items));
  const [expenses,setExpenses]=useState(()=>genSeedExpenses());
  const [settings,setSettings]=useState({shopName:"My Shop",ownerName:"",location:"Nairobi, Kenya",currency:"KES",vat:0});
  const [page,setPage]=useState("dashboard");
  const [toasts,setToasts]=useState([]);
  const [showSettings,setShowSettings]=useState(false);
  const [showCalc,setShowCalc]=useState(false);
  const [sidebarOpen,setSidebarOpen]=useState(false);
  const [viewTxn,setViewTxn]=useState(null);
  const [now,setNow]=useState(new Date());

  useEffect(()=>{
    const t=setInterval(()=>setNow(new Date()),1000);
    return ()=>clearInterval(t);
  },[]);

  const addToast=useCallback((type,title,msg="")=>{
    const id=++_id;
    setToasts(p=>[...p,{id,type,title,msg}]);
    setTimeout(()=>setToasts(p=>p.filter(t=>t.id!==id)),3500);
  },[]);

  const lowCount=items.filter(i=>i.qty<=(i.low||5)).length;
  const days=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const months=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  const NAV=[
    {id:"dashboard",icon:"📊",label:"Dashboard"},
    {id:"sales",icon:"🛒",label:"Record Sale"},
    {id:"stock",icon:"📦",label:"Inventory",badge:lowCount},
    {id:"expenses",icon:"💸",label:"Expenses"},
    {id:"analytics",icon:"📈",label:"Analytics"},
    {id:"reports",icon:"📋",label:"Reports & Audit"},
    {id:"calculator",icon:"🧮",label:"Calculator"},
  ];

  const PAGE_TITLES={
    dashboard:["Dashboard","Today's overview"],
    sales:["Record Sale","Add items and complete transaction"],
    stock:["Inventory","Manage your stock"],
    expenses:["Expenses","Track running costs"],
    analytics:["Analytics","Data-driven insights"],
    reports:["Reports & Audit","Full business audit trail"],
    calculator:["Calculator","Standard · Restock · Customer Bill"],
  };

  const [ptitle,psubtitle]=PAGE_TITLES[page]||["",""];

  const SidebarContent=(
    <>
      <div style={{padding:"1.3rem 1.2rem 0.8rem",borderBottom:"1px solid rgba(255,255,255,0.07)"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:38,height:38,borderRadius:10,background:G.gold,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.3rem",flexShrink:0}}>🏪</div>
          <div>
            <div style={{fontFamily:"'Outfit',sans-serif",fontSize:"1.2rem",fontWeight:800,color:"white",lineHeight:1}}>Duka Pro</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.3)",marginTop:2,letterSpacing:"0.04em"}}>Smart Retail · Built for Africa</div>
          </div>
        </div>
      </div>
      <div style={{padding:"0.65rem 1.2rem",borderBottom:"1px solid rgba(255,255,255,0.07)",marginBottom:"0.3rem"}}>
        <div style={{fontSize:9,fontWeight:700,color:"rgba(255,255,255,0.35)",textTransform:"uppercase",letterSpacing:"0.07em"}}>Your Shop</div>
        <div onClick={()=>setShowSettings(true)} style={{fontSize:13,color:"white",fontWeight:600,marginTop:3,cursor:"pointer",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}
          onMouseEnter={e=>e.currentTarget.style.color=G.goldLight} onMouseLeave={e=>e.currentTarget.style.color="white"}>
          {settings.shopName}
        </div>
      </div>
      <nav style={{flex:1,padding:"0.3rem 0.7rem",overflowY:"auto"}}>
        <div style={{fontSize:9,fontWeight:700,color:"rgba(255,255,255,0.25)",textTransform:"uppercase",letterSpacing:"0.1em",padding:"0.6rem 0.5rem 0.3rem"}}>Main</div>
        {NAV.slice(0,4).map(n=>(
          <button key={n.id} onClick={()=>{setPage(n.id);setSidebarOpen(false);}}
            style={{display:"flex",alignItems:"center",gap:10,padding:"0.6rem 0.75rem",borderRadius:9,fontSize:13,fontWeight:600,cursor:"pointer",width:"100%",textAlign:"left",border:"none",marginBottom:2,background:page===n.id?G.gold:"none",color:page===n.id?"white":"rgba(255,255,255,0.5)",transition:"all 0.15s",position:"relative"}}
            onMouseEnter={e=>{ if(page!==n.id){e.currentTarget.style.background="rgba(255,255,255,0.07)";e.currentTarget.style.color="white";} }}
            onMouseLeave={e=>{ if(page!==n.id){e.currentTarget.style.background="none";e.currentTarget.style.color="rgba(255,255,255,0.5)";} }}>
            <span style={{fontSize:"1.05rem",width:22,textAlign:"center",flexShrink:0}}>{n.icon}</span>
            {n.label}
            {n.badge>0&&<span style={{marginLeft:"auto",background:G.red,color:"white",fontSize:9,padding:"1px 6px",borderRadius:99,fontWeight:700}}>{n.badge}</span>}
          </button>
        ))}
        <div style={{fontSize:9,fontWeight:700,color:"rgba(255,255,255,0.25)",textTransform:"uppercase",letterSpacing:"0.1em",padding:"0.6rem 0.5rem 0.3rem",marginTop:4}}>Insights</div>
        {NAV.slice(4,6).map(n=>(
          <button key={n.id} onClick={()=>{setPage(n.id);setSidebarOpen(false);}}
            style={{display:"flex",alignItems:"center",gap:10,padding:"0.6rem 0.75rem",borderRadius:9,fontSize:13,fontWeight:600,cursor:"pointer",width:"100%",textAlign:"left",border:"none",marginBottom:2,background:page===n.id?G.gold:"none",color:page===n.id?"white":"rgba(255,255,255,0.5)",transition:"all 0.15s"}}
            onMouseEnter={e=>{ if(page!==n.id){e.currentTarget.style.background="rgba(255,255,255,0.07)";e.currentTarget.style.color="white";} }}
            onMouseLeave={e=>{ if(page!==n.id){e.currentTarget.style.background="none";e.currentTarget.style.color="rgba(255,255,255,0.5)";} }}>
            <span style={{fontSize:"1.05rem",width:22,textAlign:"center",flexShrink:0}}>{n.icon}</span>{n.label}
          </button>
        ))}
        <div style={{fontSize:9,fontWeight:700,color:"rgba(255,255,255,0.25)",textTransform:"uppercase",letterSpacing:"0.1em",padding:"0.6rem 0.5rem 0.3rem",marginTop:4}}>Tools</div>
        {NAV.slice(6).map(n=>(
          <button key={n.id} onClick={()=>{setPage(n.id);setSidebarOpen(false);}}
            style={{display:"flex",alignItems:"center",gap:10,padding:"0.6rem 0.75rem",borderRadius:9,fontSize:13,fontWeight:600,cursor:"pointer",width:"100%",textAlign:"left",border:"none",marginBottom:2,background:page===n.id?G.gold:"none",color:page===n.id?"white":"rgba(255,255,255,0.5)",transition:"all 0.15s"}}
            onMouseEnter={e=>{ if(page!==n.id){e.currentTarget.style.background="rgba(255,255,255,0.07)";e.currentTarget.style.color="white";} }}
            onMouseLeave={e=>{ if(page!==n.id){e.currentTarget.style.background="none";e.currentTarget.style.color="rgba(255,255,255,0.5)";} }}>
            <span style={{fontSize:"1.05rem",width:22,textAlign:"center",flexShrink:0}}>{n.icon}</span>{n.label}
          </button>
        ))}
        <div style={{fontSize:9,fontWeight:700,color:"rgba(255,255,255,0.25)",textTransform:"uppercase",letterSpacing:"0.1em",padding:"0.6rem 0.5rem 0.3rem",marginTop:4}}>Setup</div>
        <button onClick={()=>{setShowSettings(true);setSidebarOpen(false);}}
          style={{display:"flex",alignItems:"center",gap:10,padding:"0.6rem 0.75rem",borderRadius:9,fontSize:13,fontWeight:600,cursor:"pointer",width:"100%",textAlign:"left",border:"none",background:"none",color:"rgba(255,255,255,0.5)",transition:"all 0.15s"}}
          onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.07)";e.currentTarget.style.color="white";}}
          onMouseLeave={e=>{e.currentTarget.style.background="none";e.currentTarget.style.color="rgba(255,255,255,0.5)";}}>
          <span style={{fontSize:"1.05rem",width:22,textAlign:"center"}}>⚙️</span>Settings
        </button>
      </nav>
      <div style={{padding:"0.9rem 1.2rem",borderTop:"1px solid rgba(255,255,255,0.07)"}}>
        <div style={{fontSize:10,color:"rgba(255,255,255,0.25)"}}>{days[now.getDay()]}, {now.getDate()} {months[now.getMonth()]} {now.getFullYear()}</div>
        <div style={{fontFamily:"'Outfit',sans-serif",fontSize:"1.05rem",fontWeight:700,color:"rgba(255,255,255,0.65)"}}>{now.toLocaleTimeString("en-KE",{hour:"2-digit",minute:"2-digit"})}</div>
      </div>
    </>
  );

  return (
    <div style={{fontFamily:"'Nunito',sans-serif",background:G.sand,minHeight:"100vh",display:"flex"}}>
      <style>{`
        ${FONTS}
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:4px;height:4px}
        ::-webkit-scrollbar-thumb{background:${G.sand3};border-radius:99px}
        @keyframes toastIn{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:none}}
        @keyframes modalIn{from{opacity:0;transform:scale(0.94) translateY(10px)}to{opacity:1;transform:none}}
        @keyframes calcPop{from{opacity:0;transform:scale(0.88) translateY(12px)}to{opacity:1;transform:none}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @media(max-width:768px){
          #desktop-sidebar{display:none!important}
          #main-content{margin-left:0!important}
          #topbar-title-block{display:block}
          #calc-fab{left:1rem!important}
          #calc-widget{left:0.5rem!important;right:0.5rem!important;width:auto!important}
        }
        @media(min-width:769px){
          #mobile-overlay{display:none!important}
          #mobile-bottom-nav{display:none!important}
        }
      `}</style>

      {/* Desktop Sidebar */}
      <aside id="desktop-sidebar" style={{width:230,background:G.ink,position:"fixed",top:0,left:0,bottom:0,zIndex:50,display:"flex",flexDirection:"column",overflowY:"auto"}}>
        {SidebarContent}
      </aside>

      {/* Mobile Overlay Sidebar */}
      {sidebarOpen&&(
        <div id="mobile-overlay" onClick={()=>setSidebarOpen(false)}
          style={{position:"fixed",inset:0,background:"rgba(28,25,23,0.6)",zIndex:200,display:"flex"}}>
          <div onClick={e=>e.stopPropagation()} style={{width:240,background:G.ink,display:"flex",flexDirection:"column",height:"100%",overflowY:"auto"}}>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main */}
      <div id="main-content" style={{marginLeft:230,flex:1,display:"flex",flexDirection:"column",minHeight:"100vh",minWidth:0}}>
        {/* Topbar */}
        <div style={{height:60,background:G.white,borderBottom:`1px solid ${G.sand2}`,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 1.5rem",position:"sticky",top:0,zIndex:40,boxShadow:"0 1px 6px rgba(0,0,0,0.04)"}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <button onClick={()=>setSidebarOpen(true)} style={{display:"none",background:"none",border:"none",fontSize:"1.3rem",cursor:"pointer",color:G.ink}} id="hamburger-btn">☰</button>
            <div>
              <div style={{fontFamily:"'Outfit',sans-serif",fontSize:"1.1rem",fontWeight:700,color:G.ink}}>{ptitle}</div>
              <div style={{fontSize:11,color:G.sand4}}>{psubtitle}</div>
            </div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            {lowCount>0&&(
              <button onClick={()=>setPage("stock")}
                style={{display:"flex",alignItems:"center",gap:6,background:G.redPale,color:G.red,padding:"4px 10px",borderRadius:8,fontSize:11,fontWeight:700,border:"none",cursor:"pointer"}}>
                ⚠️ {lowCount} Low Stock
              </button>
            )}
            <Btn variant="gold" size="sm" onClick={()=>setPage("sales")}>+ Record Sale</Btn>
            <button onClick={()=>setShowSettings(true)} style={{width:34,height:34,borderRadius:9,border:`1.5px solid ${G.sand2}`,background:G.white,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>⚙️</button>
          </div>
        </div>

        {/* Show hamburger on mobile via style tag */}
        <style>{`@media(max-width:768px){#hamburger-btn{display:flex!important}}`}</style>

        {/* Page content */}
        <div style={{padding:"1.4rem 1.5rem",flex:1,overflowY:"auto",paddingBottom:"4rem"}}>
          {page==="dashboard"&&<DashboardPage items={items} sales={sales} expenses={expenses} settings={settings} onNavigate={setPage} onViewTxn={setViewTxn}/>}
          {page==="sales"&&<SalesPage items={items} setItems={setItems} sales={sales} setSales={setSales} settings={settings} addToast={addToast}/>}
          {page==="stock"&&<InventoryPage items={items} setItems={setItems} settings={settings} addToast={addToast}/>}
          {page==="expenses"&&<ExpensesPage expenses={expenses} setExpenses={setExpenses} settings={settings} addToast={addToast}/>}
          {page==="analytics"&&<AnalyticsPage items={items} sales={sales} expenses={expenses} settings={settings}/>}
          {page==="reports"&&<ReportsPage items={items} sales={sales} expenses={expenses} settings={settings} onViewTxn={setViewTxn}/>}
          {page==="calculator"&&<CalculatorPage items={items} settings={settings} addToast={addToast} onNavigate={setPage}/>}
        </div>

        {/* Mobile bottom nav */}
        <div id="mobile-bottom-nav" style={{display:"none",position:"fixed",bottom:0,left:0,right:0,background:G.white,borderTop:`1px solid ${G.sand2}`,zIndex:49,padding:"4px 0"}}>
          <style>{`@media(max-width:768px){#mobile-bottom-nav{display:flex!important}}`}</style>
          {[{id:"dashboard",icon:"📊",label:"Home"},{id:"sales",icon:"🛒",label:"Sale"},{id:"stock",icon:"📦",label:"Stock"},{id:"analytics",icon:"📈",label:"Insights"},{id:"calculator",icon:"🧮",label:"Calc"}].map(n=>(
            <button key={n.id} onClick={()=>setPage(n.id)}
              style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:2,padding:"6px 4px",border:"none",background:"none",cursor:"pointer",color:page===n.id?G.gold:G.sand4,transition:"color 0.15s"}}>
              <span style={{fontSize:18}}>{n.icon}</span>
              <span style={{fontSize:9,fontWeight:700}}>{n.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Floating Calc Button */}
      <button id="calc-fab" onClick={()=>setShowCalc(c=>!c)}
        style={{position:"fixed",bottom:"1.6rem",left:248,zIndex:90,width:50,height:50,borderRadius:"50%",background:G.ink,color:G.goldLight,border:"none",cursor:"pointer",fontSize:"1.35rem",boxShadow:"0 6px 24px rgba(0,0,0,0.25)",display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.2s"}}
        onMouseEnter={e=>{e.currentTarget.style.background=G.gold;e.currentTarget.style.color="white";e.currentTarget.style.transform="scale(1.08)";}}
        onMouseLeave={e=>{e.currentTarget.style.background=G.ink;e.currentTarget.style.color=G.goldLight;e.currentTarget.style.transform="scale(1)";}}>
        🧮
      </button>

      {/* Floating calc widget */}
      <div id="calc-widget" style={{position:"fixed",bottom:"5.2rem",left:248,zIndex:91,width:310}}>
        <FloatingCalc open={showCalc} onToggle={()=>setShowCalc(c=>!c)} items={items} settings={settings}/>
      </div>
      {showCalc&&<div onClick={()=>setShowCalc(false)} style={{position:"fixed",inset:0,zIndex:89}}/>}

      {/* Settings Modal */}
      <SettingsModal open={showSettings} onClose={()=>setShowSettings(false)} settings={settings} onSave={s=>{setSettings(s);addToast("success","Settings Saved",s.shopName);}}/>

      {/* Transaction view modal */}
      <TxnModal txn={viewTxn} onClose={()=>setViewTxn(null)} settings={settings}/>

      {/* Toasts */}
      <ToastContainer toasts={toasts} removeToast={id=>setToasts(p=>p.filter(t=>t.id!==id))}/>
    </div>
  );
}
