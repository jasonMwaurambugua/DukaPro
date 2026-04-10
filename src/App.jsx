import { useState, useEffect, useCallback, useMemo } from "react";
import { 
  MdHome, MdShoppingCart, MdInventory, MdSettings, MdLogout, MdAdd, MdDelete, MdEdit, MdClose, MdSearch
} from "react-icons/md";

/* ── FONTS ─────────────────────────────── */
const FONT_IMPORT = "@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800;900&family=Nunito:wght@400;500;600;700&display=swap');";

/* ── DESIGN TOKENS ──────────────────────── */
const C = {
  gold:"#d97706", goldL:"#f59e0b", goldPale:"#fef3c7", goldGlow:"rgba(217,119,6,0.18)",
  ink:"#1c1917", inkMid:"#292524", inkSoft:"#44403c",
  green:"#16a34a", greenPale:"#dcfce7",
  red:"#dc2626", redPale:"#fee2e2",
  sky:"#0284c7", skyPale:"#e0f2fe",
  cream:"#fafaf9", sand:"#f5f5f4", sand2:"#e7e5e4", sand3:"#d6d3d1", sand4:"#a8a29e",
  white:"#ffffff",
};

/* ── ICON RESOLVER ──────────────────────── */
const ICON_MAP = {
  // Food & Grocery
  "Maize": () => <MdInventory />,
  "Sugar": () => <MdInventory />,
  "Rice": () => <MdInventory />,
  "Salt": () => <MdInventory />,
  "Beans": () => <MdInventory />,
  "Bread": () => <MdInventory />,
  "Biscuits": () => <MdInventory />,
  "Flour": () => <MdInventory />,
  "Pasta": () => <MdInventory />,
  "Vegetable": () => <MdInventory />,
  "Fruit": () => <MdInventory />,
  
  // Beverages
  "Milk": () => <MdInventory />,
  "Soda": () => <MdInventory />,
  "Water": () => <MdInventory />,
  "Coffee": () => <MdInventory />,
  "Tea": () => <MdInventory />,
  "Juice": () => <MdInventory />,
  "Beer": () => <MdInventory />,
  
  // Household
  "Soap": () => <MdInventory />,
  "Detergent": () => <MdInventory />,
  "Broom": () => <MdInventory />,
  "Bucket": () => <MdInventory />,
  "Matches": () => <MdInventory />,
  
  // Toiletries
  "Toothpaste": () => <MdInventory />,
  "Shampoo": () => <MdInventory />,
  "Lotion": () => <MdInventory />,
  
  // Clothing
  "Shirt": () => <MdInventory />,
  "Pants": () => <MdInventory />,
  "Shoes": () => <MdInventory />,
  "Hat": () => <MdInventory />,
  
  // Stationery
  "Pen": () => <MdInventory />,
  "Pencil": () => <MdInventory />,
  "Book": () => <MdInventory />,
  "Paper": () => <MdInventory />,
  "Highlighter": () => <MdInventory />,
  
  // Electronics
  "Phone": () => <MdInventory />,
  "Charger": () => <MdInventory />,
  "Battery": () => <MdInventory />,
  "Headphones": () => <MdInventory />,
  "Laptop": () => <MdInventory />,
  
  // Hardware
  "Hammer": () => <MdInventory />,
  "Wrench": () => <MdInventory />,
  "Nails": () => <MdInventory />,
  "Paint": () => <MdInventory />,
  "Cement": () => <MdInventory />,
  
  // Default
  "default": () => <MdInventory />,
};

function getIconComponent(itemName = "") {
  for (let [key, iconComponent] of Object.entries(ICON_MAP)) {
    if (key !== "default" && itemName.includes(key)) {
      return iconComponent;
    }
  }
  return ICON_MAP.default;
}

function renderIcon(itemName, size = "1rem", color = "currentColor") {
  const IconComponent = getIconComponent(itemName);
  return <IconComponent style={{ fontSize: size, color }} />;
}

/* ── SEED DATA ──────────────────────────── */
let _uid = 3000;
const uid = () => ++_uid;

const SEED_ITEMS = [
  // Food & Grocery
  { id:uid(), name:"Maize Flour 2kg", cat:"Food & Grocery", buy:100, sell:140, qty:50, low:10, unit:"bag" },
  { id:uid(), name:"Sugar 1kg", cat:"Food & Grocery", buy:90, sell:120, qty:40, low:10, unit:"kg" },
  { id:uid(), name:"Rice 2kg", cat:"Food & Grocery", buy:180, sell:220, qty:35, low:8, unit:"kg" },
  { id:uid(), name:"Salt 1kg", cat:"Food & Grocery", buy:25, sell:40, qty:55, low:10, unit:"kg" },
  { id:uid(), name:"Beans 1kg", cat:"Food & Grocery", buy:85, sell:115, qty:25, low:6, unit:"kg" },
  { id:uid(), name:"Bread Loaf", cat:"Food & Grocery", buy:50, sell:65, qty:20, low:5, unit:"loaf" },
  { id:uid(), name:"Biscuits 200g", cat:"Food & Grocery", buy:35, sell:50, qty:36, low:10, unit:"pkt" },
  { id:uid(), name:"Pasta 500g", cat:"Food & Grocery", buy:40, sell:60, qty:30, low:7, unit:"box" },
  { id:uid(), name:"Canned Beans 400g", cat:"Food & Grocery", buy:60, sell:85, qty:15, low:4, unit:"tin" },
  { id:uid(), name:"Cooking Oil 1L", cat:"Food & Grocery", buy:220, sell:280, qty:30, low:8, unit:"bottle" },
  { id:uid(), name:"Peanut Butter 400g", cat:"Food & Grocery", buy:95, sell:150, qty:12, low:3, unit:"jar" },
  { id:uid(), name:"Carrots 1kg", cat:"Food & Grocery", buy:40, sell:60, qty:25, low:5, unit:"kg" },
  
  // Beverages
  { id:uid(), name:"Milk 500ml", cat:"Beverages", buy:55, sell:70, qty:25, low:5, unit:"pkt" },
  { id:uid(), name:"Soda 500ml", cat:"Beverages", buy:45, sell:60, qty:48, low:10, unit:"bottle" },
  { id:uid(), name:"Bottled Water 1L", cat:"Beverages", buy:30, sell:45, qty:60, low:15, unit:"bottle" },
  { id:uid(), name:"Tea Leaves 100g", cat:"Beverages", buy:60, sell:85, qty:28, low:8, unit:"pkt" },
  { id:uid(), name:"Coffee 200g", cat:"Beverages", buy:150, sell:200, qty:18, low:4, unit:"jar" },
  { id:uid(), name:"Juice Box 200ml", cat:"Beverages", buy:25, sell:40, qty:50, low:12, unit:"box" },
  { id:uid(), name:"Energy Drink 250ml", cat:"Beverages", buy:70, sell:100, qty:20, low:5, unit:"can" },
  
  // Household Essentials
  { id:uid(), name:"Washing Powder 2kg", cat:"Household", buy:180, sell:230, qty:15, low:5, unit:"pkt" },
  { id:uid(), name:"Dish Soap 500ml", cat:"Household", buy:65, sell:90, qty:22, low:6, unit:"bottle" },
  { id:uid(), name:"Broom Stick", cat:"Household", buy:120, sell:180, qty:8, low:2, unit:"pcs" },
  { id:uid(), name:"Bucket 20L", cat:"Household", buy:200, sell:280, qty:6, low:2, unit:"pcs" },
  { id:uid(), name:"Mop 1kg", cat:"Household", buy:90, sell:140, qty:10, low:3, unit:"pcs" },
  { id:uid(), name:"Matches Box", cat:"Household", buy:10, sell:20, qty:4, low:10, unit:"box" },
  { id:uid(), name:"Cleaning Cloth Set", cat:"Household", buy:50, sell:75, qty:15, low:4, unit:"set" },
  { id:uid(), name:"Trash Bag 50pc", cat:"Household", buy:80, sell:120, qty:20, low:5, unit:"roll" },
  
  // Toiletries & Personal Care
  { id:uid(), name:"Soap Bar 100g", cat:"Toiletries", buy:40, sell:60, qty:60, low:15, unit:"bar" },
  { id:uid(), name:"Toothpaste 100g", cat:"Toiletries", buy:55, sell:80, qty:30, low:8, unit:"tube" },
  { id:uid(), name:"Shampoo 500ml", cat:"Toiletries", buy:120, sell:170, qty:14, low:4, unit:"bottle" },
  { id:uid(), name:"Deodorant 150ml", cat:"Toiletries", buy:180, sell:250, qty:10, low:3, unit:"spray" },
  { id:uid(), name:"Body Lotion 500ml", cat:"Toiletries", buy:140, sell:200, qty:12, low:3, unit:"bottle" },
  { id:uid(), name:"Sanitary Pad Pack", cat:"Toiletries", buy:120, sell:180, qty:20, low:5, unit:"pack" },
  
  // Clothing & Fashion
  { id:uid(), name:"T-Shirt XL", cat:"Clothing", buy:250, sell:450, qty:15, low:4, unit:"pcs" },
  { id:uid(), name:"Jeans Blue 32", cat:"Clothing", buy:800, sell:1200, qty:8, low:2, unit:"pcs" },
  { id:uid(), name:"Socks Pack 3-pair", cat:"Clothing", buy:80, sell:150, qty:25, low:6, unit:"pack" },
  { id:uid(), name:"Shoes Black Size 40", cat:"Clothing", buy:1200, sell:1800, qty:5, low:1, unit:"pair" },
  { id:uid(), name:"Casual Shirt", cat:"Clothing", buy:400, sell:600, qty:10, low:3, unit:"pcs" },
  { id:uid(), name:"Scarf Cotton", cat:"Clothing", buy:150, sell:250, qty:12, low:3, unit:"pcs" },
  
  // Stationery & Office
  { id:uid(), name:"Pen (Bic) Pack 10", cat:"Stationery", buy:80, sell:150, qty:80, low:20, unit:"pack" },
  { id:uid(), name:"Pencil HB Pack 12", cat:"Stationery", buy:70, sell:120, qty:40, low:10, unit:"pack" },
  { id:uid(), name:"Exercise Book 100p", cat:"Stationery", buy:25, sell:40, qty:45, low:10, unit:"pcs" },
  { id:uid(), name:"Notebook A5", cat:"Stationery", buy:40, sell:70, qty:30, low:8, unit:"pcs" },
  { id:uid(), name:"Highlighter Pack 4", cat:"Stationery", buy:60, sell:100, qty:25, low:6, unit:"pack" },
  { id:uid(), name:"Ruler 30cm", cat:"Stationery", buy:25, sell:45, qty:50, low:12, unit:"pcs" },
  { id:uid(), name:"Eraser Set 5", cat:"Stationery", buy:40, sell:70, qty:35, low:8, unit:"set" },
  { id:uid(), name:"Tape 18mm", cat:"Stationery", buy:30, sell:50, qty:60, low:15, unit:"roll" },
  
  // Electronics & Technology
  { id:uid(), name:"Airtime KES 500", cat:"Electronics", buy:500, sell:500, qty:100, low:20, unit:"pcs" },
  { id:uid(), name:"USB Cable 2m", cat:"Electronics", buy:150, sell:250, qty:20, low:5, unit:"pcs" },
  { id:uid(), name:"Phone Charger", cat:"Electronics", buy:400, sell:600, qty:12, low:3, unit:"pcs" },
  { id:uid(), name:"AA Battery 4pack", cat:"Electronics", buy:120, sell:200, qty:30, low:8, unit:"pack" },
  { id:uid(), name:"LED Bulb 10W", cat:"Electronics", buy:180, sell:280, qty:25, low:6, unit:"pcs" },
  { id:uid(), name:"Headphones", cat:"Electronics", buy:600, sell:900, qty:8, low:2, unit:"pcs" },
  { id:uid(), name:"Power Bank 10000mAh", cat:"Electronics", buy:1200, sell:1800, qty:6, low:2, unit:"pcs" },
  
  // Construction & Hardware
  { id:uid(), name:"Hammer 1kg", cat:"Hardware", buy:400, sell:600, qty:5, low:2, unit:"pcs" },
  { id:uid(), name:"Screwdriver Set", cat:"Hardware", buy:300, sell:480, qty:8, low:2, unit:"set" },
  { id:uid(), name:"Nails 2 inch 1kg", cat:"Hardware", buy:80, sell:140, qty:12, low:3, unit:"kg" },
  { id:uid(), name:"Bolts & Nuts Pack", cat:"Hardware", buy:150, sell:250, qty:15, low:4, unit:"pack" },
  { id:uid(), name:"Padlock 40mm", cat:"Hardware", buy:180, sell:280, qty:10, low:3, unit:"pcs" },
  { id:uid(), name:"Chain 1meter", cat:"Hardware", buy:250, sell:400, qty:8, low:2, unit:"pcs" },
  { id:uid(), name:"Steel Wire 1kg", cat:"Hardware", buy:200, sell:320, qty:10, low:3, unit:"kg" },
  
  // Building Materials
  { id:uid(), name:"Cement Bag 50kg", cat:"Materials", buy:900, sell:1200, qty:4, low:1, unit:"bag" },
  { id:uid(), name:"Sand Bag", cat:"Materials", buy:150, sell:250, qty:8, low:2, unit:"bag" },
  { id:uid(), name:"Bricks Pack 500", cat:"Materials", buy:3000, sell:4500, qty:2, low:1, unit:"pack" },
  { id:uid(), name:"Tiles 60x60", cat:"Materials", buy:800, sell:1200, qty:5, low:2, unit:"box" },
  { id:uid(), name:"Paint 5L Red", cat:"Materials", buy:2000, sell:2800, qty:3, low:1, unit:"tin" },
  { id:uid(), name:"Rope 50m", cat:"Materials", buy:400, sell:600, qty:6, low:2, unit:"roll" },
  
  // Sports & Recreation
  { id:uid(), name:"Football", cat:"Sports", buy:500, sell:800, qty:4, low:1, unit:"pcs" },
  { id:uid(), name:"Basketball", cat:"Sports", buy:800, sell:1200, qty:3, low:1, unit:"pcs" },
  { id:uid(), name:"Badminton Racket", cat:"Sports", buy:300, sell:500, qty:6, low:2, unit:"pcs" },
  { id:uid(), name:"Hand Weights 2kg", cat:"Sports", buy:200, sell:350, qty:5, low:1, unit:"pair" },
  { id:uid(), name:"Skipping Rope", cat:"Sports", buy:150, sell:250, qty:10, low:3, unit:"pcs" },
];

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function buildSeedSales(items) {
  const pms = ["cash","mpesa","card","credit"];
  const sales = [];
  for (let d = 13; d >= 0; d--) {
    const numS = 3 + Math.floor(Math.random() * 6);
    for (let s = 0; s < numS; s++) {
      const numI = 1 + Math.floor(Math.random() * 4);
      const sItems = [];
      let sub = 0, cost = 0;
      for (let i = 0; i < numI; i++) {
        const item = items[Math.floor(Math.random() * items.length)];
        const qty = 1 + Math.floor(Math.random() * 3);
        sItems.push({ itemId:item.id, name:item.name, qty, price:item.sell, cost:item.buy });
        sub += item.sell * qty;
        cost += item.buy * qty;
      }
      const dt = daysAgo(d);
      dt.setHours(8 + Math.floor(Math.random() * 10), Math.floor(Math.random() * 60));
      sales.push({
        id: uid(),
        items: sItems,
        customers: 1 + Math.floor(Math.random() * 3),
        subTotal: sub, discount: 0, total: sub,
        costTotal: cost, profit: sub - cost,
        payMethod: pms[Math.floor(Math.random() * 4)],
        createdAt: dt.toISOString()
      });
    }
  }
  return sales;
}

const SEED_EXPENSES = [
  { id:uid(), cat:"Rent",      desc:"Monthly shop rent",  amount:8000, date:fmtDate(daysAgo(14)) },
  { id:uid(), cat:"Utilities", desc:"Electricity bill",   amount:1500, date:fmtDate(daysAgo(7))  },
  { id:uid(), cat:"Transport", desc:"Stock delivery",     amount:500,  date:fmtDate(daysAgo(3))  },
  { id:uid(), cat:"Salaries",  desc:"Staff wages",        amount:5000, date:fmtDate(daysAgo(1))  },
];

/* ── UTILITIES ───────────────────────────── */
function fmtDate(d) { return d.toISOString().split("T")[0]; }
function todayStr() { return fmtDate(new Date()); }
function dateOf(isoStr) { return isoStr ? isoStr.split("T")[0] : ""; }

function fmtMoney(n, cur) {
  var c = cur || "KES";
  var num = Number(n) || 0;
  return c + " " + num.toLocaleString("en-KE", { maximumFractionDigits:0 });
}

function fmtTime(isoStr) {
  if (!isoStr) return "";
  return new Date(isoStr).toLocaleTimeString("en-KE", { hour:"2-digit", minute:"2-digit" });
}

function fmtFriendlyDate(isoStr) {
  if (!isoStr) return "";
  return new Date(isoStr).toLocaleDateString("en-KE", { day:"numeric", month:"short", year:"numeric" });
}

function filterPeriod(arr, period, key) {
  var k = key || "createdAt";
  var now = new Date();
  now.setHours(23,59,59,999);
  var ts = new Date(); ts.setHours(0,0,0,0);
  var ws = new Date(ts); ws.setDate(ws.getDate() - 6);
  var ms = new Date(ts); ms.setDate(ms.getDate() - 29);
  return arr.filter(function(r) {
    var raw = r[k];
    if (!raw) return false;
    var d = new Date(raw.indexOf("T") >= 0 ? raw : raw + "T00:00:00");
    if (period === "today") return d >= ts;
    if (period === "week")  return d >= ws;
    if (period === "month") return d >= ms;
    return true;
  });
}

function pmIcon(pm) {
  if (pm === "cash")   return "💵";
  if (pm === "mpesa")  return "📱";
  if (pm === "card")   return "💳";
  if (pm === "credit") return "📒";
  return "💰";
}

function catColor(cat) {
  var map = {
    "Food & Grocery":"#16a34a","Beverages":"#0284c7","Household":"#7c3aed",
    "Electronics":"#d97706","Clothing":"#db2777","Stationery":"#0891b2",
    "Toiletries":"#65a30d","Hardware":"#92400e","Other":"#6b7280"
  };
  return map[cat] || "#6b7280";
}

function margin(buy, sell) {
  if (!sell) return 0;
  return Math.round((sell - buy) / sell * 100);
}

function buildReceiptLines(sale, shopName, cur) {
  var line = "------------------------";
  var lines = [];
  lines.push(shopName || "My Shop");
  lines.push(line);
  lines.push("Date: " + fmtFriendlyDate(sale.createdAt) + " " + fmtTime(sale.createdAt));
  lines.push("TXN #: " + sale.id);
  lines.push(line);
  sale.items.forEach(function(it) {
    lines.push(it.name);
    lines.push("  " + it.qty + " x " + fmtMoney(it.price, cur) + " = " + fmtMoney(it.qty * it.price, cur));
  });
  lines.push(line);
  if (sale.discount > 0) lines.push("Discount:  " + fmtMoney(sale.discount, cur));
  lines.push("TOTAL:     " + fmtMoney(sale.total, cur));
  lines.push("Payment:   " + sale.payMethod.toUpperCase());
  lines.push("Customers: " + sale.customers);
  lines.push("Profit:    " + fmtMoney(sale.profit, cur));
  lines.push(line);
  lines.push("Thank you for shopping!");
  return lines.join("\n");
}

function csvDownload(filename, headers, rows) {
  var csv = [headers].concat(rows).map(function(r) {
    return r.map(function(v) { return '"' + String(v).replace(/"/g,'""') + '"'; }).join(",");
  }).join("\n");
  var a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type:"text/csv" }));
  a.download = filename;
  a.click();
}

/* ── MICRO COMPONENTS ────────────────────── */
function Badge({ c, children }) {
  var colors = {
    green: { bg:C.greenPale, text:C.green },
    red:   { bg:C.redPale,   text:C.red   },
    gold:  { bg:C.goldPale,  text:C.gold  },
    sky:   { bg:C.skyPale,   text:C.sky   },
    gray:  { bg:C.sand,      text:C.sand4 },
  };
  var s = colors[c] || colors.gray;
  return (
    <span style={{ display:"inline-flex", alignItems:"center", padding:"2px 9px",
      borderRadius:99, fontSize:11, fontWeight:700, background:s.bg, color:s.text, whiteSpace:"nowrap" }}>
      {children}
    </span>
  );
}

function ProgBar({ pct, color, height }) {
  var h = height || 6;
  var bg = color || C.gold;
  return (
    <div style={{ height:h, background:C.sand, borderRadius:99, overflow:"hidden", marginTop:3 }}>
      <div style={{ height:"100%", width: Math.min(pct || 0, 100) + "%", background:bg, borderRadius:99, transition:"width 0.7s ease" }} />
    </div>
  );
}

function KpiCard({ label, value, delta, icon, variant }) {
  var isGold  = variant === "gold";
  var isGreen = variant === "green";
  var bg    = isGold ? C.gold : isGreen ? C.green : C.white;
  var lblC  = (isGold || isGreen) ? "rgba(255,255,255,0.72)" : C.sand4;
  var valC  = (isGold || isGreen) ? "white" : C.ink;
  var deltC = (isGold || isGreen) ? "rgba(255,255,255,0.75)" : C.sand4;
  return (
    <div style={{ background:bg, borderRadius:16, padding:"1.2rem 1.4rem",
      border: "1px solid " + ((isGold || isGreen) ? "transparent" : C.sand2),
      boxShadow:"0 2px 12px rgba(0,0,0,0.07)", position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", top:12, right:14, fontSize:22, opacity: (isGold||isGreen) ? 0.4 : 0.13 }}>{icon}</div>
      <div style={{ fontSize:10, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.07em", color:lblC, marginBottom:4 }}>{label}</div>
      <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:"1.9rem", fontWeight:900, color:valC, lineHeight:1 }}>{value}</div>
      {delta && <div style={{ fontSize:11, marginTop:5, fontWeight:600, color:deltC }}>{delta}</div>}
    </div>
  );
}

function Card({ children, style }) {
  return (
    <div style={{ background:C.white, borderRadius:16, border:"1px solid "+C.sand2,
      boxShadow:"0 2px 12px rgba(0,0,0,0.07)", ...(style||{}) }}>
      {children}
    </div>
  );
}

function CardHd({ title, right }) {
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
      padding:"1rem 1.3rem", borderBottom:"1px solid "+C.sand, gap:10 }}>
      <span style={{ fontFamily:"'Outfit',sans-serif", fontSize:"0.93rem", fontWeight:700, color:C.ink }}>{title}</span>
      <div>{right}</div>
    </div>
  );
}

function Btn({ children, variant, size, full, onClick, disabled, style }) {
  var v = variant || "outline";
  var sz = size || "md";
  var pad = sz === "sm" ? "0.3rem 0.75rem" : sz === "lg" ? "0.75rem 1.4rem" : "0.55rem 1.1rem";
  var fs  = sz === "sm" ? 12 : sz === "lg" ? 14 : 13;
  var bgs = {
    gold:    { background:C.gold,        color:"white",       border:"none" },
    green:   { background:C.green,       color:"white",       border:"none" },
    red:     { background:C.red,         color:"white",       border:"none" },
    outline: { background:C.white,       color:C.inkSoft,     border:"1.5px solid "+C.sand2 },
    ghost:   { background:"transparent", color:C.sand4,       border:"none" },
    dark:    { background:C.ink,         color:"white",       border:"none" },
  };
  var vs = bgs[v] || bgs.outline;
  return (
    <button onClick={onClick} disabled={!!disabled}
      style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", gap:6,
        fontFamily:"'Nunito',sans-serif", fontWeight:700, borderRadius:9, cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.6 : 1, transition:"all 0.15s", whiteSpace:"nowrap",
        padding:pad, fontSize:fs, width: full ? "100%" : undefined, boxSizing:"border-box",
        ...vs, ...(style||{}) }}
      onMouseEnter={function(e) { if (!disabled) { e.currentTarget.style.filter = "brightness(0.88)"; e.currentTarget.style.transform = "translateY(-1px)"; }}}
      onMouseLeave={function(e) { e.currentTarget.style.filter = "brightness(1)"; e.currentTarget.style.transform = "translateY(0)"; }}>
      {children}
    </button>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:4, marginBottom:"0.85rem" }}>
      {label && <label style={{ fontSize:11, fontWeight:700, color:C.inkSoft }}>{label}</label>}
      {children}
    </div>
  );
}

var inputStyle = {
  border:"1.5px solid "+C.sand2, borderRadius:9, padding:"0.62rem 0.85rem",
  fontSize:"0.88rem", fontFamily:"'Nunito',sans-serif", background:C.cream, color:C.ink,
  outline:"none", width:"100%", boxSizing:"border-box",
};

function FInput({ label, ...props }) {
  return (
    <Field label={label}>
      <input {...props} style={{ ...inputStyle, ...(props.style||{}) }}
        onFocus={function(e) { e.currentTarget.style.borderColor = C.gold; e.currentTarget.style.background = C.white; }}
        onBlur={function(e)  { e.currentTarget.style.borderColor = C.sand2; e.currentTarget.style.background = C.cream; }} />
    </Field>
  );
}

function FSelect({ label, children, ...props }) {
  return (
    <Field label={label}>
      <select {...props} style={{ ...inputStyle, cursor:"pointer", ...(props.style||{}) }}
        onFocus={function(e) { e.currentTarget.style.borderColor = C.gold; }}
        onBlur={function(e)  { e.currentTarget.style.borderColor = C.sand2; }}>
        {children}
      </select>
    </Field>
  );
}

function Modal({ open, onClose, title, children, maxW }) {
  if (!open) return null;
  return (
    <div onClick={function(e) { if (e.target === e.currentTarget) onClose(); }}
      style={{ position:"fixed", inset:0, background:"rgba(28,25,23,0.55)", backdropFilter:"blur(3px)",
        zIndex:999, display:"flex", alignItems:"center", justifyContent:"center", padding:"1rem" }}>
      <div style={{ background:C.white, borderRadius:18, padding:"1.6rem", width:"100%",
        maxWidth: maxW || 500, maxHeight:"90vh", overflowY:"auto",
        boxShadow:"0 40px 80px rgba(0,0,0,0.22)", animation:"modalIn 0.22s ease" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"1.2rem" }}>
          <span style={{ fontFamily:"'Outfit',sans-serif", fontSize:"1.15rem", fontWeight:800, color:C.ink }}>{title}</span>
          <button onClick={onClose} style={{ background:C.sand, border:"none", borderRadius:8,
            width:32, height:32, cursor:"pointer", fontSize:15, display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Toasts({ list, remove }) {
  return (
    <div style={{ position:"fixed", bottom:"1.5rem", right:"1.5rem", zIndex:9999, display:"flex", flexDirection:"column", gap:8 }}>
      {list.map(function(t) {
        var borderColor = t.type === "success" ? C.green : t.type === "error" ? C.red : C.gold;
        var ico = t.type === "success" ? "✅" : t.type === "error" ? "❌" : "⚠️";
        return (
          <div key={t.id} style={{ background:C.ink, color:"white", borderRadius:10,
            padding:"0.75rem 1.1rem", display:"flex", alignItems:"center", gap:10,
            boxShadow:"0 12px 40px rgba(0,0,0,0.2)", minWidth:240, maxWidth:340,
            borderLeft:"4px solid "+borderColor, animation:"toastIn 0.25s ease" }}>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700, fontSize:13 }}>{ico} {t.title}</div>
              {t.msg && <div style={{ fontSize:11, color:"rgba(255,255,255,0.55)", marginTop:2 }}>{t.msg}</div>}
            </div>
            <button onClick={function() { remove(t.id); }}
              style={{ background:"none", border:"none", color:"rgba(255,255,255,0.4)", cursor:"pointer", fontSize:14 }}>✕</button>
          </div>
        );
      })}
    </div>
  );
}

/* ── PAGINATION HELPER ───────────────────── */
function Pager({ total, page, onPage, pageSize }) {
  var ps = pageSize || 20;
  var totalPages = Math.ceil(total / ps);
  if (totalPages <= 1) return null;
  var start = (page - 1) * ps;
  var pages = [];
  for (var p = Math.max(1, page - 2); p <= Math.min(totalPages, page + 2); p++) pages.push(p);
  var btnSt = function(active) {
    return { width:30, height:30, borderRadius:7, border:"1.5px solid "+(active?C.gold:C.sand2),
      background:active?C.gold:"white", color:active?"white":C.sand4, cursor:"pointer", fontSize:11, fontWeight:700 };
  };
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
      padding:"0.75rem 1.2rem", borderTop:"1px solid "+C.sand }}>
      <span style={{ fontSize:11, color:C.sand4 }}>
        Showing {Math.min(start+1,total)}–{Math.min(start+ps,total)} of {total.toLocaleString()}
      </span>
      <div style={{ display:"flex", gap:4 }}>
        {page > 1 && <button style={btnSt(false)} onClick={function(){onPage(page-1);}}>‹</button>}
        {pages.map(function(p) {
          return <button key={p} style={btnSt(p===page)} onClick={function(){onPage(p);}}>{p}</button>;
        })}
        {page < totalPages && <button style={btnSt(false)} onClick={function(){onPage(page+1);}}>›</button>}
      </div>
    </div>
  );
}

/* ── DASHBOARD ───────────────────────────── */
function DashboardPage({ items, sales, expenses, settings, onNav, onTxn }) {
  var cur = settings.currency || "KES";
  var today = todayStr();
  var yest  = fmtDate(daysAgo(1));
  var todaySales = sales.filter(function(s){ return dateOf(s.createdAt) === today; });
  var yestSales  = sales.filter(function(s){ return dateOf(s.createdAt) === yest;  });
  var todayExps  = expenses.filter(function(e){ return (e.date||"").slice(0,10) === today; });
  var todayRev   = todaySales.reduce(function(a,s){ return a+s.total; }, 0);
  var yestRev    = yestSales.reduce(function(a,s){ return a+s.total; }, 0);
  var todayGP    = todaySales.reduce(function(a,s){ return a+s.profit; }, 0);
  var todayExp   = todayExps.reduce(function(a,e){ return a+e.amount; }, 0);
  var todayCost  = todaySales.reduce(function(a,s){ return a+s.costTotal; }, 0);
  var todayNet   = todayGP - todayExp;
  var todayCust  = todaySales.reduce(function(a,s){ return a+s.customers; }, 0);
  var margin7    = todayRev > 0 ? (todayGP/todayRev*100).toFixed(1) : "0.0";

  var revDelta = yestRev > 0
    ? ((todayRev - yestRev) / yestRev * 100).toFixed(0) + "% vs yesterday"
    : "First day!";

  /* 7-day bar data */
  var weekDays = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  var weekData = useMemo(function() {
    var out = [];
    for (var i = 6; i >= 0; i--) {
      var d = fmtDate(daysAgo(i));
      var rev = sales.filter(function(s){ return dateOf(s.createdAt)===d; }).reduce(function(a,s){return a+s.total;},0);
      var dt = daysAgo(i);
      out.push({ d:d, rev:rev, label:weekDays[dt.getDay()], isToday: d===today });
    }
    return out;
  }, [sales]);
  var maxWeek = Math.max.apply(null, weekData.map(function(b){return b.rev;}));
  if (maxWeek < 1) maxWeek = 1;

  /* top sellers today */
  var sellerMap = {};
  todaySales.forEach(function(s){ s.items.forEach(function(it){
    if (!sellerMap[it.name]) sellerMap[it.name] = { qty:0, rev:0 };
    sellerMap[it.name].qty += it.qty;
    sellerMap[it.name].rev += it.qty * it.price;
  }); });
  var topSellers = Object.keys(sellerMap).map(function(k){ return [k, sellerMap[k]]; })
    .sort(function(a,b){ return b[1].rev - a[1].rev; }).slice(0,5);

  /* recent txns */
  var recent = sales.slice().sort(function(a,b){ return new Date(b.createdAt)-new Date(a.createdAt); }).slice(0,5);

  /* low stock */
  var lowItems = items.filter(function(i){ return i.qty <= (i.low||5); }).sort(function(a,b){ return a.qty-b.qty; });

  var stockVal = items.reduce(function(a,i){ return a+i.qty*i.buy; }, 0);
  var rankColors = ["", C.gold, C.sand3, "#92400e"];

  return (
    <div>
      {/* KPIs */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))", gap:"1rem", marginBottom:"1.2rem" }}>
        <KpiCard label="Today's Revenue" value={fmtMoney(todayRev,cur)} delta={revDelta} icon="💰" variant="gold"/>
        <KpiCard label="Today's Profit"  value={fmtMoney(todayNet,cur)} delta={"Gross: "+fmtMoney(todayGP,cur)} icon="📈" variant="green"/>
        <KpiCard label="Customers Served" value={todayCust} delta={todaySales.length+" transactions"} icon="👥"/>
        <KpiCard label="Transactions"     value={todaySales.length} delta={"Avg "+fmtMoney(todaySales.length?Math.round(todayRev/todaySales.length):0,cur)+"/sale"} icon="🛍️"/>
      </div>

      {/* 7-day chart + P&L */}
      <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:"1.2rem", marginBottom:"1.2rem" }}>
        <Card>
          <CardHd title="Revenue — Last 7 Days"
            right={<span style={{fontSize:11,color:C.sand4}}>Total: {fmtMoney(weekData.reduce(function(a,b){return a+b.rev;},0),cur)}</span>}/>
          <div style={{ padding:"1.2rem 1.3rem" }}>
            <div style={{ display:"flex", alignItems:"flex-end", gap:6, height:110 }}>
              {weekData.map(function(b,i) {
                var h = Math.round(b.rev / maxWeek * 100);
                return (
                  <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:2, height:"100%", justifyContent:"flex-end" }}>
                    <span style={{ fontSize:9, color:C.sand4, fontWeight:700, height:14, display:"flex", alignItems:"center" }}>
                      {b.rev > 0 ? Math.round(b.rev/1000)+"k" : ""}
                    </span>
                    <div title={b.label+": "+fmtMoney(b.rev,cur)}
                      style={{ width:"100%", height: Math.max(h,b.rev>0?4:0)+"%", background:b.isToday?C.gold:C.sand3,
                        borderRadius:"5px 5px 0 0", transition:"height 0.6s ease" }}/>
                  </div>
                );
              })}
            </div>
            <div style={{ display:"flex", gap:6, marginTop:6 }}>
              {weekData.map(function(b,i) {
                return <div key={i} style={{ flex:1, textAlign:"center", fontSize:10, fontWeight:b.isToday?800:600, color:b.isToday?C.gold:C.sand4 }}>{b.label}</div>;
              })}
            </div>
          </div>
        </Card>
        <Card>
          <CardHd title="Today P&L"/>
          <div style={{ padding:"0.8rem 1.2rem", display:"flex", flexDirection:"column", gap:0 }}>
            {[["Revenue",todayRev,C.gold],["Cost of Goods",-todayCost,C.red],["Gross Profit",todayGP,C.green],["Expenses",-todayExp,C.red]].map(function(row) {
              return (
                <div key={row[0]} style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
                  paddingBottom:7, marginBottom:7, borderBottom:"1px solid "+C.sand }}>
                  <span style={{ fontSize:12, color:C.sand4, fontWeight:600 }}>{row[0]}</span>
                  <span style={{ fontFamily:"'Outfit',sans-serif", fontWeight:700, fontSize:14, color:row[2] }}>{fmtMoney(row[1],cur)}</span>
                </div>
              );
            })}
            <div style={{ display:"flex", justifyContent:"space-between", paddingTop:4 }}>
              <span style={{ fontFamily:"'Outfit',sans-serif", fontWeight:800, fontSize:14 }}>Net Profit</span>
              <span style={{ fontFamily:"'Outfit',sans-serif", fontWeight:900, fontSize:"1.15rem", color:todayNet>=0?C.green:C.red }}>{fmtMoney(todayNet,cur)}</span>
            </div>
            <div style={{ textAlign:"center", fontSize:11, color:C.sand4, marginTop:6 }}>Gross margin: {margin7}%</div>
          </div>
        </Card>
      </div>

      {/* Top sellers + Recent */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.2rem", marginBottom:"1.2rem" }}>
        <Card>
          <CardHd title="🏆 Top Sellers Today" right={<Btn size="sm" onClick={function(){onNav("analytics");}}>Analytics →</Btn>}/>
          <div>
            {!topSellers.length
              ? <div style={{ padding:"2rem", textAlign:"center", color:C.sand4, fontSize:13 }}>No sales yet today</div>
              : topSellers.map(function(row,i) {
                  var rankBg = i===0?C.gold : i===1?C.sand3 : i===2?"#92400e":C.sand;
                  var rankTx = i<3?"white":C.sand4;
                  return (
                    <div key={row[0]} style={{ display:"flex", alignItems:"center", gap:10, padding:"0.6rem 1.2rem",
                      borderBottom: i<topSellers.length-1?"1px solid "+C.sand:"none" }}>
                      <div style={{ width:24,height:24,borderRadius:6,background:rankBg,display:"flex",alignItems:"center",
                        justifyContent:"center",fontSize:10,fontWeight:800,color:rankTx,flexShrink:0 }}>{i+1}</div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontSize:13,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{row[0]}</div>
                        <div style={{ fontSize:11,color:C.sand4 }}>{row[1].qty} sold</div>
                      </div>
                      <div style={{ fontFamily:"'Outfit',sans-serif",fontSize:13,fontWeight:800,color:C.green }}>{fmtMoney(row[1].rev,cur)}</div>
                    </div>
                  );
                })}
          </div>
        </Card>
        <Card>
          <CardHd title="Recent Transactions" right={<Btn size="sm" onClick={function(){onNav("reports");}}>All →</Btn>}/>
          <div>
            {!recent.length
              ? <div style={{ padding:"2rem", textAlign:"center", color:C.sand4, fontSize:13 }}>No transactions yet</div>
              : recent.map(function(s,i) {
                  return (
                    <div key={s.id} onClick={function(){onTxn(s);}}
                      style={{ display:"flex", alignItems:"center", gap:10, padding:"0.55rem 1.2rem", cursor:"pointer",
                        borderBottom: i<recent.length-1?"1px solid "+C.sand:"none" }}
                      onMouseEnter={function(e){e.currentTarget.style.background=C.cream;}}
                      onMouseLeave={function(e){e.currentTarget.style.background="transparent";}}>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:12, fontWeight:700 }}>{s.items.length} item{s.items.length>1?"s":""} · {s.customers} cust.</div>
                        <div style={{ fontSize:11, color:C.sand4 }}>{fmtTime(s.createdAt)} · {pmIcon(s.payMethod)} {s.payMethod}</div>
                      </div>
                      <div style={{ textAlign:"right" }}>
                        <div style={{ fontFamily:"'Outfit',sans-serif",fontWeight:800,fontSize:13,color:C.green }}>{fmtMoney(s.total,cur)}</div>
                        <div style={{ fontSize:10,color:C.sand4 }}>{dateOf(s.createdAt)===today?"today":fmtFriendlyDate(s.createdAt)}</div>
                      </div>
                    </div>
                  );
                })}
          </div>
        </Card>
      </div>

      {/* Low stock + Expenses + Snapshot */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:"1.2rem" }}>
        <Card>
          <CardHd title="Low Stock Alerts"/>
          <div>
            {!lowItems.length
              ? <div style={{ padding:"1.5rem", textAlign:"center", color:C.sand4, fontSize:13 }}>✅ All levels OK</div>
              : lowItems.slice(0,6).map(function(item,i) {
                  return (
                    <div key={item.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"0.55rem 1.2rem",
                      borderBottom: i<Math.min(lowItems.length,6)-1?"1px solid "+C.sand:"none" }}>
                      <span style={{ fontSize:18, display:"flex", alignItems:"center" }}>{renderIcon(item.name,"1.3rem")}</span>
                      <div style={{ flex:1, fontSize:12, fontWeight:700 }}>{item.name}</div>
                      <Badge c={item.qty===0?"red":"gold"}>{item.qty===0?"OUT":item.qty+" left"}</Badge>
                    </div>
                  );
                })}
          </div>
        </Card>
        <Card>
          <CardHd title="💸 Today's Expenses" right={<Btn size="sm" onClick={function(){onNav("expenses");}}>Add →</Btn>}/>
          <div style={{ padding:"0.8rem 1.2rem" }}>
            {!todayExps.length
              ? <div style={{ textAlign:"center", color:C.sand4, fontSize:13, padding:"1rem 0" }}>No expenses today</div>
              : todayExps.map(function(e) {
                  return (
                    <div key={e.id} style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                      <span style={{ fontSize:12 }}>{e.cat} <span style={{ color:C.sand4 }}>— {e.desc}</span></span>
                      <span style={{ fontSize:12, fontWeight:700, color:C.red }}>{fmtMoney(e.amount,cur)}</span>
                    </div>
                  );
                })}
            <div style={{ borderTop:"1px solid "+C.sand, paddingTop:8, marginTop:4, display:"flex", justifyContent:"space-between" }}>
              <span style={{ fontSize:12, fontWeight:700 }}>Total</span>
              <span style={{ fontWeight:700, color:C.red, fontSize:12 }}>{fmtMoney(todayExp,cur)}</span>
            </div>
          </div>
        </Card>
        <Card>
          <CardHd title="📦 Stock Snapshot"/>
          <div style={{ padding:"1rem 1.2rem", display:"flex", flexDirection:"column", gap:12 }}>
            {[["Total Products",items.length+" SKUs","📦",null],
              ["Stock Value",fmtMoney(stockVal,cur),"💰",null],
              ["Low Stock",lowItems.filter(function(i){return i.qty>0;}).length+" items","⚠️",lowItems.filter(function(i){return i.qty>0;}).length>0?C.red:C.green],
              ["Out of Stock",items.filter(function(i){return i.qty===0;}).length+" items","❌",items.filter(function(i){return i.qty===0;}).length>0?C.red:C.green]
            ].map(function(row) {
              return (
                <div key={row[0]} style={{ display:"flex", justifyContent:"space-between" }}>
                  <span style={{ fontSize:12 }}>{row[2]} {row[0]}</span>
                  <span style={{ fontSize:12, fontWeight:700, color:row[3]||C.ink }}>{row[1]}</span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ── SALES / POS ─────────────────────────── */
function SalesPage({ items, setItems, setSales, settings, addToast }) {
  var cur = settings.currency || "KES";
  var [cart, setCart]         = useState([]);
  var [search, setSearch]     = useState("");
  var [posCat, setPosCat]     = useState("all");
  var [viewMode, setViewMode] = useState("grid"); /* "grid" | "list" */
  var [customers, setCust]    = useState(1);
  var [payMethod, setPay]     = useState("cash");
  var [discount, setDiscount] = useState("");
  var [discType, setDiscType] = useState("fixed");
  var [receipt, setReceipt]   = useState(null);
  var [busy, setBusy]         = useState(false);

  /* ── M-Pesa state ── */
  var [showMpesa,   setShowMpesa]   = useState(false);
  var [mpesaStep,   setMpesaStep]   = useState("phone");   /* phone | waiting | success | failed */
  var [mpesaPhone,  setMpesaPhone]  = useState("");
  var [mpesaBusy,   setMpesaBusy]   = useState(false);
  var [mpesaStatus, setMpesaStatus] = useState(null);
  var _mpesaPollRef = useState(null);

  /* ── Card state ── */
  var [showCard,  setShowCard]  = useState(false);
  var [cardStep,  setCardStep]  = useState("form");   /* form | processing | success | failed */
  var [cardNum,   setCardNum]   = useState("");
  var [cardExp,   setCardExp]   = useState("");
  var [cardCvv,   setCardCvv]   = useState("");
  var [cardName,  setCardName]  = useState("");
  var [cardBusy,  setCardBusy]  = useState(false);
  var [cardStatus,setCardStatus]= useState(null);
  var [lastAdded, setLastAdded] = useState(null); /* flash feedback */

  var cats = useMemo(function() {
    return ["all"].concat(Array.from(new Set(items.map(function(i){return i.cat;}))));
  }, [items]);

  var filtered = useMemo(function() {
    return items.filter(function(i) {
      var mc = posCat === "all" || i.cat === posCat;
      var mq = !search || i.name.toLowerCase().indexOf(search.toLowerCase()) >= 0;
      return mc && mq;
    });
  }, [items, posCat, search]);

  var subTotal  = cart.reduce(function(a,c){ return a + c.price*c.qty; }, 0);
  var discAmt   = discType === "pct" ? subTotal * (parseFloat(discount)||0)/100 : (parseFloat(discount)||0);
  var total     = Math.max(0, subTotal - discAmt);
  var costTotal = cart.reduce(function(a,c){ return a + c.cost*c.qty; }, 0);
  var profit    = total - costTotal;
  var cartQty   = cart.reduce(function(a,c){ return a+c.qty; }, 0);

  /* Lookup how many of an item are already in cart */
  function cartQtyFor(itemId) {
    var c = cart.find(function(x){ return x.itemId === itemId; });
    return c ? c.qty : 0;
  }

  function addToCart(item) {
    if (item.qty <= 0) return;
    setLastAdded(item.id);
    setTimeout(function(){ setLastAdded(null); }, 600);
    setCart(function(prev) {
      var ex = prev.find(function(c){ return c.itemId===item.id; });
      if (ex) {
        if (ex.qty >= item.qty) { addToast("warning","Stock Limit","Only "+item.qty+" available"); return prev; }
        return prev.map(function(c){ return c.itemId===item.id ? Object.assign({},c,{qty:c.qty+1}) : c; });
      }
      return prev.concat([{ itemId:item.id, name:item.name, qty:1, price:item.sell, cost:item.buy }]);
    });
  }

  function adjQty(itemId, delta) {
    var stockItem = items.find(function(i){ return i.id===itemId; });
    var maxQ = stockItem ? stockItem.qty : 999;
    setCart(function(prev) {
      return prev.map(function(c) {
        if (c.itemId !== itemId) return c;
        return Object.assign({},c,{ qty: Math.max(0, Math.min(c.qty+delta, maxQ)) });
      }).filter(function(c){ return c.qty > 0; });
    });
  }

  function completeSale(method, payRef) {
    if (!cart.length) { addToast("warning","Empty Cart","Add items first"); return; }
    setBusy(true);
    setTimeout(function() {
      var pm = method || payMethod;
      var sale = {
        id: uid(),
        items: cart.map(function(c){ return { itemId:c.itemId, name:c.name, qty:c.qty, price:c.price, cost:c.cost }; }),
        customers: customers, subTotal: subTotal, discount: discAmt, total: total,
        costTotal: costTotal, profit: profit, payMethod: pm,
        paymentRef: payRef || "",
        createdAt: new Date().toISOString()
      };
      setItems(function(prev) {
        return prev.map(function(i) {
          var ci = cart.find(function(c){ return c.itemId===i.id; });
          return ci ? Object.assign({},i,{ qty: Math.max(0, i.qty-ci.qty) }) : i;
        });
      });
      setSales(function(prev){ return [sale].concat(prev); });
      setReceipt(sale);
      setCart([]); setDiscount(""); setCust(1);
      /* reset payment modals */
      setShowMpesa(false); setMpesaStep("phone"); setMpesaPhone(""); setMpesaStatus(null);
      setShowCard(false);  setCardStep("form");   setCardNum(""); setCardExp(""); setCardCvv(""); setCardName("");
      setBusy(false);
      addToast("success","Sale Recorded!",fmtMoney(total,cur)+" · "+sale.items.length+" item(s)");
    }, 400);
  }

  /* ── M-Pesa STK Push handler ─────────────────────────────── */
  function doMpesaSTKPush() {
    var ph = mpesaPhone.trim();
    if (!ph) { addToast("warning","Phone Required","Enter customer phone number"); return; }
    /* Basic Kenyan phone validation */
    var digits = ph.replace(/\D/g,"");
    if (digits.length < 9) { addToast("error","Invalid Phone","Enter a valid phone number"); return; }

    setMpesaBusy(true);
    setMpesaStep("waiting");

    /*
     * PRODUCTION:
     * fetch("/api/payments/mpesa/stkpush", {
     *   method:"POST",
     *   headers:{ "Content-Type":"application/json", "Authorization":"Bearer "+token },
     *   body: JSON.stringify({ phone:ph, amount:total, saleId: currentSaleId, reference: "DukaPro" })
     * })
     * .then(r=>r.json())
     * .then(data=>{
     *   if(!data.success) throw new Error(data.message);
     *   startMpesaPolling(data.checkoutRequestId);
     * });
     *
     * DEMO — simulate the full STK Push → PIN → callback flow:
     */
    setMpesaBusy(false);

    /* Simulate Daraja polling: after 4 seconds, customer "enters PIN" → success */
    var tick = 0;
    var interval = setInterval(function() {
      tick++;
      /* Simulate 80% success, 20% cancel */
      if (tick >= 4) {
        clearInterval(interval);
        var success = Math.random() > 0.2;
        if (success) {
          var receipt = "QJF" + Math.random().toString(36).slice(2,8).toUpperCase();
          setMpesaStatus({ status:"completed", receipt:receipt, amount:total, phone:ph });
          setMpesaStep("success");
          addToast("success","M-Pesa Confirmed","Receipt: "+receipt);
        } else {
          setMpesaStatus({ status:"failed", reason:"Request cancelled by user" });
          setMpesaStep("failed");
          addToast("error","M-Pesa Failed","Customer cancelled the request");
        }
      }
    }, 1000);
  }

  /* ── Card payment handler ────────────────────────────────── */
  function doCardPayment() {
    var stripped = cardNum.replace(/\s/g,"");
    if (stripped.length < 13) { addToast("error","Invalid Card","Enter full card number"); return; }
    if (!cardExp.includes("/")) { addToast("error","Invalid Expiry","Use MM/YY format"); return; }
    if (!cardCvv) { addToast("error","CVV Required","Enter the card CVV"); return; }

    setCardBusy(true);
    setCardStep("processing");

    /*
     * PRODUCTION (Stripe):
     * 1. POST /api/payments/card/intent → get clientSecret
     * 2. stripe.confirmCardPayment(clientSecret, { payment_method:{ card: cardElement } })
     * 3. On success → completeSale("card", paymentIntentId)
     *
     * DEMO — simulate card authorisation:
     */
    setTimeout(function() {
      setCardBusy(false);
      /* Simulate 90% approval */
      var approved = Math.random() > 0.1;
      if (approved) {
        setCardStatus({ status:"approved" });
        setCardStep("success");
        addToast("success","Card Approved","Transaction authorised");
      } else {
        setCardStatus({ status:"declined" });
        setCardStep("failed");
        addToast("error","Card Declined","Insufficient funds or wrong details");
      }
    }, 2200);
  }

  var payMethods = [["cash","💵 Cash"],["mpesa","📱 M-Pesa"],["card","💳 Card"],["credit","📒 Credit"]];

  /* ── shared card header style ── */
  var cardHeaderStyle = {
    padding:"0.85rem 1rem", background:C.ink, color:"white",
    display:"flex", justifyContent:"space-between", alignItems:"center",
    borderRadius:"16px 16px 0 0", flexShrink:0,
  };

  /* ── shared card container style ── */
  var cardStyle = {
    background:C.white, border:"1px solid "+C.sand2, borderRadius:16,
    display:"flex", flexDirection:"column", overflow:"hidden",
    boxShadow:"0 2px 16px rgba(0,0,0,0.08)", height:"100%",
  };

  var inStockCount = filtered.filter(function(i){ return i.qty > 0; }).length;

  return (
    <div>
      {/* ── PAGE TITLE BAR ── */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"1rem", flexWrap:"wrap", gap:8 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ background:C.ink, borderRadius:12, padding:"6px 14px", display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ fontSize:12, color:"rgba(255,255,255,0.5)", fontWeight:600 }}>Items available:</span>
            <span style={{ fontFamily:"'Outfit',sans-serif", fontSize:15, fontWeight:800, color:C.goldL }}>{inStockCount}</span>
          </div>
          <div style={{ background:cartQty > 0 ? C.green : C.sand, borderRadius:12, padding:"6px 14px", display:"flex", alignItems:"center", gap:8, transition:"background 0.3s" }}>
            <span style={{ fontSize:12, color: cartQty > 0 ? "rgba(255,255,255,0.7)" : C.sand4, fontWeight:600 }}>Cart:</span>
            <span style={{ fontFamily:"'Outfit',sans-serif", fontSize:15, fontWeight:800, color: cartQty > 0 ? "white" : C.sand4 }}>{cartQty} items · {fmtMoney(total,cur)}</span>
          </div>
        </div>
        <div style={{ display:"flex", gap:6 }}>
          <button onClick={function(){setViewMode("grid");}} title="Grid view"
            style={{ width:34, height:34, borderRadius:8, border:"1.5px solid "+(viewMode==="grid"?C.gold:C.sand2), background:viewMode==="grid"?C.goldPale:"white", cursor:"pointer", fontSize:15, display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.15s" }}>⊞</button>
          <button onClick={function(){setViewMode("list");}} title="List view"
            style={{ width:34, height:34, borderRadius:8, border:"1.5px solid "+(viewMode==="list"?C.gold:C.sand2), background:viewMode==="list"?C.goldPale:"white", cursor:"pointer", fontSize:15, display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.15s" }}>☰</button>
        </div>
      </div>

      {/* ── TWIN CARD LAYOUT ── */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 340px", gap:"1rem", height:"calc(100vh - 200px)", minHeight:500 }}>

        {/* ════ SALES ITEMS CARD ════ */}
        <div style={cardStyle}>
          {/* Header */}
          <div style={cardHeaderStyle}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:32, height:32, borderRadius:9, background:"rgba(255,255,255,0.1)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>🏪</div>
              <div>
                <div style={{ fontFamily:"'Outfit',sans-serif", fontWeight:800, fontSize:14, lineHeight:1 }}>Sales Items</div>
                <div style={{ fontSize:10, color:"rgba(255,255,255,0.45)", marginTop:2 }}>Tap any item to add to cart</div>
              </div>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <span style={{ background:"rgba(255,255,255,0.12)", color:"rgba(255,255,255,0.8)", padding:"2px 10px", borderRadius:99, fontSize:11, fontWeight:700 }}>
                {filtered.length} item{filtered.length!==1?"s":""}
              </span>
            </div>
          </div>

          {/* Search bar */}
          <div style={{ padding:"0.75rem 1rem", borderBottom:"1px solid "+C.sand, flexShrink:0 }}>
            <div style={{ position:"relative" }}>
              <span style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)", color:C.sand4, fontSize:13, pointerEvents:"none" }}>🔍</span>
              <input value={search} onChange={function(e){setSearch(e.target.value);}}
                placeholder={"Search "+items.length+" products..."}
                style={{ width:"100%", paddingLeft:32, padding:"0.6rem 0.85rem 0.6rem 32px",
                  border:"1.5px solid "+C.sand2, borderRadius:9, fontSize:13,
                  fontFamily:"'Nunito',sans-serif", background:C.cream, color:C.ink,
                  outline:"none", boxSizing:"border-box" }}
                onFocus={function(e){e.currentTarget.style.borderColor=C.gold;e.currentTarget.style.background=C.white;}}
                onBlur={function(e){e.currentTarget.style.borderColor=C.sand2;e.currentTarget.style.background=C.cream;}}/>
              {search && (
                <button onClick={function(){setSearch("");}}
                  style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:C.sand4, fontSize:15, lineHeight:1 }}>✕</button>
              )}
            </div>
          </div>

          {/* Category pills */}
          <div style={{ padding:"0.6rem 1rem", borderBottom:"1px solid "+C.sand, display:"flex", gap:6, flexWrap:"nowrap", overflowX:"auto", flexShrink:0 }}>
            {cats.map(function(cat) {
              var active = posCat === cat;
              var cnt = cat === "all" ? items.length : items.filter(function(i){return i.cat===cat;}).length;
              return (
                <button key={cat} onClick={function(){setPosCat(cat);}}
                  style={{ padding:"5px 13px", borderRadius:99, fontSize:11, fontWeight:700, flexShrink:0, whiteSpace:"nowrap",
                    border:"1.5px solid "+(active?C.gold:C.sand2), background:active?C.gold:"white",
                    color:active?"white":C.inkSoft, cursor:"pointer", transition:"all 0.15s",
                    display:"flex", alignItems:"center", gap:5 }}>
                  {cat==="all"?"🏪 All":cat}
                  <span style={{ background:active?"rgba(255,255,255,0.25)":"rgba(0,0,0,0.08)", borderRadius:99, padding:"0px 5px", fontSize:10, fontWeight:700 }}>{cnt}</span>
                </button>
              );
            })}
          </div>

          {/* Items grid / list — scrollable body */}
          <div style={{ flex:1, overflowY:"auto", padding:"0.85rem" }}>
            {!filtered.length ? (
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"100%", color:C.sand4, gap:8 }}>
                <div style={{ fontSize:40 }}>🔍</div>
                <div style={{ fontSize:13, fontWeight:600 }}>No items match "{search}"</div>
                <button onClick={function(){setSearch("");setPosCat("all");}} style={{ background:"none", border:"none", cursor:"pointer", color:C.gold, fontWeight:700, fontSize:12 }}>Clear filter</button>
              </div>
            ) : viewMode === "grid" ? (
              /* GRID VIEW */
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(140px,1fr))", gap:10 }}>
                {filtered.map(function(item) {
                  var isLow   = item.qty > 0 && item.qty <= (item.low||5);
                  var isOut   = item.qty === 0;
                  var inCart  = cartQtyFor(item.id);
                  var isFlash = lastAdded === item.id;
                  return (
                    <div key={item.id} onClick={function(){ if(!isOut) addToCart(item); }}
                      style={{
                        background: isFlash ? C.goldPale : isOut ? C.sand : C.white,
                        border:"2px solid "+(inCart > 0 ? C.gold : isOut ? C.sand2 : C.sand2),
                        borderRadius:14, padding:"0.9rem 0.8rem",
                        cursor:isOut?"not-allowed":"pointer", opacity:isOut?0.55:1,
                        transition:"all 0.18s", position:"relative", userSelect:"none",
                      }}
                      onMouseEnter={function(e){ if(!isOut){ e.currentTarget.style.borderColor=C.gold; e.currentTarget.style.boxShadow="0 6px 24px "+C.goldGlow; e.currentTarget.style.transform="translateY(-3px)"; }}}
                      onMouseLeave={function(e){ e.currentTarget.style.borderColor=inCart>0?C.gold:C.sand2; e.currentTarget.style.boxShadow="none"; e.currentTarget.style.transform="translateY(0)"; }}>

                      {/* In-cart badge */}
                      {inCart > 0 && (
                        <div style={{ position:"absolute", top:-7, right:-7, background:C.green, color:"white", width:22, height:22, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:800, border:"2px solid "+C.white, zIndex:2 }}>{inCart}</div>
                      )}
                      {/* Low stock badge */}
                      {isLow && !isOut && (
                        <div style={{ position:"absolute", top:6, left:6, background:C.red, color:"white", fontSize:9, padding:"1px 6px", borderRadius:4, fontWeight:700 }}>LOW</div>
                      )}
                      {/* Out of stock overlay */}
                      {isOut && (
                        <div style={{ position:"absolute", inset:0, background:"rgba(255,255,255,0.6)", borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", zIndex:1 }}>
                          <span style={{ fontSize:10, fontWeight:800, color:C.sand4, background:C.sand2, padding:"2px 8px", borderRadius:6 }}>OUT</span>
                        </div>
                      )}

                      <div style={{ fontSize:"2rem", marginBottom:6, textAlign:"center", display:"flex", alignItems:"center", justifyContent:"center" }}>{renderIcon(item.name,"2rem")}</div>
                      <div style={{ fontSize:12, fontWeight:700, lineHeight:1.3, marginBottom:4, color:C.ink, textAlign:"center" }}>{item.name}</div>
                      <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:14, fontWeight:900, color:C.gold, textAlign:"center" }}>{fmtMoney(item.sell,cur)}</div>
                      <div style={{ fontSize:10, color:C.sand4, marginTop:3, textAlign:"center" }}>
                        {isOut ? "Out of stock" : item.qty+" "+( item.unit||"pcs")+" left"}
                      </div>

                      {/* Add button */}
                      {!isOut && (
                        <div style={{ marginTop:8, display:"flex", justifyContent:"center" }}>
                          <div style={{ background: inCart>0 ? C.green : C.ink, color:"white", borderRadius:8, padding:"4px 14px", fontSize:11, fontWeight:700, display:"flex", alignItems:"center", gap:5, transition:"background 0.2s" }}>
                            {inCart>0 ? "✓ Added ("+inCart+")" : "+ Add to Cart"}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              /* LIST VIEW */
              <div style={{ display:"flex", flexDirection:"column", gap:1 }}>
                {filtered.map(function(item) {
                  var isLow  = item.qty > 0 && item.qty <= (item.low||5);
                  var isOut  = item.qty === 0;
                  var inCart = cartQtyFor(item.id);
                  var isFlash = lastAdded === item.id;
                  return (
                    <div key={item.id} onClick={function(){ if(!isOut) addToCart(item); }}
                      style={{
                        display:"flex", alignItems:"center", gap:12,
                        padding:"0.7rem 0.85rem", borderRadius:11,
                        background: isFlash ? C.goldPale : "transparent",
                        border:"1.5px solid "+(inCart > 0 ? C.gold : "transparent"),
                        cursor:isOut?"not-allowed":"pointer", opacity:isOut?0.55:1, transition:"all 0.15s",
                      }}
                      onMouseEnter={function(e){ if(!isOut){ e.currentTarget.style.background=C.cream; e.currentTarget.style.borderColor=C.gold; }}}
                      onMouseLeave={function(e){ e.currentTarget.style.background=isFlash?C.goldPale:"transparent"; e.currentTarget.style.borderColor=inCart>0?C.gold:"transparent"; }}>

                      {/* Emoji */}
                      <div style={{ width:42, height:42, borderRadius:10, background:C.sand, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.4rem", flexShrink:0 }}>{renderIcon(item.name,"1.2rem")}</div>

                      {/* Info */}
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontSize:13, fontWeight:700, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{item.name}</div>
                        <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:2 }}>
                          <span style={{ fontSize:10, color:C.sand4 }}>{item.cat}</span>
                          {isLow && !isOut && <Badge c="red">Low</Badge>}
                          {isOut && <Badge c="gray">Out</Badge>}
                        </div>
                      </div>

                      {/* Stock qty */}
                      <div style={{ textAlign:"center", minWidth:50 }}>
                        <div style={{ fontSize:12, fontWeight:700, color:isOut?C.sand4:isLow?C.red:C.green }}>{item.qty}</div>
                        <div style={{ fontSize:9, color:C.sand4 }}>{item.unit||"pcs"}</div>
                      </div>

                      {/* Price */}
                      <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:14, fontWeight:900, color:C.gold, minWidth:80, textAlign:"right" }}>{fmtMoney(item.sell,cur)}</div>

                      {/* Cart indicator / add btn */}
                      <div style={{ minWidth:76, display:"flex", justifyContent:"flex-end" }}>
                        {isOut ? (
                          <span style={{ fontSize:10, color:C.sand4, fontWeight:700 }}>—</span>
                        ) : inCart > 0 ? (
                          <div style={{ background:C.green, color:"white", borderRadius:8, padding:"4px 10px", fontSize:11, fontWeight:800, display:"flex", alignItems:"center", gap:4 }}>
                            ✓ {inCart}
                          </div>
                        ) : (
                          <div style={{ background:C.ink, color:"white", borderRadius:8, padding:"4px 10px", fontSize:11, fontWeight:700 }}>+ Add</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer: stock summary bar */}
          <div style={{ padding:"0.6rem 1rem", borderTop:"1px solid "+C.sand, background:C.cream, display:"flex", gap:16, flexShrink:0, flexWrap:"wrap" }}>
            <span style={{ fontSize:11, color:C.sand4 }}>
              <span style={{ fontWeight:700, color:C.ink }}>{filtered.filter(function(i){return i.qty>0;}).length}</span> in stock
            </span>
            <span style={{ fontSize:11, color:C.sand4 }}>
              <span style={{ fontWeight:700, color:C.red }}>{filtered.filter(function(i){return i.qty===0;}).length}</span> out of stock
            </span>
            <span style={{ fontSize:11, color:C.sand4 }}>
              <span style={{ fontWeight:700, color:C.gold }}>{filtered.filter(function(i){return i.qty>0&&i.qty<=(i.low||5);}).length}</span> low
            </span>
            {cartQty > 0 && (
              <span style={{ fontSize:11, marginLeft:"auto" }}>
                <span style={{ fontWeight:700, color:C.green }}>{cart.length} line{cart.length!==1?"s":""}</span> in cart
              </span>
            )}
          </div>
        </div>

        {/* ════ SALE CART CARD ════ */}
        <div style={cardStyle}>
          {/* Header */}
          <div style={cardHeaderStyle}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:32, height:32, borderRadius:9, background:"rgba(255,255,255,0.1)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>🛒</div>
              <div>
                <div style={{ fontFamily:"'Outfit',sans-serif", fontWeight:800, fontSize:14, lineHeight:1 }}>Sale Cart</div>
                <div style={{ fontSize:10, color:"rgba(255,255,255,0.45)", marginTop:2 }}>Current transaction</div>
              </div>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:6 }}>
              <span style={{ background: cartQty>0 ? C.gold : "rgba(255,255,255,0.12)", padding:"2px 10px", borderRadius:99, fontSize:11, fontWeight:700, color:"white", transition:"background 0.3s" }}>
                {cartQty} item{cartQty!==1?"s":""}
              </span>
              {cart.length > 0 && (
                <button onClick={function(){setCart([]);}} title="Clear cart"
                  style={{ background:"rgba(220,38,38,0.2)", border:"none", borderRadius:6, width:26, height:26, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, color:"#fca5a5" }}>✕</button>
              )}
            </div>
          </div>

          {/* Customers row */}
          <div style={{ padding:"0.65rem 1rem", borderBottom:"1px solid "+C.sand, display:"flex", alignItems:"center", gap:8, flexShrink:0, background:"rgba(255,255,255,0.5)" }}>
            <span style={{ fontSize:12, fontWeight:700, color:C.sand4, marginRight:2 }}>👥</span>
            <span style={{ fontSize:11, fontWeight:700, color:C.inkSoft }}>Customers:</span>
            <button onClick={function(){setCust(function(c){return Math.max(1,c-1);});}}
              style={{ width:28, height:28, borderRadius:8, border:"1.5px solid "+C.sand2, background:"white", cursor:"pointer", fontWeight:700, fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.1s" }}
              onMouseEnter={function(e){e.currentTarget.style.borderColor=C.gold;}}
              onMouseLeave={function(e){e.currentTarget.style.borderColor=C.sand2;}}>−</button>
            <span style={{ fontFamily:"'Outfit',sans-serif", fontWeight:900, fontSize:17, minWidth:26, textAlign:"center", color:C.ink }}>{customers}</span>
            <button onClick={function(){setCust(function(c){return c+1;});}}
              style={{ width:28, height:28, borderRadius:8, border:"1.5px solid "+C.sand2, background:"white", cursor:"pointer", fontWeight:700, fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.1s" }}
              onMouseEnter={function(e){e.currentTarget.style.borderColor=C.gold;}}
              onMouseLeave={function(e){e.currentTarget.style.borderColor=C.sand2;}}>+</button>
          </div>

          {/* Cart items — scrollable */}
          <div style={{ flex:1, overflowY:"auto" }}>
            {!cart.length ? (
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"100%", color:C.sand4, gap:8 }}>
                <div style={{ fontSize:40 }}>🛒</div>
                <div style={{ fontSize:13, fontWeight:600, color:C.sand4 }}>Cart is empty</div>
                <div style={{ fontSize:11, color:C.sand3 }}>Pick items from the left panel</div>
              </div>
            ) : (
              <div>
                {cart.map(function(c, idx) {
                  var stockItem = items.find(function(i){ return i.id === c.itemId; });
                  var maxQ = stockItem ? stockItem.qty : 999;
                  return (
                    <div key={c.itemId}
                      style={{ display:"flex", alignItems:"center", gap:8, padding:"0.65rem 1rem",
                        borderBottom:"1px solid "+C.sand,
                        background: idx % 2 === 0 ? C.white : C.cream, transition:"background 0.15s" }}
                      onMouseEnter={function(e){e.currentTarget.style.background=C.goldPale;}}
                      onMouseLeave={function(e){e.currentTarget.style.background=idx%2===0?C.white:C.cream;}}>

                      {/* Item emoji */}
                      <div style={{ width:30, height:30, borderRadius:8, background:C.sand, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.1rem", flexShrink:0 }}>
                        {stockItem ? renderIcon(stockItem.name,"1rem") : renderIcon("default","1rem")}
                      </div>

                      {/* Name + unit price */}
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontSize:12, fontWeight:700, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", color:C.ink }}>{c.name}</div>
                        <div style={{ fontSize:10, color:C.sand4, marginTop:1 }}>{fmtMoney(c.price,cur)} each</div>
                      </div>

                      {/* Qty controls */}
                      <div style={{ display:"flex", alignItems:"center", gap:4 }}>
                        <button onClick={function(){adjQty(c.itemId,-1);}}
                          style={{ width:22, height:22, borderRadius:6, border:"1.5px solid "+C.sand2, background:"white", cursor:"pointer", fontSize:12, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.1s" }}
                          onMouseEnter={function(e){e.currentTarget.style.borderColor=C.red;e.currentTarget.style.color=C.red;}}
                          onMouseLeave={function(e){e.currentTarget.style.borderColor=C.sand2;e.currentTarget.style.color=C.ink;}}>−</button>
                        <span style={{ fontSize:13, fontWeight:800, minWidth:20, textAlign:"center", color:C.ink }}>{c.qty}</span>
                        <button onClick={function(){adjQty(c.itemId, 1);}}
                          style={{ width:22, height:22, borderRadius:6, border:"1.5px solid "+C.sand2, background:"white", cursor:"pointer", fontSize:12, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.1s" }}
                          onMouseEnter={function(e){e.currentTarget.style.borderColor=C.green;e.currentTarget.style.color=C.green;}}
                          onMouseLeave={function(e){e.currentTarget.style.borderColor=C.sand2;e.currentTarget.style.color=C.ink;}}
                          disabled={c.qty >= maxQ}>+</button>
                      </div>

                      {/* Line total */}
                      <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:13, fontWeight:800, minWidth:70, textAlign:"right", color:C.ink }}>{fmtMoney(c.price*c.qty,cur)}</div>

                      {/* Remove */}
                      <button onClick={function(){setCart(function(prev){return prev.filter(function(x){return x.itemId!==c.itemId;});});}}
                        style={{ background:"none", border:"none", cursor:"pointer", color:C.sand3, fontSize:14, padding:"2px 0", transition:"color 0.15s", flexShrink:0 }}
                        onMouseEnter={function(e){e.currentTarget.style.color=C.red;}}
                        onMouseLeave={function(e){e.currentTarget.style.color=C.sand3;}}>✕</button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── CART FOOTER ── */}
          <div style={{ padding:"0.9rem 1rem", borderTop:"1px solid "+C.sand2, background:C.white, flexShrink:0 }}>
            {/* Totals */}
            {cart.length > 0 && (
              <div style={{ marginBottom:10, background:C.cream, borderRadius:10, padding:"8px 12px", border:"1px solid "+C.sand2 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, padding:"2px 0" }}>
                  <span style={{ fontWeight:600, color:C.sand4 }}>Subtotal</span>
                  <span style={{ fontWeight:700 }}>{fmtMoney(subTotal,cur)}</span>
                </div>
                {discAmt > 0 && (
                  <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, padding:"2px 0" }}>
                    <span style={{ fontWeight:600, color:C.sand4 }}>Discount</span>
                    <span style={{ fontWeight:700, color:C.red }}>− {fmtMoney(discAmt,cur)}</span>
                  </div>
                )}
                <div style={{ display:"flex", justifyContent:"space-between", borderTop:"1.5px solid "+C.sand2, marginTop:5, paddingTop:7 }}>
                  <span style={{ fontFamily:"'Outfit',sans-serif", fontWeight:800, fontSize:15 }}>TOTAL</span>
                  <span style={{ fontFamily:"'Outfit',sans-serif", fontWeight:900, fontSize:15, color:C.ink }}>{fmtMoney(total,cur)}</span>
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", marginTop:3 }}>
                  <span style={{ fontSize:10, color:C.sand4 }}>Gross Profit</span>
                  <span style={{ fontSize:11, fontWeight:700, color:profit>=0?C.green:C.red }}>{fmtMoney(profit,cur)}</span>
                </div>
              </div>
            )}

            {/* Discount */}
            <div style={{ display:"flex", gap:6, marginBottom:9 }}>
              <div style={{ flex:1, position:"relative" }}>
                <span style={{ position:"absolute", left:9, top:"50%", transform:"translateY(-50%)", fontSize:11, color:C.sand4, pointerEvents:"none" }}>🏷️</span>
                <input value={discount} onChange={function(e){setDiscount(e.target.value);}} type="number" placeholder="Discount" min="0"
                  style={{ width:"100%", paddingLeft:28, padding:"0.48rem 0.7rem 0.48rem 28px", border:"1.5px solid "+C.sand2, borderRadius:8, fontSize:12, fontFamily:"'Nunito',sans-serif", background:C.cream, outline:"none", boxSizing:"border-box" }}
                  onFocus={function(e){e.currentTarget.style.borderColor=C.gold;}}
                  onBlur={function(e){e.currentTarget.style.borderColor=C.sand2;}}/>
              </div>
              <select value={discType} onChange={function(e){setDiscType(e.target.value);}}
                style={{ padding:"0.48rem 0.6rem", border:"1.5px solid "+C.sand2, borderRadius:8, fontSize:12, fontFamily:"'Nunito',sans-serif", background:C.cream, outline:"none", cursor:"pointer" }}>
                <option value="fixed">{cur}</option>
                <option value="pct">%</option>
              </select>
            </div>

            {/* ── Payment method selector ── */}
            <div style={{ marginBottom:9 }}>
              <div style={{ fontSize:10, fontWeight:700, color:C.sand4, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:5 }}>Payment Method</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:5 }}>
                {payMethods.map(function(pm) {
                  var active = payMethod === pm[0];
                  var borderC = active ? (pm[0]==="mpesa"?"#16a34a":pm[0]==="card"?"#0284c7":C.gold) : C.sand2;
                  var bgC     = active ? (pm[0]==="mpesa"?C.greenPale:pm[0]==="card"?C.skyPale:C.goldPale) : "white";
                  var textC   = active ? (pm[0]==="mpesa"?C.green:pm[0]==="card"?C.sky:C.gold) : C.inkSoft;
                  return (
                    <button key={pm[0]} onClick={function(){setPay(pm[0]);}}
                      style={{ padding:"7px 6px", borderRadius:9, border:"2px solid "+borderC,
                        background:bgC, color:textC, fontSize:12, fontWeight:700, cursor:"pointer",
                        transition:"all 0.15s", display:"flex", alignItems:"center", justifyContent:"center", gap:5 }}>
                      {pm[1]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ── Complete Sale button ── */}
            <button onClick={function(){
                if (!cart.length) return;
                if (payMethod === "mpesa") { setShowMpesa(true); }
                else if (payMethod === "card") { setShowCard(true); }
                else { completeSale("cash", null); }
              }}
              disabled={busy||!cart.length}
              style={{ width:"100%", padding:"0.9rem", border:"none", borderRadius:12, fontSize:14,
                fontWeight:800, fontFamily:"'Outfit',sans-serif", cursor:(!cart.length||busy)?"not-allowed":"pointer",
                transition:"all 0.2s", display:"flex", alignItems:"center", justifyContent:"center", gap:8,
                background: !cart.length||busy ? C.sand :
                  payMethod==="mpesa" ? C.green : payMethod==="card" ? C.sky : C.green,
                color: !cart.length||busy ? C.sand4 : "white",
                boxShadow: !cart.length||busy ? "none" :
                  payMethod==="mpesa" ? "0 4px 20px rgba(22,163,74,0.35)" :
                  payMethod==="card"  ? "0 4px 20px rgba(2,132,199,0.35)" :
                  "0 4px 20px rgba(22,163,74,0.35)" }}
              onMouseEnter={function(e){ if(cart.length&&!busy){ e.currentTarget.style.transform="translateY(-1px)"; e.currentTarget.style.filter="brightness(0.9)"; }}}
              onMouseLeave={function(e){ e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.filter="brightness(1)"; }}>
              {busy ? "Processing..." :
               !cart.length ? "✅ Complete Sale" :
               payMethod==="mpesa" ? "📱 Pay via M-Pesa — "+fmtMoney(total,cur) :
               payMethod==="card"  ? "💳 Pay via Card — "+fmtMoney(total,cur) :
               "✅ Complete Sale — "+fmtMoney(total,cur)}
            </button>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          M-PESA STK PUSH MODAL
      ══════════════════════════════════════════ */}
      {showMpesa && (
        <div style={{ position:"fixed", inset:0, background:"rgba(28,25,23,0.65)", backdropFilter:"blur(4px)",
          zIndex:999, display:"flex", alignItems:"center", justifyContent:"center", padding:"1rem" }}>
          <div style={{ background:C.white, borderRadius:20, width:"100%", maxWidth:400,
            boxShadow:"0 40px 80px rgba(0,0,0,0.3)", overflow:"hidden", animation:"modalIn 0.25s ease" }}>

            {/* M-Pesa header */}
            <div style={{ background:"#16a34a", padding:"1.4rem 1.5rem", display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ width:48, height:48, borderRadius:14, background:"rgba(255,255,255,0.15)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.6rem", flexShrink:0 }}>📱</div>
              <div>
                <div style={{ fontFamily:"'Outfit',sans-serif", fontWeight:900, fontSize:"1.15rem", color:"white" }}>Lipa Na M-Pesa</div>
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.75)", marginTop:2 }}>Safaricom STK Push payment</div>
              </div>
              <button onClick={function(){setShowMpesa(false);setMpesaStep("phone");setMpesaPhone("");setMpesaStatus(null);}}
                style={{ marginLeft:"auto", background:"rgba(255,255,255,0.15)", border:"none", borderRadius:8, width:30, height:30, cursor:"pointer", color:"white", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
            </div>

            <div style={{ padding:"1.4rem 1.5rem" }}>

              {/* Amount banner */}
              <div style={{ background:C.greenPale, borderRadius:12, padding:"10px 14px", display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"1.2rem", border:"1px solid #bbf7d0" }}>
                <span style={{ fontSize:12, fontWeight:600, color:"#15803d" }}>Amount to Pay</span>
                <span style={{ fontFamily:"'Outfit',sans-serif", fontWeight:900, fontSize:"1.3rem", color:"#16a34a" }}>{fmtMoney(total,cur)}</span>
              </div>

              {/* ── STEP 1: Enter phone ── */}
              {mpesaStep === "phone" && (
                <div>
                  <div style={{ fontSize:13, color:C.inkSoft, marginBottom:"1rem", lineHeight:1.5 }}>
                    Enter the customer's M-Pesa phone number. They will receive a prompt to enter their PIN.
                  </div>
                  <div style={{ marginBottom:"1.2rem" }}>
                    <div style={{ fontSize:11, fontWeight:700, color:C.inkSoft, marginBottom:5 }}>Customer Phone Number</div>
                    <div style={{ position:"relative" }}>
                      <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", fontSize:14, color:C.sand4, pointerEvents:"none" }}>📱</span>
                      <input
                        autoFocus
                        type="tel"
                        value={mpesaPhone}
                        onChange={function(e){setMpesaPhone(e.target.value);}}
                        placeholder="0712 345 678"
                        maxLength={13}
                        style={{ width:"100%", paddingLeft:38, padding:"0.85rem 1rem 0.85rem 38px",
                          border:"2px solid #16a34a", borderRadius:10, fontSize:"1.05rem",
                          fontFamily:"'Nunito',sans-serif", color:C.ink, outline:"none",
                          background:"white", boxSizing:"border-box", fontWeight:600,
                          letterSpacing:"0.04em" }}
                        onKeyDown={function(e){ if(e.key==="Enter") doMpesaSTKPush(); }}
                      />
                    </div>
                    <div style={{ fontSize:10, color:C.sand4, marginTop:5 }}>Accepted: 07XX XXX XXX or +254 7XX XXX XXX</div>
                  </div>
                  <div style={{ display:"flex", gap:10 }}>
                    <button onClick={function(){setShowMpesa(false);}}
                      style={{ flex:1, padding:"0.75rem", background:C.sand, border:"none", borderRadius:10, fontSize:13, fontWeight:700, cursor:"pointer" }}>Cancel</button>
                    <button onClick={doMpesaSTKPush} disabled={!mpesaPhone.trim()||mpesaBusy}
                      style={{ flex:2, padding:"0.75rem", background:mpesaPhone.trim()&&!mpesaBusy?"#16a34a":C.sand,
                        color:mpesaPhone.trim()&&!mpesaBusy?"white":C.sand4, border:"none", borderRadius:10,
                        fontSize:13, fontWeight:800, fontFamily:"'Outfit',sans-serif", cursor:mpesaPhone.trim()&&!mpesaBusy?"pointer":"not-allowed",
                        transition:"all 0.2s", display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
                      {mpesaBusy ? "Sending..." : "📤 Send M-Pesa Request"}
                    </button>
                  </div>
                </div>
              )}

              {/* ── STEP 2: Waiting for PIN ── */}
              {mpesaStep === "waiting" && (
                <div style={{ textAlign:"center", padding:"0.5rem 0 1rem" }}>
                  <div style={{ display:"inline-block", width:64, height:64, borderRadius:"50%",
                    border:"4px solid #bbf7d0", borderTopColor:"#16a34a",
                    animation:"spin 0.9s linear infinite", marginBottom:"1.2rem" }}/>
                  <div style={{ fontFamily:"'Outfit',sans-serif", fontWeight:800, fontSize:"1.05rem", color:C.ink, marginBottom:6 }}>Waiting for Customer PIN</div>
                  <div style={{ fontSize:12, color:C.inkSoft, lineHeight:1.6, marginBottom:"1.2rem" }}>
                    A payment request of <strong>{fmtMoney(total,cur)}</strong> has been sent to<br/>
                    <strong style={{color:"#16a34a"}}>{mpesaPhone}</strong>.<br/><br/>
                    Ask the customer to check their phone and enter their <strong>M-Pesa PIN</strong> to complete.
                  </div>
                  <div style={{ background:C.greenPale, borderRadius:10, padding:"10px 14px", marginBottom:"1rem", border:"1px solid #bbf7d0", display:"flex", alignItems:"center", gap:10 }}>
                    <span style={{ fontSize:18 }}>💬</span>
                    <span style={{ fontSize:12, color:"#15803d", fontWeight:600, textAlign:"left" }}>
                      "Check your phone — enter your M-Pesa PIN to pay {fmtMoney(total,cur)}"
                    </span>
                  </div>
                  {mpesaStatus && mpesaStatus.status === "pending" && (
                    <div style={{ fontSize:11, color:C.sand4 }}>Checking status... (auto-refreshes)</div>
                  )}
                  <button onClick={function(){setMpesaStep("phone");setMpesaStatus(null);}}
                    style={{ background:"none", border:"none", color:C.sand4, cursor:"pointer", fontSize:12, marginTop:8, textDecoration:"underline" }}>
                    ← Change phone number
                  </button>
                </div>
              )}

              {/* ── STEP 3: Success ── */}
              {mpesaStep === "success" && mpesaStatus && (
                <div style={{ textAlign:"center", padding:"0.5rem 0 0.5rem" }}>
                  <div style={{ fontSize:52, marginBottom:10 }}>✅</div>
                  <div style={{ fontFamily:"'Outfit',sans-serif", fontWeight:900, fontSize:"1.1rem", color:"#16a34a", marginBottom:4 }}>Payment Confirmed!</div>
                  <div style={{ fontSize:12, color:C.inkSoft, marginBottom:"1rem" }}>M-Pesa transaction complete</div>
                  <div style={{ background:C.greenPale, borderRadius:12, padding:"12px 16px", border:"1px solid #bbf7d0", textAlign:"left", marginBottom:"1.2rem" }}>
                    {[
                      ["Receipt No.", mpesaStatus.receipt || "—"],
                      ["Amount Paid", fmtMoney(mpesaStatus.amount||total,cur)],
                      ["Phone", mpesaPhone],
                    ].map(function(row){ return (
                      <div key={row[0]} style={{ display:"flex", justifyContent:"space-between", padding:"4px 0", borderBottom:"1px solid #bbf7d0" }}>
                        <span style={{ fontSize:11, color:"#15803d" }}>{row[0]}</span>
                        <span style={{ fontSize:12, fontWeight:700, color:"#166534" }}>{row[1]}</span>
                      </div>
                    ); })}
                  </div>
                  <button onClick={function(){ setShowMpesa(false); completeSale("mpesa", mpesaStatus.receipt||""); }}
                    style={{ width:"100%", padding:"0.85rem", background:"#16a34a", color:"white", border:"none", borderRadius:12, fontSize:14, fontWeight:800, fontFamily:"'Outfit',sans-serif", cursor:"pointer" }}>
                    🧾 Record Sale & Print Receipt
                  </button>
                </div>
              )}

              {/* ── STEP 3b: Failed ── */}
              {mpesaStep === "failed" && (
                <div style={{ textAlign:"center", padding:"0.5rem 0 0.5rem" }}>
                  <div style={{ fontSize:52, marginBottom:10 }}>❌</div>
                  <div style={{ fontFamily:"'Outfit',sans-serif", fontWeight:800, fontSize:"1.05rem", color:C.red, marginBottom:4 }}>Payment Failed</div>
                  <div style={{ fontSize:12, color:C.inkSoft, marginBottom:"1.2rem", lineHeight:1.5 }}>
                    {mpesaStatus && mpesaStatus.reason ? mpesaStatus.reason : "The customer cancelled or the request timed out."}
                  </div>
                  <div style={{ display:"flex", gap:10 }}>
                    <button onClick={function(){setShowMpesa(false);setMpesaStep("phone");setMpesaPhone("");setMpesaStatus(null);}}
                      style={{ flex:1, padding:"0.75rem", background:C.sand, border:"none", borderRadius:10, fontSize:13, fontWeight:700, cursor:"pointer" }}>Cancel</button>
                    <button onClick={function(){setMpesaStep("phone");setMpesaStatus(null);}}
                      style={{ flex:2, padding:"0.75rem", background:"#16a34a", color:"white", border:"none", borderRadius:10, fontSize:13, fontWeight:800, cursor:"pointer" }}>
                      🔄 Try Again
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          CARD PAYMENT MODAL
      ══════════════════════════════════════════ */}
      {showCard && (
        <div style={{ position:"fixed", inset:0, background:"rgba(28,25,23,0.65)", backdropFilter:"blur(4px)",
          zIndex:999, display:"flex", alignItems:"center", justifyContent:"center", padding:"1rem" }}>
          <div style={{ background:C.white, borderRadius:20, width:"100%", maxWidth:420,
            boxShadow:"0 40px 80px rgba(0,0,0,0.3)", overflow:"hidden", animation:"modalIn 0.25s ease" }}>

            {/* Card header */}
            <div style={{ background:C.sky, padding:"1.4rem 1.5rem", display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ width:48, height:48, borderRadius:14, background:"rgba(255,255,255,0.15)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.6rem", flexShrink:0 }}>💳</div>
              <div>
                <div style={{ fontFamily:"'Outfit',sans-serif", fontWeight:900, fontSize:"1.15rem", color:"white" }}>Card Payment</div>
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.75)", marginTop:2 }}>Visa · Mastercard · Amex</div>
              </div>
              <button onClick={function(){setShowCard(false);setCardStep("form");setCardStatus(null);}}
                style={{ marginLeft:"auto", background:"rgba(255,255,255,0.15)", border:"none", borderRadius:8, width:30, height:30, cursor:"pointer", color:"white", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
            </div>

            <div style={{ padding:"1.4rem 1.5rem" }}>
              {/* Amount banner */}
              <div style={{ background:C.skyPale, borderRadius:12, padding:"10px 14px", display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"1.2rem", border:"1px solid #bae6fd" }}>
                <span style={{ fontSize:12, fontWeight:600, color:"#0369a1" }}>Amount to Charge</span>
                <span style={{ fontFamily:"'Outfit',sans-serif", fontWeight:900, fontSize:"1.3rem", color:C.sky }}>{fmtMoney(total,cur)}</span>
              </div>

              {cardStep === "form" && (
                <div>
                  <div style={{ marginBottom:"1rem" }}>
                    <div style={{ fontSize:11, fontWeight:700, color:C.inkSoft, marginBottom:5 }}>Card Number</div>
                    <input value={cardNum} onChange={function(e){
                        var v = e.target.value.replace(/\D/g,"").slice(0,16);
                        var formatted = v.replace(/(.{4})/g,"$1 ").trim();
                        setCardNum(formatted);
                      }}
                      placeholder="1234 5678 9012 3456"
                      style={{ width:"100%", padding:"0.75rem 1rem", border:"1.5px solid "+C.sand2, borderRadius:9,
                        fontSize:"1rem", fontFamily:"'Nunito',sans-serif", letterSpacing:"0.08em", outline:"none", boxSizing:"border-box" }}
                      onFocus={function(e){e.currentTarget.style.borderColor=C.sky;}}
                      onBlur={function(e){e.currentTarget.style.borderColor=C.sand2;}}/>
                  </div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1rem", marginBottom:"1rem" }}>
                    <div>
                      <div style={{ fontSize:11, fontWeight:700, color:C.inkSoft, marginBottom:5 }}>Expiry</div>
                      <input value={cardExp} onChange={function(e){
                          var v = e.target.value.replace(/\D/g,"").slice(0,4);
                          if (v.length > 2) v = v.slice(0,2)+"/"+v.slice(2);
                          setCardExp(v);
                        }}
                        placeholder="MM/YY"
                        maxLength={5}
                        style={{ width:"100%", padding:"0.75rem 1rem", border:"1.5px solid "+C.sand2, borderRadius:9, fontSize:"0.95rem", fontFamily:"'Nunito',sans-serif", outline:"none", boxSizing:"border-box", letterSpacing:"0.05em" }}
                        onFocus={function(e){e.currentTarget.style.borderColor=C.sky;}}
                        onBlur={function(e){e.currentTarget.style.borderColor=C.sand2;}}/>
                    </div>
                    <div>
                      <div style={{ fontSize:11, fontWeight:700, color:C.inkSoft, marginBottom:5 }}>CVV</div>
                      <input value={cardCvv} onChange={function(e){setCardCvv(e.target.value.replace(/\D/g,"").slice(0,4));}}
                        placeholder="•••"
                        maxLength={4}
                        type="password"
                        style={{ width:"100%", padding:"0.75rem 1rem", border:"1.5px solid "+C.sand2, borderRadius:9, fontSize:"0.95rem", fontFamily:"'Nunito',sans-serif", outline:"none", boxSizing:"border-box" }}
                        onFocus={function(e){e.currentTarget.style.borderColor=C.sky;}}
                        onBlur={function(e){e.currentTarget.style.borderColor=C.sand2;}}/>
                    </div>
                  </div>
                  <div style={{ marginBottom:"1.2rem" }}>
                    <div style={{ fontSize:11, fontWeight:700, color:C.inkSoft, marginBottom:5 }}>Cardholder Name</div>
                    <input value={cardName} onChange={function(e){setCardName(e.target.value.toUpperCase());}}
                      placeholder="JOHN DOE"
                      style={{ width:"100%", padding:"0.75rem 1rem", border:"1.5px solid "+C.sand2, borderRadius:9, fontSize:"0.95rem", fontFamily:"'Nunito',sans-serif", outline:"none", boxSizing:"border-box", letterSpacing:"0.04em" }}
                      onFocus={function(e){e.currentTarget.style.borderColor=C.sky;}}
                      onBlur={function(e){e.currentTarget.style.borderColor=C.sand2;}}/>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:"1.2rem" }}>
                    <span style={{ fontSize:11, color:C.sand4 }}>🔒</span>
                    <span style={{ fontSize:10, color:C.sand4 }}>Secured by Stripe · PCI DSS compliant</span>
                    <span style={{ marginLeft:"auto", fontSize:16 }}>💳 Visa Mastercard</span>
                  </div>
                  <div style={{ display:"flex", gap:10 }}>
                    <button onClick={function(){setShowCard(false);}}
                      style={{ flex:1, padding:"0.75rem", background:C.sand, border:"none", borderRadius:10, fontSize:13, fontWeight:700, cursor:"pointer" }}>Cancel</button>
                    <button onClick={doCardPayment}
                      disabled={!cardNum.trim()||!cardExp.trim()||!cardCvv.trim()||cardBusy}
                      style={{ flex:2, padding:"0.75rem", background:(!cardNum||!cardExp||!cardCvv||cardBusy)?C.sand:C.sky,
                        color:(!cardNum||!cardExp||!cardCvv||cardBusy)?C.sand4:"white", border:"none", borderRadius:10,
                        fontSize:13, fontWeight:800, fontFamily:"'Outfit',sans-serif",
                        cursor:(!cardNum||!cardExp||!cardCvv||cardBusy)?"not-allowed":"pointer",
                        transition:"all 0.2s", display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
                      {cardBusy ? "Processing..." : "💳 Charge "+fmtMoney(total,cur)}
                    </button>
                  </div>
                </div>
              )}

              {cardStep === "processing" && (
                <div style={{ textAlign:"center", padding:"1rem 0 1.5rem" }}>
                  <div style={{ display:"inline-block", width:56, height:56, borderRadius:"50%",
                    border:"4px solid #bae6fd", borderTopColor:C.sky,
                    animation:"spin 0.9s linear infinite", marginBottom:"1rem" }}/>
                  <div style={{ fontFamily:"'Outfit',sans-serif", fontWeight:800, fontSize:"1rem", color:C.ink, marginBottom:4 }}>Processing Payment...</div>
                  <div style={{ fontSize:12, color:C.inkSoft }}>Please wait, do not close this window</div>
                </div>
              )}

              {cardStep === "success" && (
                <div style={{ textAlign:"center", padding:"0.5rem 0 0.5rem" }}>
                  <div style={{ fontSize:52, marginBottom:10 }}>✅</div>
                  <div style={{ fontFamily:"'Outfit',sans-serif", fontWeight:900, fontSize:"1.1rem", color:C.sky, marginBottom:4 }}>Card Payment Approved!</div>
                  <div style={{ fontSize:12, color:C.inkSoft, marginBottom:"1.2rem" }}>Transaction authorised by Stripe</div>
                  <div style={{ background:C.skyPale, borderRadius:12, padding:"12px 16px", border:"1px solid #bae6fd", textAlign:"left", marginBottom:"1.2rem" }}>
                    {[["Card","•••• •••• •••• "+cardNum.replace(/\s/g,"").slice(-4)],["Amount",fmtMoney(total,cur)],["Status","Approved ✓"]].map(function(row){ return (
                      <div key={row[0]} style={{ display:"flex", justifyContent:"space-between", padding:"4px 0", borderBottom:"1px solid #bae6fd" }}>
                        <span style={{ fontSize:11, color:"#0369a1" }}>{row[0]}</span>
                        <span style={{ fontSize:12, fontWeight:700, color:"#0c4a6e" }}>{row[1]}</span>
                      </div>
                    ); })}
                  </div>
                  <button onClick={function(){ setShowCard(false); completeSale("card", "CARD-"+Date.now()); }}
                    style={{ width:"100%", padding:"0.85rem", background:C.sky, color:"white", border:"none", borderRadius:12, fontSize:14, fontWeight:800, fontFamily:"'Outfit',sans-serif", cursor:"pointer" }}>
                    🧾 Record Sale & Print Receipt
                  </button>
                </div>
              )}

              {cardStep === "failed" && (
                <div style={{ textAlign:"center", padding:"0.5rem 0 0.5rem" }}>
                  <div style={{ fontSize:52, marginBottom:10 }}>❌</div>
                  <div style={{ fontFamily:"'Outfit',sans-serif", fontWeight:800, fontSize:"1.05rem", color:C.red, marginBottom:"1.2rem" }}>Card Declined</div>
                  <div style={{ display:"flex", gap:10 }}>
                    <button onClick={function(){setShowCard(false);setCardStep("form");}}
                      style={{ flex:1, padding:"0.75rem", background:C.sand, border:"none", borderRadius:10, fontSize:13, fontWeight:700, cursor:"pointer" }}>Cancel</button>
                    <button onClick={function(){setCardStep("form");}}
                      style={{ flex:2, padding:"0.75rem", background:C.sky, color:"white", border:"none", borderRadius:10, fontSize:13, fontWeight:800, cursor:"pointer" }}>🔄 Try Again</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Receipt modal */}
      <Modal open={!!receipt} onClose={function(){setReceipt(null);}} title="🧾 Sale Receipt">
        {receipt && (
          <pre style={{ fontFamily:"'Courier New',monospace", fontSize:12, background:C.cream, borderRadius:10, padding:"1.1rem", border:"1px dashed "+C.sand2, whiteSpace:"pre-wrap", lineHeight:1.7 }}>
            {buildReceiptLines(receipt, settings.shopName, cur)}
          </pre>
        )}
        <div style={{ display:"flex", gap:10, marginTop:"1rem" }}>
          <Btn variant="outline" full onClick={function(){setReceipt(null);}}>Close</Btn>
          <Btn variant="gold" full onClick={function(){window.print();}}>🖨️ Print</Btn>
        </div>
      </Modal>
    </div>
  );
}

/* ── INVENTORY ───────────────────────────── */
function InventoryPage({ items, setItems, settings, addToast }) {
  var cur = settings.currency || "KES";
  var [search,  setSearch]  = useState("");
  var [catF,    setCatF]    = useState("");
  var [statusF, setStatusF] = useState("");
  var [pg,      setPg]      = useState(1);
  var [showAdd, setShowAdd] = useState(false);
  var [editId,  setEditId]  = useState(null);
  var [showST,  setShowST]  = useState(false);
  var [stCts,   setStCts]   = useState({});
  var [form,    setForm]    = useState({ name:"",cat:"Food & Grocery",buy:"",sell:"",qty:"",low:"5",unit:"pcs" });
  var PS = 20;

  var cats = Array.from(new Set(items.map(function(i){return i.cat;})));

  var filtered = useMemo(function() {
    return items.filter(function(i) {
      var mq = !search || i.name.toLowerCase().indexOf(search.toLowerCase()) >= 0 || i.cat.toLowerCase().indexOf(search.toLowerCase()) >= 0;
      var mc = !catF || i.cat === catF;
      var isLow = i.qty > 0 && i.qty <= (i.low||5);
      var isOut = i.qty === 0;
      var ms = !statusF || (statusF==="low"&&isLow) || (statusF==="out"&&isOut) || (statusF==="ok"&&!isLow&&!isOut);
      return mq && mc && ms;
    });
  }, [items, search, catF, statusF]);

  var pageItems = filtered.slice((pg-1)*PS, pg*PS);
  var stockVal  = items.reduce(function(a,i){return a+i.qty*i.buy;},0);
  var lowCnt    = items.filter(function(i){return i.qty>0&&i.qty<=(i.low||5);}).length;
  var outCnt    = items.filter(function(i){return i.qty===0;}).length;

  function fd(k) { return function(v) { setForm(function(p){ return Object.assign({},p,{[k]:v}); }); }; }

  function openAdd() { setEditId(null); setForm({ name:"",cat:"Food & Grocery",buy:"",sell:"",qty:"",low:"5",unit:"pcs" }); setShowAdd(true); }
  function openEdit(item) {
    setEditId(item.id);
    setForm({ name:item.name, cat:item.cat, buy:item.buy, sell:item.sell, qty:item.qty, low:item.low||5, unit:item.unit||"pcs" });
    setShowAdd(true);
  }

  function saveItem() {
    if (!form.name) { addToast("error","Missing Name",""); return; }
    if (!form.sell)  { addToast("error","Missing Price",""); return; }
    if (editId) {
      setItems(function(prev){ return prev.map(function(i){ return i.id===editId ? Object.assign({},i,{ name:form.name,cat:form.cat,buy:+form.buy,sell:+form.sell,qty:+form.qty,low:+form.low||5,unit:form.unit }) : i; }); });
    } else {
      setItems(function(prev){ return [{ id:uid(),name:form.name,cat:form.cat,buy:+form.buy,sell:+form.sell,qty:+form.qty,low:+form.low||5,unit:form.unit,createdAt:new Date().toISOString() }].concat(prev); });
    }
    setShowAdd(false);
    addToast("success", editId?"Item Updated":"Item Added", form.name);
  }

  function delItem(id) {
    if (!confirm("Delete this item?")) return;
    setItems(function(prev){ return prev.filter(function(i){return i.id!==id;}); });
    addToast("warning","Deleted","");
  }

  function applyStockTake() {
    var changed = 0;
    setItems(function(prev) {
      return prev.map(function(i) {
        var v = stCts[i.id];
        if (v !== undefined && v !== "") {
          var nq = Math.max(0, parseInt(v)||0);
          if (nq !== i.qty) { changed++; return Object.assign({},i,{qty:nq}); }
        }
        return i;
      });
    });
    setShowST(false); setStCts({});
    addToast("success","Stock Take Applied",changed+" item(s) updated");
  }

  var marg = function(b,s) { return s>0?Math.round((s-b)/s*100):0; };

  return (
    <div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:"1rem",marginBottom:"1.2rem" }}>
        <KpiCard label="Total Products" value={items.length} delta="Active SKUs" icon="📦"/>
        <KpiCard label="Stock Cost Value" value={fmtMoney(stockVal,cur)} delta="At buying price" icon="💰"/>
        <KpiCard label="Retail Value" value={fmtMoney(items.reduce(function(a,i){return a+i.qty*i.sell;},0),cur)} delta="At selling price" icon="🏷️"/>
        <KpiCard label="Stock Alerts" value={lowCnt+outCnt} delta={outCnt+" out · "+lowCnt+" low"} icon="⚠️"/>
      </div>
      <div style={{ display:"flex",gap:8,marginBottom:"1rem",flexWrap:"wrap" }}>
        <div style={{ flex:1,minWidth:200,position:"relative" }}>
          <span style={{ position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:C.sand4,fontSize:13 }}>🔍</span>
          <input value={search} onChange={function(e){setSearch(e.target.value);setPg(1);}} placeholder="Search inventory..."
            style={{ ...inputStyle,paddingLeft:32 }}
            onFocus={function(e){e.currentTarget.style.borderColor=C.gold;e.currentTarget.style.background=C.white;}}
            onBlur={function(e){e.currentTarget.style.borderColor=C.sand2;e.currentTarget.style.background=C.cream;}}/>
        </div>
        <select value={catF} onChange={function(e){setCatF(e.target.value);setPg(1);}} style={{ ...inputStyle,width:"auto",cursor:"pointer" }}>
          <option value="">All Categories</option>
          {cats.map(function(c){return <option key={c} value={c}>{c}</option>;})}
        </select>
        <select value={statusF} onChange={function(e){setStatusF(e.target.value);setPg(1);}} style={{ ...inputStyle,width:"auto",cursor:"pointer" }}>
          <option value="">All Stock</option>
          <option value="ok">In Stock</option>
          <option value="low">Low Stock</option>
          <option value="out">Out of Stock</option>
        </select>
        <Btn variant="outline" size="sm" onClick={function(){setShowST(true);}}>📋 Stock Take</Btn>
        <Btn variant="gold" size="sm" onClick={openAdd}>+ Add Item</Btn>
      </div>
      <Card>
        <div style={{ padding:"0.8rem 1.2rem",borderBottom:"1px solid "+C.sand,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
          <span style={{ fontFamily:"'Outfit',sans-serif",fontSize:"0.92rem",fontWeight:700 }}>Inventory Items</span>
          <span style={{ fontSize:11,color:C.sand4 }}>{filtered.length} items</span>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%",borderCollapse:"collapse",minWidth:700 }}>
            <thead>
              <tr style={{ background:C.sand }}>
                {["Item","Category","Buy Price","Sell Price","Margin","Stock Qty","Value","Status",""].map(function(h){
                  return <th key={h} style={{ padding:"0.6rem 0.9rem",textAlign:"left",fontSize:10,fontWeight:700,color:C.sand4,textTransform:"uppercase",letterSpacing:"0.06em",borderBottom:"1px solid "+C.sand2,whiteSpace:"nowrap" }}>{h}</th>;
                })}
              </tr>
            </thead>
            <tbody>
              {!pageItems.length
                ? <tr><td colSpan={9} style={{ padding:"2.5rem",textAlign:"center",color:C.sand4,fontSize:13 }}>No items found</td></tr>
                : pageItems.map(function(item) {
                    var m = marg(item.buy, item.sell);
                    var isLow = item.qty > 0 && item.qty <= (item.low||5);
                    var isOut = item.qty === 0;
                    var mBadge = m>=30?"green":m>=15?"gold":"red";
                    var sBadge = isOut?"red":isLow?"gold":"green";
                    return (
                      <tr key={item.id}
                        onMouseEnter={function(e){e.currentTarget.style.background=C.cream;}}
                        onMouseLeave={function(e){e.currentTarget.style.background="transparent";}}>
                        <td style={{ padding:"0.75rem 0.9rem",fontWeight:700,fontSize:13 }}><span style={{ display:"inline-flex", alignItems:"center", gap:6 }}>{renderIcon(item.name,"1rem")} {item.name}</span></td>
                        <td style={{ padding:"0.75rem 0.9rem",fontSize:12 }}>
                          <span style={{ display:"inline-flex",alignItems:"center",gap:4 }}>
                            <span style={{ width:8,height:8,borderRadius:"50%",background:catColor(item.cat),display:"inline-block" }}></span>
                            {item.cat}
                          </span>
                        </td>
                        <td style={{ padding:"0.75rem 0.9rem",fontSize:13 }}>{fmtMoney(item.buy,cur)}</td>
                        <td style={{ padding:"0.75rem 0.9rem",fontWeight:700,color:C.gold,fontSize:13 }}>{fmtMoney(item.sell,cur)}</td>
                        <td style={{ padding:"0.75rem 0.9rem" }}><Badge c={mBadge}>{m}%</Badge></td>
                        <td style={{ padding:"0.75rem 0.9rem" }}>
                          <input type="number" defaultValue={item.qty} min={0}
                            onChange={function(e) {
                              var val = e.target.value;
                              setItems(function(prev){ return prev.map(function(i){ return i.id===item.id?Object.assign({},i,{qty:Math.max(0,parseInt(val)||0)}):i; }); });
                            }}
                            style={{ width:65,padding:"3px 6px",border:"1.5px solid "+C.sand2,borderRadius:7,fontSize:12,fontFamily:"'Nunito',sans-serif",textAlign:"center",outline:"none" }}
                            onFocus={function(e){e.currentTarget.style.borderColor=C.gold;}}
                            onBlur={function(e){e.currentTarget.style.borderColor=C.sand2;}}/>
                        </td>
                        <td style={{ padding:"0.75rem 0.9rem",fontSize:12 }}>{fmtMoney(item.qty*item.buy,cur)}</td>
                        <td style={{ padding:"0.75rem 0.9rem" }}><Badge c={sBadge}>{isOut?"OUT":isLow?"LOW":"OK"}</Badge></td>
                        <td style={{ padding:"0.75rem 0.9rem",whiteSpace:"nowrap" }}>
                          <Btn size="sm" variant="outline" onClick={function(){openEdit(item);}} style={{marginRight:4}}>Edit</Btn>
                          <Btn size="sm" onClick={function(){delItem(item.id);}} style={{background:C.redPale,color:C.red,border:"none"}}>Del</Btn>
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
        <Pager total={filtered.length} page={pg} onPage={setPg} pageSize={PS}/>
      </Card>

      <Modal open={showAdd} onClose={function(){setShowAdd(false);}} title={editId?"Edit Item":"Add New Item"}>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 1rem" }}>
          <FInput label="Item Name *"       value={form.name}  onChange={function(e){fd("name")(e.target.value);}}  placeholder="e.g. Maize Flour"/>
          <FSelect label="Category *"       value={form.cat}   onChange={function(e){fd("cat")(e.target.value);}}>
            {["Food & Grocery","Beverages","Household","Electronics","Clothing","Stationery","Toiletries","Hardware","Other"].map(function(c){return <option key={c} value={c}>{c}</option>;})}
          </FSelect>
          <FInput label="Buying Price *"    value={form.buy}   onChange={function(e){fd("buy")(e.target.value);}}   type="number" min="0" placeholder="0"/>
          <FInput label="Selling Price *"   value={form.sell}  onChange={function(e){fd("sell")(e.target.value);}}  type="number" min="0" placeholder="0"/>
          <FInput label="Stock Qty *"       value={form.qty}   onChange={function(e){fd("qty")(e.target.value);}}   type="number" min="0" placeholder="0"/>
          <FInput label="Low Stock Alert"   value={form.low}   onChange={function(e){fd("low")(e.target.value);}}   type="number" min="0" placeholder="5"/>
          <FInput label="Unit"              value={form.unit}  onChange={function(e){fd("unit")(e.target.value);}}  placeholder="pcs, kg, ltrs"/>
        </div>
        {form.sell && form.buy && (
          <div style={{ background:C.cream,borderRadius:9,padding:"8px 12px",marginBottom:"0.85rem",display:"flex",justifyContent:"space-between",fontSize:12 }}>
            <span style={{ color:C.sand4 }}>Profit Margin:</span>
            <span style={{ fontWeight:800,color:+form.sell>+form.buy?C.green:C.red }}>
              {((+form.sell-+form.buy)/(+form.sell)*100).toFixed(1)}% ({fmtMoney(+form.sell-+form.buy,cur)} per unit)
            </span>
          </div>
        )}
        <div style={{ display:"flex",gap:10 }}>
          <Btn variant="outline" full onClick={function(){setShowAdd(false);}}>Cancel</Btn>
          <Btn variant="gold"    full onClick={saveItem}>{editId?"Update Item":"Save Item"}</Btn>
        </div>
      </Modal>

      <Modal open={showST} onClose={function(){setShowST(false);}} title="📋 Stock Take" maxW={600}>
        <p style={{ fontSize:12,color:C.sand4,marginBottom:"1rem" }}>Enter counted quantities. Leave blank to keep unchanged.</p>
        <div style={{ maxHeight:"50vh",overflowY:"auto",display:"flex",flexDirection:"column",gap:6,marginBottom:"1rem" }}>
          {items.map(function(item) {
            return (
              <div key={item.id} style={{ display:"flex",alignItems:"center",gap:10,padding:"6px 0",borderBottom:"1px solid "+C.sand }}>
                <span style={{ fontSize:16, display:"inline-flex", alignItems:"center" }}>{renderIcon(item.name,"1rem")}</span>
                <span style={{ flex:1,fontSize:13,fontWeight:700 }}>{item.name}</span>
                <span style={{ fontSize:11,color:C.sand4,minWidth:70 }}>Current: {item.qty}</span>
                <input type="number" min="0" placeholder="Count"
                  value={stCts[item.id]||""}
                  onChange={function(e){ var v=e.target.value; setStCts(function(p){ return Object.assign({},p,{[item.id]:v}); }); }}
                  style={{ width:80,padding:"4px 8px",border:"1.5px solid "+C.sand2,borderRadius:7,fontSize:12,outline:"none" }}
                  onFocus={function(e){e.currentTarget.style.borderColor=C.gold;}}
                  onBlur={function(e){e.currentTarget.style.borderColor=C.sand2;}}/>
              </div>
            );
          })}
        </div>
        <div style={{ display:"flex",gap:10 }}>
          <Btn variant="outline" full onClick={function(){setShowST(false);}}>Cancel</Btn>
          <Btn variant="gold"    full onClick={applyStockTake}>Apply Stock Take</Btn>
        </div>
      </Modal>
    </div>
  );
}

/* ── EXPENSES ────────────────────────────── */
function ExpensesPage({ expenses, setExpenses, settings, addToast }) {
  var cur = settings.currency || "KES";
  var [period, setPeriod] = useState("today");
  var [pg,     setPg]     = useState(1);
  var [form,   setForm]   = useState({ cat:"Rent",desc:"",amount:"",date:todayStr() });
  var PS = 20;

  var filtered = useMemo(function(){
    return filterPeriod(expenses, period, "date").slice().sort(function(a,b){return new Date(b.date)-new Date(a.date);});
  }, [expenses, period]);

  var total    = filtered.reduce(function(a,e){return a+e.amount;},0);
  var todayExp = expenses.filter(function(e){return (e.date||"").slice(0,10)===todayStr();}).reduce(function(a,e){return a+e.amount;},0);
  var monthExp = filterPeriod(expenses,"month","date").reduce(function(a,e){return a+e.amount;},0);

  var catMap = {};
  filtered.forEach(function(e){ catMap[e.cat] = (catMap[e.cat]||0)+e.amount; });
  var catList = Object.keys(catMap).map(function(k){return [k,catMap[k]];}).sort(function(a,b){return b[1]-a[1];});
  var maxCat  = catList.length ? catList[0][1] : 1;

  function logExp() {
    if (!form.desc)   { addToast("error","Missing Description",""); return; }
    if (!form.amount || +form.amount <= 0) { addToast("error","Invalid Amount",""); return; }
    if (!form.date)   { addToast("error","Missing Date",""); return; }
    setExpenses(function(prev){
      return [{ id:uid(), cat:form.cat, desc:form.desc, amount:+form.amount, date:form.date, createdAt:new Date().toISOString() }].concat(prev);
    });
    setForm(function(p){ return Object.assign({},p,{desc:"",amount:""}); });
    addToast("success","Expense Logged",fmtMoney(form.amount,cur)+" — "+form.cat);
  }

  function fd(k){ return function(v){ setForm(function(p){ return Object.assign({},p,{[k]:v}); }); }; }

  var pageItems = filtered.slice((pg-1)*PS, pg*PS);

  return (
    <div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:"1rem",marginBottom:"1.2rem" }}>
        <KpiCard label="Period Total"    value={fmtMoney(total,cur)}    delta={filtered.length+" entries"} icon="💸"/>
        <KpiCard label="Today's Expenses" value={fmtMoney(todayExp,cur)} delta="Today's costs"             icon="📅"/>
        <KpiCard label="This Month"      value={fmtMoney(monthExp,cur)} delta="Running costs"              icon="📆"/>
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"2fr 1fr",gap:"1.2rem" }}>
        <Card>
          <CardHd title="Expense Log" right={
            <div style={{display:"flex",gap:8,alignItems:"center"}}>
              <select value={period} onChange={function(e){setPeriod(e.target.value);}} style={{ ...inputStyle,width:"auto",cursor:"pointer",padding:"4px 8px",fontSize:11 }}>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="all">All Time</option>
              </select>
              <Btn size="sm" variant="outline" onClick={function(){csvDownload("expenses.csv",["Date","Category","Description","Amount"],expenses.map(function(e){return[e.date,e.cat,e.desc,e.amount];}));}}>⬇ CSV</Btn>
            </div>
          }/>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%",borderCollapse:"collapse" }}>
              <thead>
                <tr style={{ background:C.sand }}>
                  {["Date","Category","Description","Amount",""].map(function(h){
                    return <th key={h} style={{ padding:"0.6rem 1rem",textAlign:"left",fontSize:10,fontWeight:700,color:C.sand4,textTransform:"uppercase",borderBottom:"1px solid "+C.sand2 }}>{h}</th>;
                  })}
                </tr>
              </thead>
              <tbody>
                {!pageItems.length
                  ? <tr><td colSpan={5} style={{ padding:"2rem",textAlign:"center",color:C.sand4 }}>No expenses recorded</td></tr>
                  : pageItems.map(function(e) {
                      return (
                        <tr key={e.id}
                          onMouseEnter={function(ev){ev.currentTarget.style.background=C.cream;}}
                          onMouseLeave={function(ev){ev.currentTarget.style.background="transparent";}}>
                          <td style={{ padding:"0.7rem 1rem",fontSize:12,color:C.inkSoft }}>{e.date}</td>
                          <td style={{ padding:"0.7rem 1rem" }}><Badge c="gold">{e.cat}</Badge></td>
                          <td style={{ padding:"0.7rem 1rem",fontSize:12 }}>{e.desc}</td>
                          <td style={{ padding:"0.7rem 1rem",fontWeight:700,color:C.red,fontFamily:"'Outfit',sans-serif",fontSize:13 }}>{fmtMoney(e.amount,cur)}</td>
                          <td style={{ padding:"0.7rem 1rem" }}>
                            <Btn size="sm" onClick={function(){setExpenses(function(prev){return prev.filter(function(x){return x.id!==e.id;});});addToast("warning","Deleted","");}}
                              style={{ background:C.redPale,color:C.red,border:"none" }}>Del</Btn>
                          </td>
                        </tr>
                      );
                    })}
              </tbody>
            </table>
          </div>
          <Pager total={filtered.length} page={pg} onPage={setPg} pageSize={PS}/>
        </Card>

        <div style={{ display:"flex",flexDirection:"column",gap:"1.2rem" }}>
          <Card>
            <CardHd title="Log an Expense"/>
            <div style={{ padding:"1.2rem" }}>
              <FSelect label="Category" value={form.cat} onChange={function(e){fd("cat")(e.target.value);}}>
                {["Rent","Utilities","Transport","Salaries","Stock Purchase","Equipment","Marketing","Other"].map(function(c){return <option key={c} value={c}>{c}</option>;})}
              </FSelect>
              <FInput label="Description" value={form.desc}   onChange={function(e){fd("desc")(e.target.value);}}   placeholder="e.g. Monthly shop rent"/>
              <FInput label={"Amount ("+cur+")"} value={form.amount} onChange={function(e){fd("amount")(e.target.value);}} type="number" min="0" placeholder="0.00"/>
              <FInput label="Date" value={form.date} onChange={function(e){fd("date")(e.target.value);}} type="date"/>
              <Btn variant="gold" full onClick={logExp}>Log Expense</Btn>
            </div>
          </Card>
          <Card>
            <CardHd title="By Category"/>
            <div style={{ padding:"0.8rem 1.2rem",display:"flex",flexDirection:"column",gap:8 }}>
              {!catList.length
                ? <div style={{ textAlign:"center",color:C.sand4,fontSize:12,padding:"1rem 0" }}>No data</div>
                : catList.map(function(row) {
                    return (
                      <div key={row[0]}>
                        <div style={{ display:"flex",justifyContent:"space-between",marginBottom:3 }}>
                          <span style={{ fontSize:12,fontWeight:700 }}>{row[0]}</span>
                          <span style={{ fontSize:12,fontWeight:700,color:C.red }}>{fmtMoney(row[1],cur)}</span>
                        </div>
                        <ProgBar pct={row[1]/maxCat*100} color={C.red}/>
                      </div>
                    );
                  })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ── SALES TIME-SERIES CHART ─────────────── */
function SalesChart({ sales, expenses, cur }) {
  var [chartView, setChartView] = useState("daily"); /* daily | monthly | yearly */
  var DAY_NAMES   = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  var MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  /* ── Build chart buckets ── */
  var buckets = useMemo(function() {
    if (chartView === "daily") {
      /* Last 30 days */
      var out = [];
      for (var i = 29; i >= 0; i--) {
        var d = fmtDate(daysAgo(i));
        var daySales = sales.filter(function(s){ return dateOf(s.createdAt) === d; });
        var rev     = daySales.reduce(function(a,s){ return a+s.total; }, 0);
        var profit  = daySales.reduce(function(a,s){ return a+s.profit; }, 0);
        var txns    = daySales.length;
        var dt      = daysAgo(i);
        out.push({ label: dt.getDate()+"", sublabel: MONTH_NAMES[dt.getMonth()], rev: rev, profit: profit, txns: txns, isToday: d===todayStr() });
      }
      return out;
    }
    if (chartView === "monthly") {
      /* Last 12 months */
      var out2 = [];
      var now = new Date();
      for (var m = 11; m >= 0; m--) {
        var tgt = new Date(now.getFullYear(), now.getMonth()-m, 1);
        var yr  = tgt.getFullYear();
        var mo  = tgt.getMonth();
        var mSales = sales.filter(function(s){
          var d2 = new Date(s.createdAt); return d2.getFullYear()===yr && d2.getMonth()===mo;
        });
        var expKey = yr+"-"+String(mo+1).padStart(2,"0");
        var mExp = expenses.filter(function(e){ return (e.date||"").startsWith(expKey); }).reduce(function(a,e){ return a+e.amount; }, 0);
        out2.push({
          label: MONTH_NAMES[mo],
          sublabel: yr===now.getFullYear()?"":String(yr).slice(2),
          rev:    mSales.reduce(function(a,s){ return a+s.total; }, 0),
          profit: mSales.reduce(function(a,s){ return a+s.profit; }, 0) - mExp,
          txns:   mSales.length,
          isToday: mo===now.getMonth() && yr===now.getFullYear()
        });
      }
      return out2;
    }
    /* Yearly */
    var yearMap = {};
    sales.forEach(function(s) {
      var yr2 = new Date(s.createdAt).getFullYear();
      if (!yearMap[yr2]) yearMap[yr2] = { rev:0, profit:0, txns:0 };
      yearMap[yr2].rev    += s.total;
      yearMap[yr2].profit += s.profit;
      yearMap[yr2].txns   += 1;
    });
    var expYearMap = {};
    expenses.forEach(function(e) {
      var yr3 = new Date(e.date).getFullYear();
      expYearMap[yr3] = (expYearMap[yr3]||0) + e.amount;
    });
    var nowYr = new Date().getFullYear();
    return Object.keys(yearMap).sort().map(function(yr4) {
      return {
        label:    String(yr4),
        sublabel: "",
        rev:      yearMap[yr4].rev,
        profit:   yearMap[yr4].profit - (expYearMap[yr4]||0),
        txns:     yearMap[yr4].txns,
        isToday:  parseInt(yr4) === nowYr
      };
    });
  }, [sales, expenses, chartView]);

  var maxRev    = Math.max.apply(null, buckets.map(function(b){ return b.rev; }).concat([1]));
  var maxProfit = Math.max.apply(null, buckets.map(function(b){ return Math.abs(b.profit); }).concat([1]));
  var totRev2   = buckets.reduce(function(a,b){ return a+b.rev; }, 0);
  var totTxns2  = buckets.reduce(function(a,b){ return a+b.txns; }, 0);
  var totProfit2= buckets.reduce(function(a,b){ return a+b.profit; }, 0);

  var CHART_H = 140;

  var views = [["daily","📅 Daily (30d)"],["monthly","📆 Monthly (12m)"],["yearly","🗓️ Yearly"]];

  return (
    <Card style={{ marginBottom:"1.2rem" }}>
      <div style={{ padding:"1rem 1.3rem", borderBottom:"1px solid "+C.sand, display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:10 }}>
        <div>
          <span style={{ fontFamily:"'Outfit',sans-serif", fontSize:"0.95rem", fontWeight:700 }}>Sales vs Time</span>
          <div style={{ display:"flex", gap:16, marginTop:4 }}>
            <span style={{ fontSize:10, color:C.sand4 }}>Revenue: <strong style={{color:C.gold}}>{fmtMoney(totRev2,cur)}</strong></span>
            <span style={{ fontSize:10, color:C.sand4 }}>Net Profit: <strong style={{color:totProfit2>=0?C.green:C.red}}>{fmtMoney(totProfit2,cur)}</strong></span>
            <span style={{ fontSize:10, color:C.sand4 }}>Transactions: <strong style={{color:C.ink}}>{totTxns2}</strong></span>
          </div>
        </div>
        <div style={{ display:"flex", gap:5 }}>
          {views.map(function(v) {
            return (
              <button key={v[0]} onClick={function(){ setChartView(v[0]); }}
                style={{ padding:"5px 12px", borderRadius:99, fontSize:11, fontWeight:700,
                  border:"1.5px solid "+(chartView===v[0]?C.gold:C.sand2),
                  background:chartView===v[0]?C.gold:"white",
                  color:chartView===v[0]?"white":C.inkSoft,
                  cursor:"pointer", transition:"all 0.15s", whiteSpace:"nowrap" }}>
                {v[1]}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ padding:"1.2rem 1.3rem" }}>
        {/* Legend */}
        <div style={{ display:"flex", gap:16, marginBottom:10 }}>
          <div style={{ display:"flex", alignItems:"center", gap:5 }}>
            <div style={{ width:12, height:12, borderRadius:3, background:C.gold }}/>
            <span style={{ fontSize:11, color:C.sand4 }}>Revenue</span>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:5 }}>
            <div style={{ width:12, height:12, borderRadius:3, background:C.green }}/>
            <span style={{ fontSize:11, color:C.sand4 }}>Net Profit</span>
          </div>
        </div>

        {/* Chart bars — scrollable on daily view */}
        <div style={{ overflowX: chartView==="daily"?"auto":"visible", paddingBottom:4 }}>
          <div style={{ display:"flex", alignItems:"flex-end", gap: chartView==="daily"?3:6,
            height:CHART_H+"px", minWidth: chartView==="daily"?(buckets.length*28)+"px":"auto" }}>
            {buckets.map(function(b, idx) {
              var revH    = maxRev > 0 ? Math.max(Math.round(b.rev/maxRev*(CHART_H-24)),b.rev>0?4:0) : 0;
              var profH   = maxRev > 0 ? Math.max(Math.round(Math.abs(b.profit)/maxRev*(CHART_H-24)),b.profit!==0?3:0) : 0;
              var profPos = b.profit >= 0;
              return (
                <div key={idx} style={{ flex:chartView==="daily"?"0 0 24px":1, display:"flex", flexDirection:"column", alignItems:"center", gap:2, height:"100%", justifyContent:"flex-end", position:"relative" }}>
                  {/* Tooltip on hover */}
                  <div style={{ position:"relative", display:"flex", flexDirection:"column", alignItems:"center", gap:1, width:"100%", justifyContent:"flex-end", height:(CHART_H-20)+"px" }}>
                    {/* Revenue bar */}
                    <div title={b.label+" — Rev: "+fmtMoney(b.rev,cur)+" | Profit: "+fmtMoney(b.profit,cur)+" | "+b.txns+" txns"}
                      style={{ width:"100%", maxWidth:chartView==="daily"?20:40, height:revH+"px",
                        background: b.isToday ? C.gold : "rgba(217,119,6,0.35)",
                        borderRadius:"4px 4px 0 0", transition:"height 0.5s ease", cursor:"default",
                        position:"absolute", bottom:0, left:"50%", transform:"translateX(-50%)" }}
                      onMouseEnter={function(e){
                        e.currentTarget.style.background = b.isToday?"#b45309":"rgba(217,119,6,0.7)";
                        e.currentTarget.style.zIndex = "10";
                      }}
                      onMouseLeave={function(e){
                        e.currentTarget.style.background = b.isToday?C.gold:"rgba(217,119,6,0.35)";
                        e.currentTarget.style.zIndex = "1";
                      }}/>
                    {/* Profit overlay bar */}
                    {b.profit !== 0 && (
                      <div style={{ width:chartView==="daily"?"6px":"30%", maxWidth:8, height:profH+"px",
                        background: profPos ? C.green : C.red,
                        borderRadius:"2px 2px 0 0", transition:"height 0.5s ease", cursor:"default",
                        position:"absolute", bottom:0, right:chartView==="daily"?"0":"25%" }}/>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* X-axis labels */}
          <div style={{ display:"flex", gap: chartView==="daily"?3:6,
            minWidth: chartView==="daily"?(buckets.length*28)+"px":"auto", marginTop:4 }}>
            {buckets.map(function(b, idx) {
              /* For daily: only show every 5th label to avoid crowding */
              var showLabel = chartView==="daily" ? (idx%5===0 || b.isToday) : true;
              return (
                <div key={idx} style={{ flex:chartView==="daily"?"0 0 24px":1, textAlign:"center" }}>
                  <div style={{ fontSize:9, fontWeight:b.isToday?800:600,
                    color:b.isToday?C.gold:C.sand4, whiteSpace:"nowrap",
                    opacity: showLabel ? 1 : 0 }}>
                    {b.label}
                  </div>
                  {b.sublabel && <div style={{ fontSize:8, color:C.sand3 }}>{b.sublabel}</div>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Period summary row */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))", gap:8, marginTop:"1rem" }}>
          {[
            ["Highest Day/Month/Year", fmtMoney(maxRev,cur), C.gold],
            ["Avg per Period", fmtMoney(buckets.length?Math.round(totRev2/buckets.filter(function(b){return b.rev>0;}).length||1):0,cur), C.inkSoft],
            ["Active Periods", buckets.filter(function(b){return b.rev>0;}).length+" of "+buckets.length, C.sky],
          ].map(function(row) {
            return (
              <div key={row[0]} style={{ background:C.cream, borderRadius:10, padding:"8px 12px", border:"1px solid "+C.sand2 }}>
                <div style={{ fontSize:10, color:C.sand4, marginBottom:2 }}>{row[0]}</div>
                <div style={{ fontFamily:"'Outfit',sans-serif", fontWeight:800, fontSize:14, color:row[2] }}>{row[1]}</div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

/* ── ANALYTICS ───────────────────────────── */
function AnalyticsPage({ items, sales, expenses, settings }) {
  var cur = settings.currency || "KES";
  var [period, setPeriod] = useState("month");

  var fSales = useMemo(function(){ return filterPeriod(sales, period); }, [sales, period]);
  var fExp   = useMemo(function(){ return filterPeriod(expenses, period, "date"); }, [expenses, period]);

  var totRev  = fSales.reduce(function(a,s){return a+s.total;},0);
  var totGP   = fSales.reduce(function(a,s){return a+s.profit;},0);
  var totExp  = fExp.reduce(function(a,e){return a+e.amount;},0);
  var netProfit = totGP - totExp;
  var totCust = fSales.reduce(function(a,s){return a+s.customers;},0);
  var avgTxn  = fSales.length ? totRev/fSales.length : 0;
  var gm      = totRev > 0 ? (totGP/totRev*100).toFixed(1) : "0.0";

  var itemAgg = useMemo(function() {
    var agg = {};
    fSales.forEach(function(s){ s.items.forEach(function(it){
      if (!agg[it.name]) agg[it.name] = { qty:0, rev:0, profit:0 };
      agg[it.name].qty    += it.qty;
      agg[it.name].rev    += it.qty * it.price;
      agg[it.name].profit += it.qty * (it.price - it.cost);
    }); });
    return agg;
  }, [fSales]);

  var byRev = Object.keys(itemAgg).map(function(k){return [k,itemAgg[k]];}).sort(function(a,b){return b[1].rev-a[1].rev;});
  var byVol = Object.keys(itemAgg).map(function(k){return [k,itemAgg[k]];}).sort(function(a,b){return b[1].qty-a[1].qty;});
  var maxRev = byRev.length && byRev[0][1].rev > 0 ? byRev[0][1].rev : 1;
  var maxVol = byVol.length && byVol[0][1].qty > 0 ? byVol[0][1].qty : 1;

  var soldNames = {};
  Object.keys(itemAgg).forEach(function(k){ soldNames[k]=true; });
  var slowMovers = items.filter(function(i){ return i.qty>0 && !soldNames[i.name]; });

  var byMargin = byRev.map(function(row){ return { name:row[0], margin:row[1].rev>0?row[1].profit/row[1].rev*100:0, profit:row[1].profit }; }).sort(function(a,b){return b.margin-a.margin;});

  var pmCounts = {}, pmRevs = {};
  fSales.forEach(function(s){ pmCounts[s.payMethod]=(pmCounts[s.payMethod]||0)+1; pmRevs[s.payMethod]=(pmRevs[s.payMethod]||0)+s.total; });
  var pmList = Object.keys(pmCounts).map(function(k){return [k,pmCounts[k]];}).sort(function(a,b){return b[1]-a[1];});
  var maxPM  = pmList.length ? pmList[0][1] : 1;

  /* 28-day heatmap */
  var heatmap = useMemo(function() {
    var out = [];
    for (var i=27; i>=0; i--) {
      var d = fmtDate(daysAgo(i));
      var rev = sales.filter(function(s){return dateOf(s.createdAt)===d;}).reduce(function(a,s){return a+s.total;},0);
      out.push({ d:d, rev:rev, day:daysAgo(i).getDate() });
    }
    return out;
  }, [sales]);
  var maxHeat = Math.max.apply(null, heatmap.map(function(b){return b.rev;}));
  if (maxHeat < 1) maxHeat = 1;

  function heatColor(rev) {
    var p = rev / maxHeat;
    if (p === 0)    return C.sand;
    if (p < 0.2)    return "#bbf7d0";
    if (p < 0.4)    return "#86efac";
    if (p < 0.65)   return "#4ade80";
    if (p < 0.85)   return "#16a34a";
    return "#15803d";
  }

  function RankList(props) {
    var data = props.data, maxVal = props.maxVal, valKey = props.valKey, valLabel = props.valLabel, color = props.color;
    if (!data.length) return <div style={{ padding:"1.5rem",textAlign:"center",color:C.sand4,fontSize:12 }}>No data yet</div>;
    var rank = ["",C.gold,C.sand3,"#92400e"];
    return (
      <div>
        {data.slice(0,8).map(function(row,i) {
          var rkBg = i<3 ? rank[i+1] : C.sand;
          var rkTx = i<3 ? "white" : C.sand4;
          var v = row[1][valKey];
          return (
            <div key={row[0]} style={{ display:"flex",alignItems:"center",gap:10,padding:"0.5rem 0",borderBottom:i<Math.min(data.length,8)-1?"1px solid "+C.sand:"none" }}>
              <div style={{ width:22,height:22,borderRadius:6,background:rkBg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:800,color:rkTx,flexShrink:0 }}>{i+1}</div>
              <div style={{ flex:1,minWidth:0 }}>
                <div style={{ fontSize:12,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{row[0]}</div>
                <ProgBar pct={v/maxVal*100} color={color||C.gold} height={4}/>
              </div>
              <div style={{ fontFamily:"'Outfit',sans-serif",fontSize:12,fontWeight:800,color:color||C.gold,flexShrink:0 }}>{valLabel(v)}</div>
            </div>
          );
        })}
      </div>
    );
  }

  var periods = [["today","Today"],["week","7 Days"],["month","30 Days"],["all","All Time"]];

  return (
    <div>
      <div style={{ display:"flex",gap:8,marginBottom:"1.2rem",flexWrap:"wrap" }}>
        {periods.map(function(p) {
          return (
            <button key={p[0]} onClick={function(){setPeriod(p[0]);}}
              style={{ padding:"6px 16px",borderRadius:99,fontSize:12,fontWeight:700,border:"1.5px solid "+(period===p[0]?C.gold:C.sand2),background:period===p[0]?C.gold:"white",color:period===p[0]?"white":C.inkSoft,cursor:"pointer",transition:"all 0.15s" }}>
              {p[1]}
            </button>
          );
        })}
        <span style={{ marginLeft:"auto", fontSize:11, color:C.sand4, alignSelf:"center" }}>Filter applies to all metrics below ↓</span>
      </div>

      {/* ── SALES vs TIME CHART ── */}
      <SalesChart sales={sales} expenses={expenses} cur={cur}/>

      {/* Insight cards */}
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:"1rem",marginBottom:"1.2rem" }}>
        {[["Total Revenue",fmtMoney(totRev,cur),fSales.length+" transactions",C.goldL],
          ["Net Profit",fmtMoney(netProfit,cur),"Margin: "+gm+"%","#4ade80"],
          ["Customers",totCust,"Avg "+fmtMoney(Math.round(avgTxn),cur)+"/txn",C.sky]
        ].map(function(row) {
          return (
            <div key={row[0]} style={{ background:C.ink,borderRadius:16,padding:"1.3rem 1.4rem",position:"relative",overflow:"hidden",boxShadow:"0 4px 20px rgba(0,0,0,0.12)" }}>
              <div style={{ position:"absolute",top:-15,right:-15,width:80,height:80,borderRadius:"50%",background:"rgba(255,255,255,0.04)" }}/>
              <div style={{ fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.07em",color:"rgba(255,255,255,0.45)",marginBottom:6 }}>{row[0]}</div>
              <div style={{ fontFamily:"'Outfit',sans-serif",fontSize:"1.85rem",fontWeight:900,color:row[3] }}>{row[1]}</div>
              <div style={{ fontSize:11,color:"rgba(255,255,255,0.4)",marginTop:4 }}>{row[2]}</div>
            </div>
          );
        })}
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1.2rem",marginBottom:"1.2rem" }}>
        <Card><CardHd title="🏆 Top Items by Revenue"/>
          <div style={{ padding:"0.5rem 1.2rem" }}>
            <RankList data={byRev} maxVal={maxRev} valKey="rev" valLabel={function(v){return fmtMoney(v,cur);}} color={C.gold}/>
          </div>
        </Card>
        <Card><CardHd title="📦 Top Items by Volume"/>
          <div style={{ padding:"0.5rem 1.2rem" }}>
            <RankList data={byVol} maxVal={maxVol} valKey="qty" valLabel={function(v){return v+" sold";}} color={C.sky}/>
          </div>
        </Card>
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1.2rem",marginBottom:"1.2rem" }}>
        <Card><CardHd title="🐌 Slow Movers" right={<span style={{fontSize:10,color:C.sand4}}>Consider promotions</span>}/>
          <div style={{ padding:"0.5rem 1.2rem" }}>
            {!slowMovers.length
              ? <div style={{ padding:"1.5rem",textAlign:"center",color:C.sand4,fontSize:12 }}>🚀 All items selling!</div>
              : slowMovers.slice(0,6).map(function(item,i) {
                  return (
                    <div key={item.id} style={{ display:"flex",alignItems:"center",gap:10,padding:"0.5rem 0",borderBottom:i<Math.min(slowMovers.length,6)-1?"1px solid "+C.sand:"none" }}>
                      <span style={{ fontSize:18, display:"flex", alignItems:"center" }}>{renderIcon(item.name,"1.3rem")}</span>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:12,fontWeight:700 }}>{item.name}</div>
                        <div style={{ fontSize:10,color:C.sand4 }}>{item.qty} {item.unit||"pcs"} · {fmtMoney(item.sell,cur)}</div>
                      </div>
                      <Badge c="red">Slow</Badge>
                    </div>
                  );
                })}
          </div>
        </Card>
        <Card><CardHd title="💹 Profit Margins"/>
          <div style={{ padding:"0.5rem 1.2rem" }}>
            {!byMargin.length
              ? <div style={{ padding:"1.5rem",textAlign:"center",color:C.sand4,fontSize:12 }}>No data</div>
              : byMargin.slice(0,6).map(function(d,i) {
                  var mc = d.margin>=30?C.green:d.margin>=15?C.gold:C.red;
                  return (
                    <div key={d.name} style={{ display:"flex",alignItems:"center",gap:10,padding:"0.5rem 0",borderBottom:i<5?"1px solid "+C.sand:"none" }}>
                      <div style={{ flex:1,minWidth:0 }}>
                        <div style={{ fontSize:12,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{d.name}</div>
                        <ProgBar pct={Math.min(d.margin,100)} color={mc} height={4}/>
                      </div>
                      <div style={{ textAlign:"right",minWidth:55 }}>
                        <div style={{ fontSize:12,fontWeight:700,color:mc }}>{d.margin.toFixed(0)}%</div>
                        <div style={{ fontSize:10,color:C.sand4 }}>{fmtMoney(d.profit,cur)}</div>
                      </div>
                    </div>
                  );
                })}
          </div>
        </Card>
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1.2rem" }}>
        <Card><CardHd title="💳 Payment Methods"/>
          <div style={{ padding:"0.5rem 1.2rem" }}>
            {!pmList.length
              ? <div style={{ padding:"1.5rem",textAlign:"center",color:C.sand4,fontSize:12 }}>No data</div>
              : pmList.map(function(row,i) {
                  return (
                    <div key={row[0]} style={{ display:"flex",alignItems:"center",gap:10,padding:"0.5rem 0",borderBottom:i<pmList.length-1?"1px solid "+C.sand:"none" }}>
                      <span style={{ fontSize:18 }}>{pmIcon(row[0])}</span>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:12,fontWeight:700,textTransform:"capitalize" }}>{row[0]}</div>
                        <ProgBar pct={row[1]/maxPM*100} color={C.sky}/>
                      </div>
                      <div style={{ textAlign:"right" }}>
                        <div style={{ fontSize:12,fontWeight:700 }}>{row[1]} txns</div>
                        <div style={{ fontSize:10,color:C.sand4 }}>{fmtMoney(pmRevs[row[0]],cur)}</div>
                      </div>
                    </div>
                  );
                })}
          </div>
        </Card>
        <Card><CardHd title="📅 Revenue Heatmap (28 Days)"/>
          <div style={{ padding:"1rem 1.2rem" }}>
            <div style={{ display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4 }}>
              {heatmap.map(function(b,i) {
                return (
                  <div key={i} title={b.d+": "+fmtMoney(b.rev,cur)}
                    style={{ aspectRatio:"1",borderRadius:4,background:heatColor(b.rev),display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700,color:b.rev>maxHeat*0.4?"rgba(255,255,255,0.8)":C.sand4,cursor:"default",transition:"transform 0.1s" }}
                    onMouseEnter={function(e){e.currentTarget.style.transform="scale(1.2)";}}
                    onMouseLeave={function(e){e.currentTarget.style.transform="scale(1)";}}>
                    {b.day}
                  </div>
                );
              })}
            </div>
            <div style={{ display:"flex",alignItems:"center",gap:4,marginTop:8 }}>
              <span style={{ fontSize:10,color:C.sand4 }}>Less</span>
              {[C.sand,"#bbf7d0","#4ade80","#16a34a","#15803d"].map(function(col,i){
                return <div key={i} style={{ width:12,height:12,borderRadius:2,background:col }}/>;
              })}
              <span style={{ fontSize:10,color:C.sand4 }}>More</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ── REPORTS ─────────────────────────────── */
function ReportsPage({ items, sales, expenses, settings, onTxn }) {
  var cur = settings.currency || "KES";
  var [period, setPeriod] = useState("today");
  var [pg,     setPg]     = useState(1);
  var PS = 20;

  var fSales = useMemo(function(){
    return filterPeriod(sales, period).slice().sort(function(a,b){return new Date(b.createdAt)-new Date(a.createdAt);});
  }, [sales, period]);
  var fExp = useMemo(function(){ return filterPeriod(expenses, period, "date"); }, [expenses, period]);

  var totRev   = fSales.reduce(function(a,s){return a+s.total;},0);
  var totCost  = fSales.reduce(function(a,s){return a+s.costTotal;},0);
  var totGP    = fSales.reduce(function(a,s){return a+s.profit;},0);
  var totExp   = fExp.reduce(function(a,e){return a+e.amount;},0);
  var netProfit= totGP - totExp;
  var totCust  = fSales.reduce(function(a,s){return a+s.customers;},0);
  var pageItems= fSales.slice((pg-1)*PS, pg*PS);

  function AR(label, value, color, bold) {
    var col = color==="gold"?C.gold:color==="green"?C.green:color==="red"?C.red:C.ink;
    return (
      <div style={{ display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:"1px solid "+C.sand }}>
        <span style={{ fontSize:12,fontWeight:bold?800:600,color:bold?C.ink:C.sand4 }}>{label}</span>
        <span style={{ fontFamily:"'Outfit',sans-serif",fontWeight:bold?900:700,fontSize:bold?15:13,color:col }}>{value}</span>
      </div>
    );
  }

  function printSummary() {
    var w = window.open("","_blank");
    var pname = { today:"Today", week:"Last 7 Days", month:"Last 30 Days", all:"All Time" }[period];
    w.document.write("<html><head><title>Report</title><style>body{font-family:monospace;padding:20px;max-width:400px;margin:0 auto}.row{display:flex;justify-content:space-between}hr{border:1px dashed #ccc}</style></head><body><h2>"+
      (settings.shopName||"My Shop")+"</h2><p>"+new Date().toLocaleDateString()+" — "+pname+"</p><hr>"+
      "<div class='row'><span>Revenue:</span><span>"+fmtMoney(totRev,cur)+"</span></div>"+
      "<div class='row'><span>Gross Profit:</span><span>"+fmtMoney(totGP,cur)+"</span></div>"+
      "<div class='row'><span>Expenses:</span><span>"+fmtMoney(totExp,cur)+"</span></div><hr>"+
      "<div class='row'><b><span>NET PROFIT:</span><span>"+fmtMoney(netProfit,cur)+"</span></b></div><hr>"+
      "<div class='row'><span>Transactions:</span><span>"+fSales.length+"</span></div>"+
      "<div class='row'><span>Customers:</span><span>"+totCust+"</span></div>"+
      "<script>window.print();<\/script></body></html>");
  }

  var pName = { today:"Today", week:"Last 7 Days", month:"Last 30 Days", all:"All Time" }[period];

  return (
    <div>
      <div style={{ display:"grid",gridTemplateColumns:"2fr 1fr",gap:"1.2rem" }}>
        <Card>
          <CardHd title="Sales History" right={
            <div style={{ display:"flex",gap:8 }}>
              <select value={period} onChange={function(e){setPeriod(e.target.value);setPg(1);}}
                style={{ ...inputStyle,width:"auto",cursor:"pointer",padding:"4px 8px",fontSize:11 }}>
                <option value="today">Today</option><option value="week">This Week</option>
                <option value="month">This Month</option><option value="all">All Time</option>
              </select>
              <Btn size="sm" variant="outline" onClick={function(){
                csvDownload("sales.csv",
                  ["ID","Date","Time","Items","Customers","Payment","Total","Profit"],
                  fSales.map(function(s){return[s.id,dateOf(s.createdAt),fmtTime(s.createdAt),s.items.map(function(i){return i.name;}).join("; "),s.customers,s.payMethod,s.total,s.profit];}));
              }}>⬇ CSV</Btn>
            </div>
          }/>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%",borderCollapse:"collapse",minWidth:550 }}>
              <thead>
                <tr style={{ background:C.sand }}>
                  {["#","Time","Items","Cust.","Payment","Revenue","Profit",""].map(function(h){
                    return <th key={h} style={{ padding:"0.6rem 0.9rem",textAlign:"left",fontSize:10,fontWeight:700,color:C.sand4,textTransform:"uppercase",borderBottom:"1px solid "+C.sand2,whiteSpace:"nowrap" }}>{h}</th>;
                  })}
                </tr>
              </thead>
              <tbody>
                {!pageItems.length
                  ? <tr><td colSpan={8} style={{ padding:"2rem",textAlign:"center",color:C.sand4 }}>No sales in this period</td></tr>
                  : pageItems.map(function(s) {
                      return (
                        <tr key={s.id}
                          onMouseEnter={function(e){e.currentTarget.style.background=C.cream;}}
                          onMouseLeave={function(e){e.currentTarget.style.background="transparent";}}>
                          <td style={{ padding:"0.7rem 0.9rem",fontSize:11,color:C.sand4 }}>#{s.id}</td>
                          <td style={{ padding:"0.7rem 0.9rem",fontSize:11,whiteSpace:"nowrap",color:C.inkSoft }}>
                            {fmtFriendlyDate(s.createdAt)}<br/>
                            <span style={{ color:C.sand4 }}>{fmtTime(s.createdAt)}</span>
                          </td>
                          <td style={{ padding:"0.7rem 0.9rem",fontSize:11,maxWidth:130,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>
                            {s.items.map(function(i){return i.name;}).join(", ")}
                          </td>
                          <td style={{ padding:"0.7rem 0.9rem",fontSize:12,textAlign:"center" }}>{s.customers}</td>
                          <td style={{ padding:"0.7rem 0.9rem" }}><Badge c="gray">{pmIcon(s.payMethod)} {s.payMethod}</Badge></td>
                          <td style={{ padding:"0.7rem 0.9rem",fontFamily:"'Outfit',sans-serif",fontWeight:800,fontSize:13 }}>{fmtMoney(s.total,cur)}</td>
                          <td style={{ padding:"0.7rem 0.9rem",fontFamily:"'Outfit',sans-serif",fontWeight:700,fontSize:13,color:s.profit>=0?C.green:C.red }}>{fmtMoney(s.profit,cur)}</td>
                          <td style={{ padding:"0.7rem 0.9rem" }}><Btn size="sm" variant="outline" onClick={function(){onTxn(s);}}>View</Btn></td>
                        </tr>
                      );
                    })}
              </tbody>
            </table>
          </div>
          <Pager total={fSales.length} page={pg} onPage={setPg} pageSize={PS}/>
        </Card>

        <div style={{ display:"flex",flexDirection:"column",gap:"1.2rem" }}>
          <Card>
            <CardHd title="🔍 Business Audit"/>
            <div style={{ padding:"0.8rem 1.2rem" }}>
              {AR("Period", pName, "")}
              {AR("Total Revenue", fmtMoney(totRev,cur), "gold")}
              {AR("Cost of Goods", fmtMoney(totCost,cur), "red")}
              {AR("Gross Profit", fmtMoney(totGP,cur), "green")}
              {AR("Expenses", fmtMoney(totExp,cur), "red")}
              {AR("NET PROFIT", fmtMoney(netProfit,cur), netProfit>=0?"green":"red", true)}
              {AR("Gross Margin", (totRev>0?(totGP/totRev*100).toFixed(1):0)+"%", "")}
              {AR("Transactions", fSales.length, "")}
              {AR("Customers", totCust, "")}
              {AR("Avg Sale", fmtMoney(fSales.length?Math.round(totRev/fSales.length):0,cur), "")}
            </div>
          </Card>
          <Card>
            <CardHd title="📤 Export Reports"/>
            <div style={{ padding:"1rem",display:"flex",flexDirection:"column",gap:8 }}>
              <Btn variant="outline" full size="sm" onClick={function(){csvDownload("sales.csv",["ID","Date","Items","Customers","Payment","Total","Profit"],fSales.map(function(s){return[s.id,dateOf(s.createdAt),s.items.map(function(i){return i.name;}).join("; "),s.customers,s.payMethod,s.total,s.profit];}));}}>⬇ Sales CSV</Btn>
              <Btn variant="outline" full size="sm" onClick={function(){csvDownload("expenses.csv",["Date","Category","Description","Amount"],expenses.map(function(e){return[e.date,e.cat,e.desc,e.amount];}));}}>⬇ Expenses CSV</Btn>
              <Btn variant="outline" full size="sm" onClick={function(){csvDownload("inventory.csv",["Name","Category","Buy","Sell","Margin%","Qty","Value"],items.map(function(i){return[i.name,i.cat,i.buy,i.sell,margin(i.buy,i.sell),i.qty,i.qty*i.buy];}));}}>⬇ Stock CSV</Btn>
              <Btn variant="gold" full size="sm" onClick={printSummary}>🖨️ Print Summary</Btn>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ── CALCULATOR ──────────────────────────── */
function CalculatorPage({ items, settings, addToast }) {
  var cur = settings.currency || "KES";
  var [mode,    setMode]    = useState("standard");
  var [display, setDisplay] = useState("0");
  var [expr,    setExpr]    = useState("");
  var [prev,    setPrev]    = useState(null);
  var [op,      setOp]      = useState(null);
  var [evaled,  setEvaled]  = useState(false);
  var [history, setHistory] = useState([]);
  var [rItems,  setRItems]  = useState([]);
  var [cItems,  setCItems]  = useState([]);
  var [rf,      setRf]      = useState({ name:"",qty:"1",price:"",quick:"" });
  var [cf,      setCf]      = useState({ name:"",qty:"1",price:"",quick:"" });
  var [cDisc,   setCDisc]   = useState("");
  var [cDiscT,  setCDiscT]  = useState("fixed");
  var [paid,    setPaid]    = useState("");
  var [mCost,   setMCost]   = useState("");

  function doCalc(a, b, o) {
    if (o==="+") return +(a+b).toFixed(10);
    if (o==="−") return +(a-b).toFixed(10);
    if (o==="×") return +(a*b).toFixed(10);
    if (o==="÷") return b!==0 ? +(a/b).toFixed(10) : 0;
    return b;
  }
  function fN(n) { var x=parseFloat(n); return isNaN(x)?n:x.toLocaleString("en-KE",{maximumFractionDigits:6}); }

  function btnInput(key) {
    if (key==="AC") { setDisplay("0"); setExpr(""); setPrev(null); setOp(null); setEvaled(false); return; }
    if (key==="⌫")  { setDisplay(function(d){ return d.length>1?d.slice(0,-1):"0"; }); return; }
    if (key==="±")  { setDisplay(function(d){ return d.startsWith("-")?d.slice(1):(d==="0"?"0":"-"+d); }); return; }
    if (key==="%")  { setDisplay(function(d){ return String(parseFloat(d)/100); }); setEvaled(true); return; }
    if (key==="+" || key==="−" || key==="×" || key==="÷") {
      setDisplay(function(curD) {
        var curVal = parseFloat(curD);
        if (op && !evaled && prev!==null) {
          var r = doCalc(parseFloat(prev), curVal, op);
          setPrev(String(r)); setExpr(fN(r)+" "+key);
          setOp(key); setEvaled(false);
          return "0";
        } else {
          setPrev(curD); setExpr(fN(curD)+" "+key);
          setOp(key); setEvaled(false);
          return "0";
        }
      });
      return;
    }
    if (key==="=") {
      if (op && prev!==null) {
        setDisplay(function(curD) {
          var a=parseFloat(prev), b=parseFloat(curD);
          var r = doCalc(a, b, op);
          var e = fN(a)+" "+op+" "+fN(b)+" =";
          setHistory(function(h){ return [{ expr:e, result:fN(r), ts:new Date().toISOString() }].concat(h).slice(0,50); });
          setExpr(e); setPrev(null); setOp(null); setEvaled(true);
          return String(r);
        });
      }
      return;
    }
    if (key===".") { setDisplay(function(d){ return d.indexOf(".")<0?d+".":d; }); return; }
    setDisplay(function(d) {
      if (evaled || d==="0") { setEvaled(false); return key; }
      return (d+key).slice(0,14);
    });
  }

  /* Restock */
  var rTotal = rItems.reduce(function(a,i){return a+i.total;},0);
  var rUnits  = rItems.reduce(function(a,i){return a+i.qty;},0);

  function addRestock() {
    if (!rf.name || !rf.price) { addToast("warning","Missing fields",""); return; }
    setRItems(function(p){ return p.concat([{ id:uid(), name:rf.name, qty:+(rf.qty)||1, price:+rf.price, total:(+(rf.qty)||1)*(+rf.price) }]); });
    setRf(function(p){ return Object.assign({},p,{ name:"", price:"", qty:"1", quick:"" }); });
  }

  /* Customer bill */
  var cSub   = cItems.reduce(function(a,i){return a+i.total;},0);
  var cDiscA = cDiscT==="pct" ? cSub*(parseFloat(cDisc)||0)/100 : (parseFloat(cDisc)||0);
  var cTotal = Math.max(0, cSub - cDiscA);
  var change = paid !== "" ? parseFloat(paid) - cTotal : null;

  function addCust() {
    if (!cf.name || !cf.price) { addToast("warning","Missing fields",""); return; }
    setCItems(function(p){ return p.concat([{ id:uid(), name:cf.name, qty:+(cf.qty)||1, price:+cf.price, total:(+(cf.qty)||1)*(+cf.price) }]); });
    setCf(function(p){ return Object.assign({},p,{ name:"", price:"", qty:"1", quick:"" }); });
  }

  /* Margin reference */
  var mc = parseFloat(mCost)||0;
  var marginPcts = [10,15,20,25,30,40,50];

  var calcInputSt = { flex:1, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.1)",
    borderRadius:7, padding:"6px 8px", fontSize:12, fontFamily:"'Nunito',sans-serif", color:"white", outline:"none", minWidth:0 };

  function CIn(props) {
    return (
      <input {...props} style={{ ...calcInputSt, ...(props.style||{}) }}
        onFocus={function(e){e.currentTarget.style.borderColor=C.gold;}}
        onBlur={function(e){e.currentTarget.style.borderColor="rgba(255,255,255,0.1)";}}/>
    );
  }

  function CKey(props) {
    var k = props.k, v = props.v || "n", span = props.span || 1;
    var bgs = { n:"rgba(255,255,255,0.04)", o:"rgba(217,119,6,0.12)", e:C.gold, f:"rgba(255,255,255,0.07)" };
    var tcs = { n:"white", o:C.goldL, e:"white", f:"rgba(255,255,255,0.55)" };
    return (
      <button onClick={function(){btnInput(k);}}
        style={{ gridColumn:"span "+span, padding:"1rem 0", fontFamily:"'Outfit',sans-serif", fontSize:"1.1rem",
          fontWeight:700, background:bgs[v], color:tcs[v], border:"none", cursor:"pointer",
          transition:"transform 0.1s", WebkitTapHighlightColor:"transparent" }}
        onMouseDown={function(e){e.currentTarget.style.transform="scale(0.92)";}}
        onMouseUp={function(e){e.currentTarget.style.transform="scale(1)";}}
        onTouchStart={function(e){e.currentTarget.style.transform="scale(0.92)";}}
        onTouchEnd={function(e){e.currentTarget.style.transform="scale(1)";}}>
        {k}
      </button>
    );
  }

  var modes = [["standard","🔢 Calc"],["restock","📦 Restock"],["customer","🧾 Bill"]];

  return (
    <div style={{ display:"grid", gridTemplateColumns:"360px 1fr", gap:"1.4rem", alignItems:"start" }}>
      {/* Calculator panel */}
      <div style={{ background:C.ink, borderRadius:18, overflow:"hidden", boxShadow:"0 12px 40px rgba(0,0,0,0.2)" }}>
        {/* Mode tabs */}
        <div style={{ display:"flex", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
          {modes.map(function(m) {
            return (
              <button key={m[0]} onClick={function(){setMode(m[0]);}}
                style={{ flex:1, padding:"9px 4px", fontSize:10, fontWeight:700,
                  color:mode===m[0]?C.goldL:"rgba(255,255,255,0.4)", background:"none", border:"none",
                  cursor:"pointer", borderBottom:"2px solid "+(mode===m[0]?C.gold:"transparent"), transition:"all 0.15s" }}>
                {m[1]}
              </button>
            );
          })}
        </div>

        {/* Standard */}
        {mode==="standard" && (
          <div>
            <div style={{ padding:"1rem 1.2rem 0.6rem", textAlign:"right", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", minHeight:18, fontFamily:"'Outfit',sans-serif" }}>{expr}</div>
              <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:"2.3rem", fontWeight:800, color:"white", lineHeight:1.1, wordBreak:"break-all" }}>{fN(parseFloat(display)||0)}</div>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:1, background:"rgba(255,255,255,0.04)" }}>
              <CKey k="AC" v="f"/><CKey k="±" v="f"/><CKey k="%" v="f"/><CKey k="÷" v="o"/>
              <CKey k="7"/><CKey k="8"/><CKey k="9"/><CKey k="×" v="o"/>
              <CKey k="4"/><CKey k="5"/><CKey k="6"/><CKey k="−" v="o"/>
              <CKey k="1"/><CKey k="2"/><CKey k="3"/><CKey k="+" v="o"/>
              <CKey k="0" span={2}/><CKey k="."/><CKey k="=" v="e"/>
            </div>
            <div style={{ display:"flex", gap:8, padding:"0.75rem" }}>
              <button onClick={function(){btnInput("⌫");}}
                style={{ flex:1, padding:8, background:"rgba(255,255,255,0.05)", color:"rgba(255,255,255,0.55)", border:"none", borderRadius:8, fontSize:12, fontWeight:700, cursor:"pointer" }}>⌫ Del</button>
              <button onClick={function(){
                  var v = parseFloat(display);
                  if (!isNaN(v) && display!=="0") {
                    setHistory(function(h){ return [{ expr:"Manual entry", result:fN(v), ts:new Date().toISOString() }].concat(h).slice(0,50); });
                    addToast("success","Saved",fN(v));
                  }
                }}
                style={{ flex:1, padding:8, background:C.gold, color:"white", border:"none", borderRadius:8, fontSize:12, fontWeight:700, cursor:"pointer" }}>+ Save</button>
            </div>
          </div>
        )}

        {/* Restock */}
        {mode==="restock" && (
          <div style={{ padding:"1rem" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
              <span style={{ fontSize:10, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:"0.08em" }}>📦 Restock Items</span>
              {rItems.length>0 && <button onClick={function(){setRItems([]);}} style={{ fontSize:10, background:"rgba(220,38,38,0.2)", border:"none", color:"#fca5a5", cursor:"pointer", padding:"2px 8px", borderRadius:5 }}>Clear All</button>}
            </div>

            {/* Quick-add: custom visible dropdown */}
            <div style={{ marginBottom:10, position:"relative" }}>
              <div style={{ fontSize:10, color:"rgba(255,255,255,0.4)", marginBottom:4 }}>⚡ Quick-add from inventory</div>
              <div style={{ maxHeight:140, overflowY:"auto", background:"rgba(255,255,255,0.06)",
                border:"1px solid rgba(255,255,255,0.12)", borderRadius:9 }}>
                {items.length === 0
                  ? <div style={{ padding:"1rem", textAlign:"center", color:"rgba(255,255,255,0.25)", fontSize:11 }}>No items in inventory</div>
                  : items.map(function(item) {
                      var isOut = item.qty === 0;
                      return (
                        <div key={item.id}
                          onClick={function(){
                            if (!isOut) setRf(function(p){ return Object.assign({},p,{ name:item.name, price:String(item.buy) }); });
                          }}
                          style={{ display:"flex", alignItems:"center", gap:8, padding:"7px 10px",
                            borderBottom:"1px solid rgba(255,255,255,0.06)",
                            cursor:isOut?"not-allowed":"pointer", opacity:isOut?0.45:1,
                            transition:"background 0.1s" }}
                          onMouseEnter={function(e){ if(!isOut) e.currentTarget.style.background="rgba(255,255,255,0.1)"; }}
                          onMouseLeave={function(e){ e.currentTarget.style.background="transparent"; }}>
                          <span style={{ fontSize:16, flexShrink:0, display:"flex", alignItems:"center" }}>{renderIcon(item.name,"1rem")}</span>
                          <div style={{ flex:1, minWidth:0 }}>
                            <div style={{ fontSize:12, fontWeight:700, color:"white", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{item.name}</div>
                            <div style={{ fontSize:10, color:"rgba(255,255,255,0.45)" }}>{item.cat} · {item.qty} {item.unit||"pcs"}</div>
                          </div>
                          <div style={{ textAlign:"right", flexShrink:0 }}>
                            <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:12, fontWeight:800, color:C.goldL }}>{fmtMoney(item.buy,cur)}</div>
                            {isOut && <div style={{ fontSize:9, color:"#f87171" }}>Out of stock</div>}
                          </div>
                        </div>
                      );
                    })}
              </div>
            </div>

            {/* Manual entry row */}
            <div style={{ background:"rgba(255,255,255,0.05)", borderRadius:10, padding:"10px", marginBottom:10, border:"1px solid rgba(255,255,255,0.1)" }}>
              <div style={{ fontSize:10, color:"rgba(255,255,255,0.4)", marginBottom:8 }}>Or enter manually:</div>
              <div style={{ marginBottom:8 }}>
                <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginBottom:3 }}>Item Name</div>
                <CIn placeholder="e.g. Maize Flour 2kg" value={rf.name} onChange={function(e){setRf(function(p){return Object.assign({},p,{name:e.target.value});});}} style={{width:"100%"}}/>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:10 }}>
                <div>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginBottom:3 }}>Unit Cost ({cur})</div>
                  <CIn placeholder="0" value={rf.price} onChange={function(e){setRf(function(p){return Object.assign({},p,{price:e.target.value});});}} type="number" style={{width:"100%", appearance:"textfield", MozAppearance:"textfield"}}/>
                </div>
                <div>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginBottom:3 }}>Quantity</div>
                  {/* Stepper — no spin arrows */}
                  <div style={{ display:"flex", alignItems:"center", background:"rgba(255,255,255,0.07)", borderRadius:7, border:"1px solid rgba(255,255,255,0.1)", overflow:"hidden" }}>
                    <button onClick={function(){setRf(function(p){ var q=Math.max(1,parseInt(p.qty||1)-1); return Object.assign({},p,{qty:String(q)}); });}}
                      style={{ width:34, height:34, background:"rgba(255,255,255,0.06)", border:"none", color:"rgba(255,255,255,0.7)", fontSize:16, fontWeight:700, cursor:"pointer", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center" }}>−</button>
                    <input value={rf.qty}
                      onChange={function(e){ var v=e.target.value.replace(/[^0-9]/g,""); setRf(function(p){return Object.assign({},p,{qty:v||"1"});}); }}
                      style={{ flex:1, background:"transparent", border:"none", color:"white", textAlign:"center", fontSize:15, fontWeight:800, fontFamily:"'Outfit',sans-serif", outline:"none", width:"100%", MozAppearance:"textfield" }}/>
                    <button onClick={function(){setRf(function(p){ var q=parseInt(p.qty||1)+1; return Object.assign({},p,{qty:String(q)}); });}}
                      style={{ width:34, height:34, background:"rgba(217,119,6,0.2)", border:"none", color:C.goldL, fontSize:16, fontWeight:700, cursor:"pointer", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center" }}>+</button>
                  </div>
                </div>
              </div>
              {/* Preview line total */}
              {rf.name && rf.price && (
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.45)", marginBottom:8, textAlign:"right" }}>
                  {rf.qty||1} × {fmtMoney(rf.price,cur)} = <strong style={{color:C.goldL}}>{fmtMoney((parseInt(rf.qty||1))*(parseFloat(rf.price)||0),cur)}</strong>
                </div>
              )}
              <button onClick={addRestock}
                disabled={!rf.name||!rf.price}
                style={{ width:"100%", padding:"8px", background:rf.name&&rf.price?C.gold:"rgba(255,255,255,0.1)",
                  color:rf.name&&rf.price?"white":"rgba(255,255,255,0.3)", border:"none", borderRadius:8,
                  fontSize:13, fontWeight:800, fontFamily:"'Outfit',sans-serif", cursor:rf.name&&rf.price?"pointer":"not-allowed", transition:"all 0.15s" }}>
                + Add to Restock List
              </button>
            </div>

            {/* Restock list */}
            <div style={{ display:"flex", flexDirection:"column", gap:3, marginBottom:8 }}>
              {!rItems.length
                ? <div style={{ textAlign:"center", padding:"1rem", color:"rgba(255,255,255,0.2)", fontSize:12 }}>No items yet — add above</div>
                : rItems.map(function(it,i) {
                    return (
                      <div key={it.id} style={{ display:"flex", alignItems:"center", gap:6, background:"rgba(255,255,255,0.06)", borderRadius:8, padding:"7px 10px", border:"1px solid rgba(255,255,255,0.08)" }}>
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ fontSize:12, fontWeight:700, color:"white", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{it.name}</div>
                          <div style={{ fontSize:10, color:"rgba(255,255,255,0.4)" }}>{it.qty} × {fmtMoney(it.price,cur)}</div>
                        </div>
                        <span style={{ fontFamily:"'Outfit',sans-serif", fontSize:13, fontWeight:800, color:C.goldL }}>{fmtMoney(it.total,cur)}</span>
                        <button onClick={function(){setRItems(function(p){return p.filter(function(_,j){return j!==i;});});}}
                          style={{ background:"rgba(220,38,38,0.15)", border:"none", cursor:"pointer", color:"#f87171", fontSize:13, width:24, height:24, borderRadius:5, display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
                      </div>
                    );
                  })}
            </div>

            {/* Total block */}
            <div style={{ background:"rgba(217,119,6,0.12)", borderRadius:12, padding:"12px 14px", border:"1px solid rgba(217,119,6,0.25)" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:3 }}>💰 Total Restock Cost</div>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,0.3)" }}>{rItems.length} lines · {rUnits} units</div>
                </div>
                <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:"1.8rem", fontWeight:900, color:C.goldL }}>{fmtMoney(rTotal,cur)}</div>
              </div>
            </div>
            <button onClick={function(){csvDownload("restock.csv",["Item","Qty","Unit Cost","Total"],rItems.map(function(i){return[i.name,i.qty,i.price,i.total];}));}}
              style={{ width:"100%", marginTop:8, padding:"8px", background:"rgba(255,255,255,0.06)", color:"rgba(255,255,255,0.5)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:8, fontSize:11, fontWeight:700, cursor:"pointer", transition:"background 0.15s" }}
              onMouseEnter={function(e){e.currentTarget.style.background="rgba(255,255,255,0.12)";}}
              onMouseLeave={function(e){e.currentTarget.style.background="rgba(255,255,255,0.06)";}}>
              ⬇ Export Restock List
            </button>
          </div>
        )}

        {/* Customer Bill */}
        {mode==="customer" && (
          <div style={{ padding:"1rem" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
              <span style={{ fontSize:10, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:"0.08em" }}>🧾 Customer Items</span>
              {cItems.length>0 && <button onClick={function(){setCItems([]);setPaid("");}} style={{ fontSize:10, background:"rgba(220,38,38,0.2)", border:"none", color:"#fca5a5", cursor:"pointer", padding:"2px 8px", borderRadius:5 }}>Clear</button>}
            </div>

            {/* Quick-add: visible list */}
            <div style={{ marginBottom:10 }}>
              <div style={{ fontSize:10, color:"rgba(255,255,255,0.4)", marginBottom:4 }}>⚡ Quick-add from inventory</div>
              <div style={{ maxHeight:130, overflowY:"auto", background:"rgba(255,255,255,0.06)",
                border:"1px solid rgba(255,255,255,0.12)", borderRadius:9 }}>
                {items.length === 0
                  ? <div style={{ padding:"1rem", textAlign:"center", color:"rgba(255,255,255,0.25)", fontSize:11 }}>No items in inventory</div>
                  : items.map(function(item) {
                      var isOut = item.qty === 0;
                      return (
                        <div key={item.id}
                          onClick={function(){
                            if (!isOut) setCf(function(p){ return Object.assign({},p,{ name:item.name, price:String(item.sell) }); });
                          }}
                          style={{ display:"flex", alignItems:"center", gap:8, padding:"7px 10px",
                            borderBottom:"1px solid rgba(255,255,255,0.06)",
                            cursor:isOut?"not-allowed":"pointer", opacity:isOut?0.45:1,
                            transition:"background 0.1s" }}
                          onMouseEnter={function(e){ if(!isOut) e.currentTarget.style.background="rgba(255,255,255,0.1)"; }}
                          onMouseLeave={function(e){ e.currentTarget.style.background="transparent"; }}>
                          <span style={{ fontSize:16, flexShrink:0, display:"flex", alignItems:"center" }}>{renderIcon(item.name,"1rem")}</span>
                          <div style={{ flex:1, minWidth:0 }}>
                            <div style={{ fontSize:12, fontWeight:700, color:"white", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{item.name}</div>
                            <div style={{ fontSize:10, color:"rgba(255,255,255,0.45)" }}>{item.cat} · {item.qty} left</div>
                          </div>
                          <div style={{ textAlign:"right", flexShrink:0 }}>
                            <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:12, fontWeight:800, color:C.goldL }}>{fmtMoney(item.sell,cur)}</div>
                          </div>
                        </div>
                      );
                    })}
              </div>
            </div>

            {/* Manual entry */}
            <div style={{ background:"rgba(255,255,255,0.05)", borderRadius:10, padding:"10px", marginBottom:10, border:"1px solid rgba(255,255,255,0.1)" }}>
              <div style={{ fontSize:10, color:"rgba(255,255,255,0.4)", marginBottom:8 }}>Or enter manually:</div>
              <div style={{ marginBottom:8 }}>
                <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginBottom:3 }}>Item Name</div>
                <CIn placeholder="e.g. Sugar 1kg" value={cf.name} onChange={function(e){setCf(function(p){return Object.assign({},p,{name:e.target.value});});}} style={{width:"100%"}}/>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:10 }}>
                <div>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginBottom:3 }}>Price ({cur})</div>
                  <CIn placeholder="0" value={cf.price} onChange={function(e){setCf(function(p){return Object.assign({},p,{price:e.target.value});});}} type="number" style={{width:"100%", MozAppearance:"textfield"}}/>
                </div>
                <div>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginBottom:3 }}>Quantity</div>
                  <div style={{ display:"flex", alignItems:"center", background:"rgba(255,255,255,0.07)", borderRadius:7, border:"1px solid rgba(255,255,255,0.1)", overflow:"hidden" }}>
                    <button onClick={function(){setCf(function(p){ var q=Math.max(1,parseInt(p.qty||1)-1); return Object.assign({},p,{qty:String(q)}); });}}
                      style={{ width:34, height:34, background:"rgba(255,255,255,0.06)", border:"none", color:"rgba(255,255,255,0.7)", fontSize:16, fontWeight:700, cursor:"pointer", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center" }}>−</button>
                    <input value={cf.qty}
                      onChange={function(e){ var v=e.target.value.replace(/[^0-9]/g,""); setCf(function(p){return Object.assign({},p,{qty:v||"1"});}); }}
                      style={{ flex:1, background:"transparent", border:"none", color:"white", textAlign:"center", fontSize:15, fontWeight:800, fontFamily:"'Outfit',sans-serif", outline:"none", width:"100%", MozAppearance:"textfield" }}/>
                    <button onClick={function(){setCf(function(p){ var q=parseInt(p.qty||1)+1; return Object.assign({},p,{qty:String(q)}); });}}
                      style={{ width:34, height:34, background:"rgba(217,119,6,0.2)", border:"none", color:C.goldL, fontSize:16, fontWeight:700, cursor:"pointer", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center" }}>+</button>
                  </div>
                </div>
              </div>
              {cf.name && cf.price && (
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.45)", marginBottom:8, textAlign:"right" }}>
                  {cf.qty||1} × {fmtMoney(cf.price,cur)} = <strong style={{color:C.goldL}}>{fmtMoney((parseInt(cf.qty||1))*(parseFloat(cf.price)||0),cur)}</strong>
                </div>
              )}
              <button onClick={addCust}
                disabled={!cf.name||!cf.price}
                style={{ width:"100%", padding:"8px", background:cf.name&&cf.price?C.gold:"rgba(255,255,255,0.1)",
                  color:cf.name&&cf.price?"white":"rgba(255,255,255,0.3)", border:"none", borderRadius:8,
                  fontSize:13, fontWeight:800, fontFamily:"'Outfit',sans-serif", cursor:cf.name&&cf.price?"pointer":"not-allowed", transition:"all 0.15s" }}>
                + Add to Bill
              </button>
            </div>

            {/* Bill items */}
            <div style={{ display:"flex", flexDirection:"column", gap:3, marginBottom:8 }}>
              {!cItems.length
                ? <div style={{ textAlign:"center", padding:"1rem", color:"rgba(255,255,255,0.2)", fontSize:12 }}>Add items above to build bill</div>
                : cItems.map(function(it,i) {
                    return (
                      <div key={it.id} style={{ display:"flex", alignItems:"center", gap:6, background:"rgba(255,255,255,0.06)", borderRadius:8, padding:"7px 10px", border:"1px solid rgba(255,255,255,0.08)" }}>
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ fontSize:12, fontWeight:700, color:"white", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{it.name}</div>
                          <div style={{ fontSize:10, color:"rgba(255,255,255,0.4)" }}>{it.qty} × {fmtMoney(it.price,cur)}</div>
                        </div>
                        <span style={{ fontFamily:"'Outfit',sans-serif", fontSize:13, fontWeight:800, color:C.goldL }}>{fmtMoney(it.total,cur)}</span>
                        <button onClick={function(){setCItems(function(p){return p.filter(function(_,j){return j!==i;});});}}
                          style={{ background:"rgba(220,38,38,0.15)", border:"none", cursor:"pointer", color:"#f87171", fontSize:13, width:24, height:24, borderRadius:5, display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
                      </div>
                    );
                  })}
            </div>

            {/* Discount */}
            <div style={{ display:"flex", gap:6, marginBottom:8, alignItems:"center" }}>
              <span style={{ fontSize:10, color:"rgba(255,255,255,0.35)", whiteSpace:"nowrap" }}>Discount:</span>
              <CIn placeholder="0" value={cDisc} onChange={function(e){setCDisc(e.target.value);}} type="number" style={{MozAppearance:"textfield"}}/>
              <select value={cDiscT} onChange={function(e){setCDiscT(e.target.value);}}
                style={{ background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:7, padding:"6px 6px", fontSize:11, color:"white", outline:"none", cursor:"pointer" }}>
                <option value="fixed">{cur}</option>
                <option value="pct">%</option>
              </select>
            </div>

            {/* Bill total */}
            <div style={{ background:"rgba(217,119,6,0.12)", borderRadius:12, padding:"10px 14px", border:"1px solid rgba(217,119,6,0.25)", marginBottom:8 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,0.4)", marginBottom:2 }}>🧾 Customer Total</div>
                  {cDiscA>0 && <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)" }}>Discount: {fmtMoney(cDiscA,cur)}</div>}
                </div>
                <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:"1.6rem", fontWeight:900, color:C.goldL }}>{fmtMoney(cTotal,cur)}</div>
              </div>
            </div>

            {/* Change calculator — plain number input, no spinners */}
            <div style={{ background:"rgba(16,163,74,0.1)", borderRadius:12, padding:"12px 14px", border:"1px solid rgba(16,163,74,0.2)" }}>
              <div style={{ fontSize:10, color:"rgba(255,255,255,0.5)", marginBottom:6, fontWeight:700 }}>💵 Change Calculator</div>
              <div style={{ marginBottom:8 }}>
                <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginBottom:4 }}>Amount given by customer ({cur})</div>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder={"e.g. "+Math.ceil(cTotal/100)*100}
                  value={paid}
                  onChange={function(e){ var v=e.target.value.replace(/[^0-9.]/g,""); setPaid(v); }}
                  style={{ width:"100%", background:"rgba(255,255,255,0.1)", border:"1.5px solid rgba(16,163,74,0.4)",
                    borderRadius:9, padding:"10px 12px", fontSize:"1.1rem", fontWeight:700,
                    fontFamily:"'Outfit',sans-serif", color:"white", outline:"none",
                    boxSizing:"border-box", letterSpacing:"0.04em" }}
                  onFocus={function(e){e.currentTarget.style.borderColor="#4ade80";}}
                  onBlur={function(e){e.currentTarget.style.borderColor="rgba(16,163,74,0.4)";}}/>
              </div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <span style={{ fontSize:11, color:"rgba(255,255,255,0.4)" }}>Change to give:</span>
                <span style={{ fontFamily:"'Outfit',sans-serif", fontSize:"1.5rem", fontWeight:900,
                  color: change===null?"rgba(255,255,255,0.25)": change>=0?"#4ade80":"#f87171" }}>
                  {change===null ? "—" : change>=0 ? fmtMoney(change,cur) : fmtMoney(Math.abs(change),cur)+" SHORT"}
                </span>
              </div>
              {change!==null && change<0 && (
                <div style={{ fontSize:10, color:"#f87171", marginTop:3 }}>Customer still owes {fmtMoney(Math.abs(change),cur)}</div>
              )}
              {change!==null && change===0 && (
                <div style={{ fontSize:10, color:"#4ade80", marginTop:3 }}>✓ Exact amount — no change needed</div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right panel */}
      <div style={{ display:"flex", flexDirection:"column", gap:"1.2rem" }}>
        <Card>
          <CardHd title="📜 Calculation History" right={<Btn size="sm" variant="outline" onClick={function(){setHistory([]);}}>Clear</Btn>}/>
          <div style={{ maxHeight:250, overflowY:"auto" }}>
            {!history.length
              ? <div style={{ padding:"2rem", textAlign:"center", color:C.sand4, fontSize:12 }}>No calculations yet</div>
              : history.slice(0,30).map(function(h,i) {
                  return (
                    <div key={i}
                      style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", padding:"0.6rem 1.2rem", borderBottom:"1px solid "+C.sand, cursor:"pointer" }}
                      onMouseEnter={function(e){e.currentTarget.style.background=C.cream;}}
                      onMouseLeave={function(e){e.currentTarget.style.background="transparent";}}>
                      <div>
                        <div style={{ fontSize:11, color:C.sand4 }}>{h.expr}</div>
                        <div style={{ fontSize:10, color:C.sand3 }}>{fmtTime(h.ts)}</div>
                      </div>
                      <div style={{ fontFamily:"'Outfit',sans-serif", fontWeight:800, fontSize:14, color:C.ink }}>{h.result}</div>
                    </div>
                  );
                })}
          </div>
        </Card>

        <Card>
          <CardHd title="💡 How to Use"/>
          <div style={{ padding:"1rem 1.2rem", display:"flex", flexDirection:"column", gap:12 }}>
            {[["🔢","Standard","Full calculator for quick maths — prices, change, percentages."],
              ["📦","Restock","Add items with unit cost × quantity to see total restock cost."],
              ["🧾","Customer Bill","Build customer basket, apply discount, then calculate change."]
            ].map(function(row) {
              return (
                <div key={row[1]} style={{ display:"flex", gap:10 }}>
                  <span style={{ fontSize:20 }}>{row[0]}</span>
                  <div>
                    <div style={{ fontSize:12, fontWeight:700 }}>{row[1]}</div>
                    <div style={{ fontSize:11, color:C.sand4 }}>{row[2]}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <CardHd title="📐 Margin Reference"/>
          <div style={{ padding:"1rem 1.2rem" }}>
            <div style={{ fontSize:11, color:C.sand4, marginBottom:8 }}>Enter cost price to see suggested selling prices</div>
            <FInput placeholder="Cost price" value={mCost} onChange={function(e){setMCost(e.target.value);}} type="number"/>
            {mc > 0 && (
              <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
                {marginPcts.map(function(mp) {
                  var sellP = mc / (1 - mp/100);
                  var prof  = sellP - mc;
                  var bc = mp>=30?"green":mp>=20?"gold":"red";
                  return (
                    <div key={mp} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"5px 0", borderBottom:"1px solid "+C.sand }}>
                      <Badge c={bc}>{mp}% margin</Badge>
                      <div style={{ textAlign:"right" }}>
                        <div style={{ fontFamily:"'Outfit',sans-serif", fontWeight:800, fontSize:13 }}>{fmtMoney(Math.ceil(sellP),cur)}</div>
                        <div style={{ fontSize:10, color:C.sand4 }}>+{fmtMoney(Math.round(prof),cur)} profit</div>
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
}

/* ── SETTINGS MODAL ─────────────────────── */
function SettingsModal({ open, onClose, settings, onSave }) {
  var [form, setForm] = useState(Object.assign({},settings));
  useEffect(function(){ if(open) setForm(Object.assign({},settings)); }, [open, settings]);
  function fd(k){ return function(v){ setForm(function(p){ return Object.assign({},p,{[k]:v}); }); }; }
  var currencies = [["KES","KES — Kenyan Shilling"],["UGX","UGX — Ugandan Shilling"],["TZS","TZS — Tanzanian Shilling"],["NGN","NGN — Nigerian Naira"],["GHS","GHS — Ghanaian Cedi"],["ZAR","ZAR — South African Rand"],["ETB","ETB — Ethiopian Birr"],["USD","USD — US Dollar"]];
  return (
    <Modal open={open} onClose={onClose} title="Shop Settings">
      <FInput label="Shop Name"         value={form.shopName||""}  onChange={function(e){fd("shopName")(e.target.value);}}  placeholder="My Shop"/>
      <FInput label="Owner Name"        value={form.ownerName||""} onChange={function(e){fd("ownerName")(e.target.value);}} placeholder="Owner name"/>
      <FInput label="Location"          value={form.location||""}  onChange={function(e){fd("location")(e.target.value);}}  placeholder="Nairobi, Kenya"/>
      <FSelect label="Currency" value={form.currency||"KES"} onChange={function(e){fd("currency")(e.target.value);}}>
        {currencies.map(function(c){ return <option key={c[0]} value={c[0]}>{c[1]}</option>; })}
      </FSelect>
      <FInput label="VAT / Tax Rate (%)" value={form.vat||""} onChange={function(e){fd("vat")(e.target.value);}} type="number" min="0" max="100" placeholder="0"/>
      <FInput label="Login Password" type="password" value={form.password||""} onChange={function(e){fd("password")(e.target.value);}} placeholder="dukapro123"/>
      <div style={{ display:"flex", gap:10, marginTop:4 }}>
        <Btn variant="outline" full onClick={onClose}>Cancel</Btn>
        <Btn variant="gold"    full onClick={function(){onSave(form);onClose();}}>Save Settings</Btn>
      </div>
    </Modal>
  );
}

/* ── TRANSACTION MODAL ──────────────────── */
function TxnModal({ txn, onClose, settings }) {
  var cur = settings.currency || "KES";
  if (!txn) return null;
  return (
    <Modal open={true} onClose={onClose} title={"Transaction #"+txn.id}>
      <pre style={{ fontFamily:"'Courier New',monospace", fontSize:12, background:C.cream, borderRadius:10, padding:"1.1rem", border:"1px dashed "+C.sand2, whiteSpace:"pre-wrap", lineHeight:1.7 }}>
        {buildReceiptLines(txn, settings.shopName, cur)}
      </pre>
      <div style={{ display:"flex", gap:10, marginTop:"1rem" }}>
        <Btn variant="outline" full onClick={onClose}>Close</Btn>
        <Btn variant="gold"    full onClick={function(){window.print();}}>🖨️ Print</Btn>
      </div>
    </Modal>
  );
}

/* ── MAIN APP ────────────────────────────── */
export default function App() {
  var initItems = useMemo(function(){ return SEED_ITEMS; }, []);
  var [items,    setItems]    = useState(initItems);
  var [sales,    setSales]    = useState(function(){ return buildSeedSales(initItems); });
  var [expenses, setExpenses] = useState(SEED_EXPENSES);
  var [settings, setSettings] = useState(function(){
    try {
      var raw = localStorage.getItem('dukapro_settings');
      return raw ? JSON.parse(raw) : { shopName:"My Shop", ownerName:"", location:"Nairobi, Kenya", currency:"KES", vat:0, password:"dukapro123" };
    } catch (e) {
      return { shopName:"My Shop", ownerName:"", location:"Nairobi, Kenya", currency:"KES", vat:0, password:"dukapro123" };
    }
  });
  var [page,     setPage]     = useState("dashboard");
  var [stage,    setStage]    = useState(localStorage.getItem('dukapro_logged_in') === 'true' ? 'app' : 'welcome');
  var [authShop, setAuthShop] = useState(settings.shopName || "");
  var [authPass, setAuthPass] = useState("");
  var [authError, setAuthError] = useState("");
  var [createShop, setCreateShop] = useState("");
  var [createOwner, setCreateOwner] = useState("");
  var [createPass, setCreatePass] = useState("");
  var [createPassConfirm, setCreatePassConfirm] = useState("");
  var [createError, setCreateError] = useState("");
  var [toasts,   setToasts]   = useState([]);
  var [showSett, setShowSett] = useState(false);
  var [sidebarOpen, setSidebarOpen] = useState(false);
  var [viewTxn,  setViewTxn]  = useState(null);
  var [now,      setNow]      = useState(new Date());

  var AUTH_PASSWORD = settings.password;

  function persistSettings(s) {
    setSettings(s);
    try { localStorage.setItem('dukapro_settings', JSON.stringify(s)); } catch (e) {}
  }

  useEffect(function(){
    var t = setInterval(function(){ setNow(new Date()); }, 1000);
    return function(){ clearInterval(t); };
  }, []);

  var addToast = useCallback(function(type, title, msg) {
    var id = uid();
    setToasts(function(p){ return p.concat([{ id:id, type:type, title:title, msg:msg||"" }]); });
    setTimeout(function(){ setToasts(function(p){ return p.filter(function(t){ return t.id!==id; }); }); }, 3500);
  }, []);

  function handleLogin(event) {
    event.preventDefault();
    setAuthError("");
    if (authShop.trim().toLowerCase() !== settings.shopName.trim().toLowerCase() || authPass !== AUTH_PASSWORD) {
      setAuthError("Shop name or password is incorrect.");
      return;
    }
    setStage("app");
    setPage("dashboard");
    setAuthPass("");
    localStorage.setItem('dukapro_logged_in', 'true');
    addToast("success", "Welcome back", "Logged in to " + settings.shopName);
  }

  function handleCreateAccount(event) {
    event.preventDefault();
    setCreateError("");
    if (!createShop.trim() || !createOwner.trim() || !createPass) {
      setCreateError("Please fill in all fields.");
      return;
    }
    if (createPass !== createPassConfirm) {
      setCreateError("Passwords do not match.");
      return;
    }
    var newSettings = Object.assign({}, settings, {
      shopName: createShop.trim(),
      ownerName: createOwner.trim(),
      password: createPass,
    });
    persistSettings(newSettings);
    setAuthShop(createShop.trim());
    setCreatePass("");
    setCreatePassConfirm("");
    setCreateOwner("");
    setCreateShop("");
    setStage("login");
    addToast("success", "Account created", "You can now login with your new shop account.");
  }

  function handleLogout() {
    localStorage.removeItem('dukapro_logged_in');
    setStage("welcome");
    setAuthShop("");
    setAuthPass("");
    setPage("dashboard");
    addToast("success", "Logged out", "You have been logged out successfully.");
  }

  var lowCount = items.filter(function(i){ return i.qty <= (i.low||5); }).length;
  var DAY_NAMES   = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  var MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  var NAV_ITEMS = [
    { id:"dashboard",  icon:<FaChartBar />, label:"Dashboard"      },
    { id:"sales",      icon:<FaShoppingCart />, label:"Record Sale"     },
    { id:"stock",      icon:<FaBox />, label:"Inventory",  badge:lowCount },
    { id:"expenses",   icon:<FaMoneyBillWave />, label:"Expenses"        },
    { id:"analytics",  icon:<FaChartLine />, label:"Analytics"       },
    { id:"reports",    icon:<FaClipboardList />, label:"Reports & Audit" },
    { id:"calculator", icon:<FaCalculator />, label:"Calculator"      },
  ];

  var PAGE_TITLES = {
    dashboard:  ["Dashboard",       "Today's overview"],
    sales:      ["Record Sale",     "Add items and complete transaction"],
    stock:      ["Inventory",       "Manage your stock"],
    expenses:   ["Expenses",        "Track running costs"],
    analytics:  ["Analytics",       "Data-driven insights"],
    reports:    ["Reports & Audit", "Full business audit trail"],
    calculator: ["Calculator",      "Standard · Restock · Customer Bill"],
  };
  var pt = PAGE_TITLES[page] || ["",""];

  function NavButton(props) {
    var n = props.n, active = page===n.id;
    return (
      <button onClick={function(){ setPage(n.id); setSidebarOpen(false); }}
        style={{ display:"flex", alignItems:"center", gap:10, padding:"0.6rem 0.75rem", borderRadius:9,
          fontSize:13, fontWeight:600, cursor:"pointer", width:"100%", textAlign:"left", border:"none",
          marginBottom:2, background:active?C.gold:"none", color:active?"#000000":"#ffffff",
          transition:"all 0.15s", position:"relative" }}
        onMouseEnter={function(e){ if(!active){ e.currentTarget.style.background="rgba(255,255,255,0.1)"; e.currentTarget.style.color="#ffffff"; }}}
        onMouseLeave={function(e){ if(!active){ e.currentTarget.style.background="none"; e.currentTarget.style.color="#ffffff"; }}}>
        <span style={{ fontSize:"1.05rem", width:22, textAlign:"center", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center" }}>{n.icon}</span>
        {n.label}
        {n.badge>0 && <span style={{ marginLeft:"auto", background:C.red, color:"white", fontSize:9, padding:"1px 6px", borderRadius:99, fontWeight:700 }}>{n.badge}</span>}
      </button>
    );
  }

  var SidebarInner = (
    <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
      <div style={{ padding:"1.3rem 1.2rem 0.8rem", borderBottom:"1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:38, height:38, borderRadius:10, background:C.gold, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.3rem", flexShrink:0, color:"#000000" }}><FaStore /></div>
          <div>
            <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:"1.2rem", fontWeight:800, color:"#ffffff", lineHeight:1 }}>Duka Pro</div>
            <div style={{ fontSize:10, color:"#cccccc", marginTop:2, letterSpacing:"0.04em" }}>Smart Retail · Africa</div>
          </div>
        </div>
      </div>
      <div style={{ padding:"0.65rem 1.2rem", borderBottom:"1px solid rgba(255,255,255,0.1)", marginBottom:"0.3rem" }}>
        <div style={{ fontSize:9, fontWeight:700, color:"#888888", textTransform:"uppercase", letterSpacing:"0.07em" }}>Your Shop</div>
        <div onClick={function(){ setShowSett(true); }}
          style={{ fontSize:13, color:"#ffffff", fontWeight:600, marginTop:3, cursor:"pointer", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}
          onMouseEnter={function(e){e.currentTarget.style.color=C.goldL;}}
          onMouseLeave={function(e){e.currentTarget.style.color="#ffffff";}}>
          {settings.shopName}
        </div>
      </div>
      <nav style={{ flex:1, padding:"0.3rem 0.7rem", overflowY:"auto" }}>
        <div style={{ fontSize:9, fontWeight:700, color:"#888888", textTransform:"uppercase", letterSpacing:"0.1em", padding:"0.6rem 0.5rem 0.3rem" }}>Main</div>
        {NAV_ITEMS.slice(0,4).map(function(n){ return <NavButton key={n.id} n={n}/>; })}
        <div style={{ fontSize:9, fontWeight:700, color:"#888888", textTransform:"uppercase", letterSpacing:"0.1em", padding:"0.6rem 0.5rem 0.3rem", marginTop:4 }}>Insights</div>
        {NAV_ITEMS.slice(4,6).map(function(n){ return <NavButton key={n.id} n={n}/>; })}
        <div style={{ fontSize:9, fontWeight:700, color:"#888888", textTransform:"uppercase", letterSpacing:"0.1em", padding:"0.6rem 0.5rem 0.3rem", marginTop:4 }}>Tools</div>
        {NAV_ITEMS.slice(6).map(function(n){ return <NavButton key={n.id} n={n}/>; })}
        <div style={{ fontSize:9, fontWeight:700, color:"#888888", textTransform:"uppercase", letterSpacing:"0.1em", padding:"0.6rem 0.5rem 0.3rem", marginTop:4 }}>Setup</div>
        <button onClick={function(){setShowSett(true);setSidebarOpen(false);}}
          style={{ display:"flex", alignItems:"center", gap:10, padding:"0.6rem 0.75rem", borderRadius:9, fontSize:13, fontWeight:600, cursor:"pointer", width:"100%", textAlign:"left", border:"none", background:"none", color:"#ffffff", transition:"all 0.15s" }}
          onMouseEnter={function(e){e.currentTarget.style.background="rgba(255,255,255,0.1)";e.currentTarget.style.color="#ffffff";}}
          onMouseLeave={function(e){e.currentTarget.style.background="none";e.currentTarget.style.color="#ffffff";}}>
          <span style={{ fontSize:"1.05rem", width:22, textAlign:"center", display:"flex", alignItems:"center", justifyContent:"center" }}><FaCog /></span>Settings
        </button>
        <button onClick={handleLogout}
          style={{ display:"flex", alignItems:"center", gap:10, padding:"0.6rem 0.75rem", borderRadius:9, fontSize:13, fontWeight:600, cursor:"pointer", width:"100%", textAlign:"left", border:"none", background:"none", color:"#ffffff", transition:"all 0.15s", marginTop:6 }}
          onMouseEnter={function(e){e.currentTarget.style.background="rgba(255,255,255,0.1)";e.currentTarget.style.color="#ffffff";}}
          onMouseLeave={function(e){e.currentTarget.style.background="none";e.currentTarget.style.color="#ffffff";}}>
          <span style={{ fontSize:"1.05rem", width:22, textAlign:"center", display:"flex", alignItems:"center", justifyContent:"center" }}><FaSignOutAlt /></span>Logout
        </button>
      </nav>
      <div style={{ padding:"0.9rem 1.2rem", borderTop:"1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ fontSize:10, color:"#888888" }}>{DAY_NAMES[now.getDay()]}, {now.getDate()} {MONTH_NAMES[now.getMonth()]} {now.getFullYear()}</div>
        <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:"1.05rem", fontWeight:700, color:"#ffffff" }}>
          {now.toLocaleTimeString("en-KE",{hour:"2-digit",minute:"2-digit"})}
        </div>
      </div>
    </div>
  );

  /* Mobile bottom nav items */
  var mobileNav = [
    { id:"dashboard",  icon:<FaHome />, label:"Home"    },
    { id:"sales",      icon:<FaShoppingCart />, label:"Sale"    },
    { id:"stock",      icon:<FaBox />, label:"Stock"   },
    { id:"analytics",  icon:<FaChartLine />, label:"Insights"},
    { id:"calculator", icon:<FaCalculator />, label:"Calc"    },
  ];

  if (stage !== "app") {
    return (
      <div style={{ fontFamily:"'Nunito',sans-serif", minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:"linear-gradient(135deg, #f9fafb 0%, #fde68a 100%)", padding:20 }}>
        <div style={{ width:"100%", maxWidth:520, background:C.white, borderRadius:24, boxShadow:"0 32px 80px rgba(17,24,39,0.12)", overflow:"hidden" }}>
          <div style={{ padding:"3rem 2.5rem", textAlign:"center", background:C.gold, color:C.ink }}>
            <div style={{ fontSize:48, fontWeight:900, letterSpacing:"-0.04em", marginBottom:12 }}>DukaPro</div>
            <div style={{ fontSize:18, fontWeight:600, opacity:0.95 }}>Your shop's smartest sales, stock and retail dashboard.</div>
          </div>

          {stage === "welcome" ? (
            <div style={{ padding:"2rem 2.5rem", color:C.ink }}>
              <p style={{ fontSize:16, lineHeight:1.8, marginBottom:24 }}>Welcome to DukaPro — the retail management app built for busy dukas and small shops. Track stock, record sales, and keep your shop running smoothly.</p>
              <button onClick={function(){ setStage("login"); setAuthError(""); }}
                style={{ width:"100%", background:C.gold, color:C.ink, border:"none", borderRadius:12, padding:"0.95rem 1rem", fontSize:16, fontWeight:700, cursor:"pointer" }}>
                Continue to Login
              </button>
            </div>
          ) : stage === "login" ? (
            <div style={{ padding:"2rem 2.5rem", color:C.ink }}>
              <div style={{ fontSize:20, fontWeight:700, marginBottom:8 }}>Attendant Login</div>
              <div style={{ fontSize:13, color:C.sand4, marginBottom:20 }}>Enter shop name and password to access DukaPro.</div>
              <form onSubmit={handleLogin}>
                <label style={{ display:"block", marginBottom:12, fontWeight:700 }}>Shop Name</label>
                <input value={authShop} onChange={function(e){ setAuthShop(e.target.value); }} placeholder={settings.shopName}
                  style={{ width:"100%", padding:"0.95rem 1rem", borderRadius:12, border:"1px solid #dcdcdc", marginBottom:16, fontSize:15 }} />
                <label style={{ display:"block", marginBottom:12, fontWeight:700 }}>Password</label>
                <input type="password" value={authPass} onChange={function(e){ setAuthPass(e.target.value); }}
                  style={{ width:"100%", padding:"0.95rem 1rem", borderRadius:12, border:"1px solid #dcdcdc", marginBottom:16, fontSize:15 }} />
                {authError && <div style={{ marginBottom:16, color:C.red, fontWeight:700 }}>{authError}</div>}
                <button type="submit"
                  style={{ width:"100%", background:C.gold, color:C.ink, border:"none", borderRadius:12, padding:"0.95rem 1rem", fontSize:16, fontWeight:700, cursor:"pointer" }}>
                  Login
                </button>
                <button type="button" onClick={function(){ setStage("create"); setCreateError(""); }}
                  style={{ width:"100%", marginTop:12, background:C.cream, color:C.ink, border:"1px solid #dcdcdc", borderRadius:12, padding:"0.95rem 1rem", fontSize:15, cursor:"pointer" }}>
                  Create Shop Account
                </button>
                <button type="button" onClick={function(){ setStage("welcome"); setAuthError(""); }}
                  style={{ width:"100%", marginTop:12, background:"transparent", color:C.ink, border:"1px solid #dcdcdc", borderRadius:12, padding:"0.95rem 1rem", fontSize:15, cursor:"pointer" }}>
                  Back to Welcome
                </button>
              </form>
            </div>
          ) : (
            <div style={{ padding:"2rem 2.5rem", color:C.ink }}>
              <div style={{ fontSize:20, fontWeight:700, marginBottom:8 }}>Create Shop Account</div>
              <div style={{ fontSize:13, color:C.sand4, marginBottom:20 }}>Create a new shop account for login access.</div>
              <form onSubmit={handleCreateAccount}>
                <label style={{ display:"block", marginBottom:12, fontWeight:700 }}>Shop Name</label>
                <input value={createShop} onChange={function(e){ setCreateShop(e.target.value); }} placeholder="MwangisSupaStore"
                  style={{ width:"100%", padding:"0.95rem 1rem", borderRadius:12, border:"1px solid #dcdcdc", marginBottom:16, fontSize:15 }} />
                <label style={{ display:"block", marginBottom:12, fontWeight:700 }}>Shop Owner</label>
                <input value={createOwner} onChange={function(e){ setCreateOwner(e.target.value); }} placeholder="Owner name"
                  style={{ width:"100%", padding:"0.95rem 1rem", borderRadius:12, border:"1px solid #dcdcdc", marginBottom:16, fontSize:15 }} />
                <label style={{ display:"block", marginBottom:12, fontWeight:700 }}>Password</label>
                <input type="password" value={createPass} onChange={function(e){ setCreatePass(e.target.value); }}
                  style={{ width:"100%", padding:"0.95rem 1rem", borderRadius:12, border:"1px solid #dcdcdc", marginBottom:16, fontSize:15 }} />
                <label style={{ display:"block", marginBottom:12, fontWeight:700 }}>Confirm Password</label>
                <input type="password" value={createPassConfirm} onChange={function(e){ setCreatePassConfirm(e.target.value); }}
                  style={{ width:"100%", padding:"0.95rem 1rem", borderRadius:12, border:"1px solid #dcdcdc", marginBottom:16, fontSize:15 }} />
                {createError && <div style={{ marginBottom:16, color:C.red, fontWeight:700 }}>{createError}</div>}
                <button type="submit"
                  style={{ width:"100%", background:C.gold, color:C.ink, border:"none", borderRadius:12, padding:"0.95rem 1rem", fontSize:16, fontWeight:700, cursor:"pointer" }}>
                  Create Account
                </button>
                <button type="button" onClick={function(){ setStage("login"); setCreateError(""); }}
                  style={{ width:"100%", marginTop:12, background:"transparent", color:C.ink, border:"1px solid #dcdcdc", borderRadius:12, padding:"0.95rem 1rem", fontSize:15, cursor:"pointer" }}>
                  Back to Login
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily:"'Nunito',sans-serif", background:C.sand, minHeight:"100vh", display:"flex" }}>
      <style>{FONT_IMPORT + `
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:4px;height:4px}
        ::-webkit-scrollbar-thumb{background:${C.sand3};border-radius:99px}
        @keyframes toastIn{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:none}}
        @keyframes modalIn{from{opacity:0;transform:scale(0.94) translateY(10px)}to{opacity:1;transform:none}}
        @keyframes spin{to{transform:rotate(360deg)}}
        input[type=number]::-webkit-outer-spin-button,
        input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
        input[type=number]{-moz-appearance:textfield}
        #desktop-sb{display:flex}
        #main-area{margin-left:230px}
        #hamburger{display:none}
        #mobile-bnav{display:none}
        @media(max-width:768px){
          #desktop-sb{display:none!important}
          #main-area{margin-left:0!important}
          #hamburger{display:flex!important}
          #mobile-bnav{display:flex!important;position:fixed;bottom:0;left:0;right:0;background:${C.white};border-top:1px solid ${C.sand2};z-index:49;padding:4px 0}
        }
      `}</style>

      {/* Desktop sidebar */}
      <aside id="desktop-sb" style={{ width:230, background:"#000000", position:"fixed", top:0, left:0, bottom:0, zIndex:50, flexDirection:"column" }}>
        {SidebarInner}
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div onClick={function(){setSidebarOpen(false);}}
          style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", zIndex:200, display:"flex" }}>
          <div onClick={function(e){e.stopPropagation();}}
            style={{ width:240, background:"#000000", height:"100%", overflowY:"auto" }}>
            {SidebarInner}
          </div>
        </div>
      )}

      {/* Main */}
      <div id="main-area" style={{ flex:1, display:"flex", flexDirection:"column", minHeight:"100vh", minWidth:0 }}>
        {/* Topbar */}
        <div style={{ height:60, background:C.white, borderBottom:"1px solid "+C.sand2, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 1.5rem", position:"sticky", top:0, zIndex:40, boxShadow:"0 1px 6px rgba(0,0,0,0.04)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <button id="hamburger" onClick={function(){setSidebarOpen(true);}}
              style={{ background:"none", border:"none", fontSize:"1.3rem", cursor:"pointer", color:C.ink }}>☰</button>
            <div>
              <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:"1.1rem", fontWeight:700, color:C.ink }}>{pt[0]}</div>
              <div style={{ fontSize:11, color:C.sand4 }}>{pt[1]}</div>
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            {lowCount>0 && (
              <button onClick={function(){setPage("stock");}}
                style={{ display:"flex", alignItems:"center", gap:6, background:C.redPale, color:C.red, padding:"4px 10px", borderRadius:8, fontSize:11, fontWeight:700, border:"none", cursor:"pointer" }}>
                <FaExclamationTriangle /> {lowCount} Low Stock
              </button>
            )}
            <Btn variant="gold" size="sm" onClick={function(){setPage("sales");}}>+ Record Sale</Btn>
            <button onClick={function(){setShowSett(true);}}
              style={{ width:34, height:34, borderRadius:9, border:"1.5px solid "+C.sand2, background:C.white, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, color:C.ink }}><FaCog /></button>
          </div>
        </div>

        {/* Page content */}
        <div style={{ padding:"1.4rem 1.5rem", flex:1, overflowY:"auto", paddingBottom:"5rem" }}>
          {page==="dashboard"  && <DashboardPage items={items} sales={sales} expenses={expenses} settings={settings} onNav={setPage} onTxn={setViewTxn}/>}
          {page==="sales"      && <SalesPage items={items} setItems={setItems} setSales={setSales} settings={settings} addToast={addToast}/>}
          {page==="stock"      && <InventoryPage items={items} setItems={setItems} settings={settings} addToast={addToast}/>}
          {page==="expenses"   && <ExpensesPage expenses={expenses} setExpenses={setExpenses} settings={settings} addToast={addToast}/>}
          {page==="analytics"  && <AnalyticsPage items={items} sales={sales} expenses={expenses} settings={settings}/>}
          {page==="reports"    && <ReportsPage items={items} sales={sales} expenses={expenses} settings={settings} onTxn={setViewTxn}/>}
          {page==="calculator" && <CalculatorPage items={items} settings={settings} addToast={addToast}/>}
        </div>

        {/* Mobile bottom nav */}
        <div id="mobile-bnav">
          {mobileNav.map(function(n) {
            return (
              <button key={n.id} onClick={function(){setPage(n.id);}}
                style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:2, padding:"6px 4px",
                  border:"none", background:"none", cursor:"pointer", color:page===n.id?C.gold:C.sand4, transition:"color 0.15s" }}>
                <span style={{ fontSize:18 }}>{n.icon}</span>
                <span style={{ fontSize:9, fontWeight:700 }}>{n.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <SettingsModal open={showSett} onClose={function(){setShowSett(false);}} settings={settings} onSave={function(s){persistSettings(s);addToast("success","Settings Saved",s.shopName);}}/>
      {viewTxn && <TxnModal txn={viewTxn} onClose={function(){setViewTxn(null);}} settings={settings}/>}
      <Toasts list={toasts} remove={function(id){setToasts(function(p){return p.filter(function(t){return t.id!==id;});});}}/>
    </div>
  );
}
