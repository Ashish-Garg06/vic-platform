import { useState, useEffect, useRef, useCallback } from "react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from "recharts";

/* ================================================================
   GLOBAL STYLES
================================================================ */
const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
:root{
  --bg:#030B1A;--bg2:#081020;--card:#0C1A2E;--card2:#112237;
  --border:rgba(59,130,246,0.12);--border2:rgba(59,130,246,0.28);
  --blue:#3B82F6;--bluedark:#1D4ED8;--bluelight:#60A5FA;
  --emerald:#10B981;--emeraldlight:#34D399;
  --purple:#8B5CF6;--amber:#F59E0B;--rose:#F43F5E;--cyan:#06B6D4;
  --text:#F1F5F9;--text2:#94A3B8;--text3:#64748B;
  --fd:'Syne',sans-serif;--fb:'DM Sans',sans-serif;
}
body{background:var(--bg);color:var(--text);font-family:var(--fb);line-height:1.6;min-height:100vh}
::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:var(--bg2)}
::-webkit-scrollbar-thumb{background:var(--bluedark);border-radius:10px}
@keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
.fadeUp{animation:fadeUp .5s ease forwards}
.float{animation:float 4s ease-in-out infinite}
.spinner{animation:spin 1s linear infinite}
.pulseDot{animation:pulse 2s ease-in-out infinite}
input,textarea,select{outline:none;font-family:var(--fb)}
input:focus,textarea:focus,select:focus{border-color:var(--blue)!important;box-shadow:0 0 0 3px rgba(59,130,246,0.12)}
`;

/* ================================================================
   MOCK DATA
================================================================ */
const MENTORS = [
  {id:1,name:"Dr. Priya Sharma",role:"FinTech & Banking",company:"IIT Bombay",exp:"18 yrs",rating:4.9,sessions:342,tags:["FinTech","Strategy","Blockchain"],col:"#3B82F6",avail:true,bio:"Former VP at HDFC Bank. Mentor to 80+ startups in fintech regulation and scale-up strategy."},
  {id:2,name:"Arjun Mehta",role:"B2B SaaS & GTM",company:"Sequoia Capital",exp:"15 yrs",rating:4.8,sessions:289,tags:["SaaS","GTM","Product"],col:"#8B5CF6",avail:true,bio:"Led 20+ SaaS investments. Expert in go-to-market strategy and product-market fit discovery."},
  {id:3,name:"Kavita Reddy",role:"AI/ML & Deep Tech",company:"Google AI",exp:"12 yrs",rating:4.9,sessions:201,tags:["AI/ML","Deep Tech","Research"],col:"#10B981",avail:false,bio:"AI research scientist turned investor. Builds tech moats for deep tech startups."},
  {id:4,name:"Rahul Bansal",role:"D2C & Consumer Brands",company:"Myntra Alumni",exp:"10 yrs",rating:4.7,sessions:178,tags:["D2C","Branding","Marketing"],col:"#F59E0B",avail:true,bio:"Built Myntra's private label from ₹0 to ₹200Cr. Expert in D2C brand building."},
  {id:5,name:"Sunita Nair",role:"Startup Legal & IP",company:"AZB & Partners",exp:"20 yrs",rating:4.8,sessions:156,tags:["Legal","IP/Patent","Compliance"],col:"#F43F5E",avail:true,bio:"Senior partner at AZB. Expert in startup legal frameworks, term sheets, and IP."},
  {id:6,name:"Vikram Singh",role:"CleanTech & ESG Investing",company:"TATA Capital",exp:"14 yrs",rating:4.6,sessions:134,tags:["CleanTech","ESG","Impact"],col:"#06B6D4",avail:true,bio:"Impact investor at TATA Capital. Focused on sustainability, renewable energy, and ESG."},
  {id:7,name:"Prof. Anand Kumar",role:"Business Strategy & BMC",company:"IIM Ahmedabad",exp:"22 yrs",rating:4.9,sessions:412,tags:["Strategy","BMC","Leadership"],col:"#84CC16",avail:true,bio:"Professor at IIM-A. Author of 'Startup Blueprint'. Mentor to 200+ founders."},
  {id:8,name:"Ritu Nanda",role:"Fundraising & Pitch Coach",company:"Kalaari Capital",exp:"11 yrs",rating:4.8,sessions:223,tags:["Fundraising","Pitch","VC"],col:"#EC4899",avail:false,bio:"Helped 50+ startups raise ₹500Cr+ collectively. Expert pitch coach."},
];

const INVESTORS = [
  {id:1,name:"Nexus Venture Partners",type:"Venture Capital",focus:["SaaS","Consumer","FinTech"],stage:"Series A / B",ticket:"₹5Cr – ₹50Cr",portfolio:85,match:92,city:"Mumbai"},
  {id:2,name:"Blume Ventures",type:"Venture Capital",focus:["Deep Tech","Consumer","B2B"],stage:"Pre-Seed / Seed",ticket:"₹1Cr – ₹15Cr",portfolio:120,match:78,city:"Bangalore"},
  {id:3,name:"Rajan Anandan",type:"Angel Investor",focus:["SaaS","EdTech","HealthTech"],stage:"Pre-Seed",ticket:"₹25L – ₹2Cr",portfolio:45,match:85,city:"Bangalore"},
  {id:4,name:"3one4 Capital",type:"Venture Capital",focus:["Deep Tech","Enterprise","D2C"],stage:"Seed / Series A",ticket:"₹2Cr – ₹30Cr",portfolio:65,match:70,city:"Bangalore"},
  {id:5,name:"Kalaari Capital",type:"Venture Capital",focus:["Consumer Tech","B2B SaaS","FinTech"],stage:"Seed / Series A",ticket:"₹3Cr – ₹40Cr",portfolio:95,match:88,city:"Bangalore"},
  {id:6,name:"Prime Venture Partners",type:"Venture Capital",focus:["FinTech","SaaS","Healthcare"],stage:"Seed / Series A",ticket:"₹2Cr – ₹25Cr",portfolio:55,match:74,city:"Bangalore"},
];

const COURSES = [
  {id:1,title:"Business Model Canvas Mastery",cat:"Business",dur:"4h 30m",lessons:12,rating:4.8,enrolled:1240,progress:65,inst:"Prof. Anand Kumar",level:"Beginner",col:"#3B82F6",icon:"🎯"},
  {id:2,title:"Pitch Deck That Raises Millions",cat:"Fundraising",dur:"3h 15m",lessons:10,rating:4.9,enrolled:2100,progress:30,inst:"Ritu Nanda",level:"Intermediate",col:"#8B5CF6",icon:"💼"},
  {id:3,title:"Financial Modeling for Startups",cat:"Finance",dur:"6h",lessons:18,rating:4.7,enrolled:890,progress:0,inst:"CA Meera Joshi",level:"Advanced",col:"#10B981",icon:"📈"},
  {id:4,title:"Growth Hacking & Digital Marketing",cat:"Marketing",dur:"5h 45m",lessons:15,rating:4.8,enrolled:1680,progress:100,inst:"Rahul Bansal",level:"Intermediate",col:"#F59E0B",icon:"🚀"},
  {id:5,title:"Product Management Bootcamp",cat:"Product",dur:"8h",lessons:22,rating:4.9,enrolled:3400,progress:45,inst:"Neha Patel",level:"Intermediate",col:"#F43F5E",icon:"⚙️"},
  {id:6,title:"Startup Legal Essentials",cat:"Legal",dur:"3h",lessons:8,rating:4.6,enrolled:650,progress:0,inst:"Sunita Nair",level:"Beginner",col:"#06B6D4",icon:"⚖️"},
  {id:7,title:"Intellectual Property for Founders",cat:"Legal",dur:"2h 30m",lessons:7,rating:4.7,enrolled:480,progress:80,inst:"Adv. Rohit Shah",level:"Beginner",col:"#84CC16",icon:"💡"},
  {id:8,title:"Customer Development Framework",cat:"Research",dur:"4h",lessons:11,rating:4.8,enrolled:920,progress:20,inst:"Arjun Mehta",level:"Intermediate",col:"#EC4899",icon:"🔍"},
];

const EVENTS = [
  {id:1,title:"Demo Day — Cohort 8",type:"Demo Day",date:"Jun 20, 2026",time:"10:00 AM",loc:"Virtual + IIT Delhi",reg:420,cap:500,col:"#3B82F6",icon:"🎤"},
  {id:2,title:"HealthTech Hackathon 2026",type:"Hackathon",date:"Jul 5–7, 2026",time:"9:00 AM",loc:"Virtual",reg:280,cap:400,col:"#10B981",icon:"💻"},
  {id:3,title:"Pitch to Investors Masterclass",type:"Workshop",date:"Jun 25, 2026",time:"2:00 PM",loc:"Zoom",reg:156,cap:200,col:"#8B5CF6",icon:"🎯"},
  {id:4,title:"AI & Deep Tech Summit 2026",type:"Conference",date:"Jul 15, 2026",time:"11:00 AM",loc:"Bangalore + Virtual",reg:890,cap:1000,col:"#F59E0B",icon:"🤖"},
  {id:5,title:"Founder Networking Night",type:"Networking",date:"Jun 28, 2026",time:"6:00 PM",loc:"Bangalore + Virtual",reg:340,cap:500,col:"#F43F5E",icon:"🤝"},
  {id:6,title:"AgriTech Innovation Challenge",type:"Competition",date:"Aug 1, 2026",time:"10:00 AM",loc:"Virtual",reg:120,cap:300,col:"#84CC16",icon:"🌾"},
];

const FUNDING = [
  {id:1,name:"Startup India Seed Fund",auth:"DPIIT",amount:"₹20L – ₹50L",deadline:"Jul 31, 2026",cat:"Seed Fund",status:"open",myStatus:"applied",desc:"For DPIIT recognized startups less than 2 years old."},
  {id:2,name:"BIRAC BIG Grant",auth:"BIRAC",amount:"₹50L – ₹5Cr",deadline:"Jul 15, 2026",cat:"BioTech/HealthTech",status:"open",myStatus:"not-applied",desc:"Biotechnology Ignition Grant for bio-innovation startups."},
  {id:3,name:"DST NIDHI Grant",auth:"DST",amount:"₹25L – ₹1Cr",deadline:"Aug 5, 2026",cat:"Innovation",status:"open",myStatus:"not-applied",desc:"National Initiative for Developing & Harnessing Innovations."},
  {id:4,name:"MSME Technology Grant",auth:"MSME Ministry",amount:"₹10L – ₹25L",deadline:"Jun 30, 2026",cat:"Technology",status:"closing",myStatus:"approved",desc:"For MSME registered technology companies."},
  {id:5,name:"Atal Innovation Mission",auth:"NITI Aayog",amount:"₹1Cr – ₹2Cr",deadline:"Sep 1, 2026",cat:"Innovation",status:"open",myStatus:"not-applied",desc:"For startups < 5 years with novel tech solution."},
  {id:6,name:"SIDBI Fund of Funds",auth:"SIDBI",amount:"₹2Cr – ₹20Cr",deadline:"Rolling",cat:"Series A",status:"open",myStatus:"under-review",desc:"For SEBI registered startups with revenue > ₹1Cr."},
];

const RESOURCES = [
  {id:1,name:"Business Plan Master Template",cat:"Templates",fmt:"DOCX",sz:"2.4 MB",dl:3420,icon:"📄",col:"#3B82F6"},
  {id:2,name:"Pitch Deck — Investor Ready",cat:"Templates",fmt:"PPTX",sz:"8.1 MB",dl:5680,icon:"📊",col:"#8B5CF6"},
  {id:3,name:"3-Year Financial Model",cat:"Finance",fmt:"XLSX",sz:"1.2 MB",dl:2890,icon:"💹",col:"#10B981"},
  {id:4,name:"NDA Template (India)",cat:"Legal",fmt:"PDF",sz:"0.4 MB",dl:1230,icon:"⚖️",col:"#F43F5E"},
  {id:5,name:"Founder's Agreement",cat:"Legal",fmt:"PDF",sz:"0.6 MB",dl:980,icon:"🤝",col:"#F59E0B"},
  {id:6,name:"ESOP Plan Template",cat:"Legal",fmt:"DOCX",sz:"0.8 MB",dl:670,icon:"📋",col:"#06B6D4"},
  {id:7,name:"Market Research Framework",cat:"Research",fmt:"PDF",sz:"1.5 MB",dl:2100,icon:"🔍",col:"#84CC16"},
  {id:8,name:"OKR Planning Template",cat:"Templates",fmt:"XLSX",sz:"0.9 MB",dl:1230,icon:"🎯",col:"#EC4899"},
  {id:9,name:"VC Term Sheet Guide",cat:"Finance",fmt:"PDF",sz:"1.1 MB",dl:1450,icon:"💰",col:"#3B82F6"},
  {id:10,name:"Customer Discovery Script",cat:"Research",fmt:"DOCX",sz:"0.5 MB",dl:1670,icon:"🗣️",col:"#8B5CF6"},
  {id:11,name:"AWS Activate Credits Guide",cat:"Technology",fmt:"PDF",sz:"0.7 MB",dl:890,icon:"☁️",col:"#F59E0B"},
  {id:12,name:"Startup Legal Checklist",cat:"Legal",fmt:"PDF",sz:"0.3 MB",dl:1890,icon:"✅",col:"#10B981"},
];

const POSTS = [
  {id:1,author:"Amit Sharma",startup:"AgriSense AI",time:"2 hours ago",content:"Just closed our Pre-Seed round of ₹1.2Cr! 🎉 The VIC community and mentor sessions with Arjun Mehta were game-changing for our pitch. Forever grateful to this platform!",likes:47,comments:12,liked:false,col:"#3B82F6"},
  {id:2,author:"Priya Krishnan",startup:"EduPath",time:"5 hours ago",content:"Looking for co-founders with React Native experience for an EdTech startup targeting rural India. We have traction — 5K MAU and growing 40% MoM. Revenue positive. DM if interested!",likes:23,comments:8,liked:false,col:"#10B981"},
  {id:3,author:"Rohit Kumar",startup:"HealthSync",time:"1 day ago",content:"Completed the BIRAC BIG Grant application today! The Funding Cell resources from VIC were incredibly helpful. The financial model template alone saved 20+ hours of work.",likes:34,comments:6,liked:true,col:"#8B5CF6"},
  {id:4,author:"Sneha Patel",startup:"GreenLogix",time:"2 days ago",content:"Key insight from today's mentor session:\n\n'Don't chase funding, chase product-market fit. Funding follows traction, not the other way around.' — Vikram Singh\n\nThis completely changed our next 6 months plan.",likes:89,comments:21,liked:false,col:"#F59E0B"},
  {id:5,author:"Karan Gupta",startup:"TechBridge",time:"3 days ago",content:"Graduated from VIC's MVP Accelerator! 🎓 In 6 months: 0 → 200 paying customers, ₹40L ARR, 2 patent applications filed. This program is life-changing. Applications for next cohort are open — APPLY!",likes:112,comments:34,liked:false,col:"#F43F5E"},
];

const REVENUE_DATA = [
  {month:"Jan",revenue:2.1,customers:120,target:2.5},
  {month:"Feb",revenue:3.4,customers:180,target:3.0},
  {month:"Mar",revenue:4.2,customers:240,target:3.8},
  {month:"Apr",revenue:3.8,customers:220,target:4.2},
  {month:"May",revenue:5.6,customers:380,target:5.0},
  {month:"Jun",revenue:7.2,customers:520,target:6.5},
];

const SECTOR_DATA = [
  {name:"FinTech",value:28,color:"#3B82F6"},
  {name:"HealthTech",value:22,color:"#10B981"},
  {name:"EdTech",value:18,color:"#8B5CF6"},
  {name:"AgriTech",value:15,color:"#F59E0B"},
  {name:"DeepTech",value:12,color:"#F43F5E"},
  {name:"Others",value:5,color:"#64748B"},
];

const MILESTONES = [
  {id:1,title:"MVP Launch",deadline:"Jun 30, 2026",done:true,progress:100,col:"#10B981"},
  {id:2,title:"First 100 Paying Customers",deadline:"Jul 31, 2026",done:false,progress:68,col:"#3B82F6"},
  {id:3,title:"Seed Round Closure",deadline:"Aug 15, 2026",done:false,progress:35,col:"#8B5CF6"},
  {id:4,title:"Team of 10 Members",deadline:"Sep 30, 2026",done:false,progress:50,col:"#F59E0B"},
  {id:5,title:"Patent Application Filed",deadline:"Oct 15, 2026",done:false,progress:20,col:"#F43F5E"},
];

const ASSESSMENT_PARAMS = [
  {key:"innovation",label:"Innovation",weight:0.20,icon:"💡",desc:"How novel and unique is your solution?"},
  {key:"market",label:"Market Size",weight:0.15,icon:"📊",desc:"How large and growing is the TAM?"},
  {key:"team",label:"Team",weight:0.20,icon:"👥",desc:"How experienced and complementary is the team?"},
  {key:"technology",label:"Technology",weight:0.15,icon:"⚙️",desc:"How defensible is the tech stack?"},
  {key:"revenue",label:"Revenue Potential",weight:0.15,icon:"💰",desc:"What's the clarity of monetization?"},
  {key:"scalability",label:"Scalability",weight:0.15,icon:"🚀",desc:"Can the model scale globally?"},
];

const STARTUPS_ADMIN = [
  {id:1,name:"AgriSense AI",founder:"Amit Sharma",sector:"AgriTech",stage:"MVP",status:"Active",revenue:"₹24L",funding:"₹1.2Cr",score:82},
  {id:2,name:"HealthSync Pro",founder:"Rohit Kumar",sector:"HealthTech",stage:"Early Revenue",status:"Active",revenue:"₹68L",funding:"₹3Cr",score:88},
  {id:3,name:"EduPath India",founder:"Priya Krishnan",sector:"EdTech",stage:"Growth",status:"Active",revenue:"₹1.2Cr",funding:"₹5Cr",score:91},
  {id:4,name:"GreenLogix",founder:"Sneha Patel",sector:"CleanTech",stage:"MVP",status:"Active",revenue:"₹18L",funding:"₹75L",score:76},
  {id:5,name:"TechBridge",founder:"Karan Gupta",sector:"SaaS",stage:"Early Revenue",status:"Graduated",revenue:"₹40L",funding:"₹2Cr",score:85},
  {id:6,name:"NeuroPay",founder:"Ananya Singh",sector:"FinTech",stage:"Prototype",status:"Under Review",revenue:"₹0",funding:"₹25L",score:67},
  {id:7,name:"FarmLink",founder:"Raju Verma",sector:"AgriTech",stage:"Idea",status:"Pending",revenue:"₹0",funding:"₹0",score:55},
];

/* ================================================================
   UI PRIMITIVES
================================================================ */
const Av = ({name,col="#3B82F6",sz=40}) => {
  const ini = name?name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase():'?';
  return <div style={{width:sz,height:sz,borderRadius:'50%',background:`linear-gradient(135deg,${col},${col}aa)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:sz*.35,fontWeight:700,color:'#fff',flexShrink:0,border:'2px solid rgba(255,255,255,0.1)'}}>{ini}</div>;
};

const Bdg = ({text,v="blue",style:s={}}) => {
  const VS = {
    blue:{background:'rgba(59,130,246,0.15)',color:'#60A5FA',border:'1px solid rgba(59,130,246,0.25)'},
    emerald:{background:'rgba(16,185,129,0.15)',color:'#34D399',border:'1px solid rgba(16,185,129,0.25)'},
    amber:{background:'rgba(245,158,11,0.15)',color:'#FCD34D',border:'1px solid rgba(245,158,11,0.25)'},
    purple:{background:'rgba(139,92,246,0.15)',color:'#A78BFA',border:'1px solid rgba(139,92,246,0.25)'},
    rose:{background:'rgba(244,63,94,0.15)',color:'#FB7185',border:'1px solid rgba(244,63,94,0.25)'},
    gray:{background:'rgba(100,116,139,0.15)',color:'#94A3B8',border:'1px solid rgba(100,116,139,0.25)'},
    cyan:{background:'rgba(6,182,212,0.15)',color:'#67E8F9',border:'1px solid rgba(6,182,212,0.25)'},
    green:{background:'rgba(132,204,22,0.15)',color:'#a3e635',border:'1px solid rgba(132,204,22,0.25)'},
  };
  return <span style={{display:'inline-flex',alignItems:'center',padding:'3px 10px',borderRadius:100,fontSize:11,fontWeight:700,letterSpacing:.3,...(VS[v]||VS.blue),...s}}>{text}</span>;
};

const Prog = ({val,green=false}) => (
  <div style={{height:6,background:'rgba(255,255,255,0.06)',borderRadius:100,overflow:'hidden'}}>
    <div style={{height:'100%',borderRadius:100,width:`${Math.min(100,val||0)}%`,background:green?'linear-gradient(90deg,#10B981,#3B82F6)':'linear-gradient(90deg,#3B82F6,#8B5CF6)',transition:'width .8s ease'}}/>
  </div>
);

const Card = ({children,style:s={}}) => (
  <div style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:16,padding:24,...s}}>{children}</div>
);

const StatCard = ({label,value,change,icon,col="#3B82F6",sub}) => (
  <div style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:14,padding:20,position:'relative',overflow:'hidden',transition:'all .3s ease'}}>
    <div style={{position:'absolute',top:0,right:0,width:80,height:80,background:`radial-gradient(circle,${col}22 0%,transparent 70%)`,borderRadius:'0 14px 0 0'}}/>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
      <span style={{fontSize:13,color:'var(--text2)',fontWeight:500}}>{label}</span>
      <span style={{fontSize:22}}>{icon}</span>
    </div>
    <div style={{fontFamily:'var(--fd)',fontSize:28,fontWeight:800,marginBottom:6}}>{value}</div>
    {change&&<div style={{fontSize:12,color:change.startsWith('+')?'#10B981':'#EF4444'}}>{change}</div>}
    {sub&&<div style={{fontSize:12,color:'var(--text3)',marginTop:4}}>{sub}</div>}
  </div>
);

const PgHdr = ({title,sub,actions}) => (
  <div style={{marginBottom:28}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:12}}>
      <div>
        <h1 style={{fontFamily:'var(--fd)',fontSize:26,fontWeight:700,marginBottom:4}}>{title}</h1>
        {sub&&<p style={{color:'var(--text2)',fontSize:14}}>{sub}</p>}
      </div>
      {actions&&<div style={{display:'flex',gap:10}}>{actions}</div>}
    </div>
  </div>
);

const Btn = ({children,onClick,variant="primary",style:s={},disabled=false}) => {
  const VS = {
    primary:{background:'linear-gradient(135deg,#3B82F6,#2563EB)',border:'none',color:'#fff'},
    secondary:{background:'transparent',border:'1px solid rgba(59,130,246,0.3)',color:'#60A5FA'},
    ghost:{background:'transparent',border:'none',color:'var(--text2)'},
    emerald:{background:'linear-gradient(135deg,#10B981,#059669)',border:'none',color:'#fff'},
    danger:{background:'linear-gradient(135deg,#F43F5E,#E11D48)',border:'none',color:'#fff'},
  };
  return <button onClick={onClick} disabled={disabled} style={{...VS[variant],padding:'10px 20px',borderRadius:10,fontSize:14,fontWeight:600,cursor:disabled?'not-allowed':'pointer',fontFamily:'var(--fb)',transition:'all .2s ease',opacity:disabled?.6:1,...s}}>{children}</button>;
};

const ChartTip = ({active,payload,label,pfx="",sfx=""}) => {
  if(!active||!payload?.length) return null;
  return <div style={{background:'#0C1A2E',border:'1px solid rgba(59,130,246,0.3)',borderRadius:10,padding:'10px 14px',fontSize:13}}>
    <p style={{color:'var(--text2)',marginBottom:6}}>{label}</p>
    {payload.map((p,i)=><p key={i} style={{color:p.color,fontWeight:600}}>{p.name}: {pfx}{typeof p.value==='number'?p.value.toFixed(1):p.value}{sfx}</p>)}
  </div>;
};

const Modal = ({onClose,children}) => (
  <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.75)',backdropFilter:'blur(4px)',zIndex:1000,display:'flex',alignItems:'center',justifyContent:'center',padding:20}} onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
    <div style={{background:'var(--card)',border:'1px solid var(--border2)',borderRadius:20,padding:32,maxWidth:520,width:'100%',maxHeight:'80vh',overflowY:'auto',animation:'fadeUp .3s ease'}}>{children}</div>
  </div>
);

const GText = ({children,style:s={}}) => (
  <span style={{background:'linear-gradient(135deg,#3B82F6 0%,#8B5CF6 100%)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text',...s}}>{children}</span>
);

/* ================================================================
   LAYOUT: SIDEBAR
================================================================ */
const Sidebar = ({page,setPage,user,setUser}) => {
  const isAdmin = user?.role==='admin';
  const nav = isAdmin?[
    {id:'admin',icon:'📊',label:'Overview'},
    {id:'startups-admin',icon:'🚀',label:'Startups'},
    {id:'mentors',icon:'👥',label:'Mentors'},
    {id:'courses',icon:'📚',label:'Courses'},
    {id:'events',icon:'📅',label:'Events'},
    {id:'funding',icon:'💰',label:'Funding'},
    {id:'community',icon:'💬',label:'Community'},
    {id:'ai',icon:'🤖',label:'AI Assistant'},
  ]:[
    {id:'dashboard',icon:'📊',label:'Dashboard'},
    {id:'mentors',icon:'👥',label:'Mentors'},
    {id:'investors',icon:'💼',label:'Investors'},
    {id:'courses',icon:'📚',label:'Academy'},
    {id:'resources',icon:'📁',label:'Resources'},
    {id:'funding',icon:'💰',label:'Grants'},
    {id:'events',icon:'📅',label:'Events'},
    {id:'community',icon:'💬',label:'Community'},
    {id:'assessment',icon:'🏆',label:'Assessment'},
    {id:'patent',icon:'💡',label:'IP & Patents'},
    {id:'ai',icon:'🤖',label:'AI Assistant'},
  ];
  const rolCol = {admin:'#F59E0B',mentor:'#10B981',startup:'#3B82F6'}[user?.role]||'#3B82F6';
  return (
    <div style={{width:255,minHeight:'100vh',background:'var(--bg2)',borderRight:'1px solid var(--border)',display:'flex',flexDirection:'column',position:'fixed',left:0,top:0,zIndex:100}}>
      <div style={{padding:'20px 20px 16px',borderBottom:'1px solid var(--border)'}}>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <div style={{width:36,height:36,borderRadius:10,background:'linear-gradient(135deg,#3B82F6,#8B5CF6)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18}}>🚀</div>
          <div>
            <div style={{fontFamily:'var(--fd)',fontWeight:800,fontSize:15,letterSpacing:'-0.5px'}}>VIC Platform</div>
            <div style={{fontSize:10,color:'var(--text3)'}}>Virtual Incubation Center</div>
          </div>
        </div>
      </div>
      {user&&(
        <div style={{padding:'14px 20px',borderBottom:'1px solid var(--border)'}}>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <Av name={user.name} col={rolCol} sz={36}/>
            <div style={{minWidth:0}}>
              <div style={{fontSize:13,fontWeight:600,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{user.name}</div>
              <div style={{fontSize:10,color:'var(--text3)'}}>{user.role==='admin'?'⭐ Administrator':user.role==='mentor'?'🎓 Mentor':`🚀 ${user.startup||'Founder'}`}</div>
            </div>
          </div>
          {user.role==='startup'&&<div style={{marginTop:10}}><div style={{display:'flex',justifyContent:'space-between',fontSize:10,color:'var(--text3)',marginBottom:4}}><span>Profile</span><span>72%</span></div><Prog val={72}/></div>}
        </div>
      )}
      <div style={{flex:1,padding:'10px 0',overflowY:'auto'}}>
        {nav.map(item=>{
          const active = page===item.id;
          return <div key={item.id} onClick={()=>setPage(item.id)} style={{display:'flex',alignItems:'center',gap:10,padding:'9px 16px',margin:'2px 8px',borderRadius:10,cursor:'pointer',fontSize:14,fontWeight:500,transition:'all .2s ease',color:active?'#60A5FA':'var(--text2)',background:active?'linear-gradient(135deg,rgba(59,130,246,0.2),rgba(139,92,246,0.15))':'transparent',border:active?'1px solid rgba(59,130,246,0.2)':'1px solid transparent'}} onMouseEnter={e=>{if(!active){e.currentTarget.style.background='rgba(59,130,246,0.06)';e.currentTarget.style.color='var(--text)';}}} onMouseLeave={e=>{if(!active){e.currentTarget.style.background='transparent';e.currentTarget.style.color='var(--text2)';}}}><span style={{fontSize:18}}>{item.icon}</span><span>{item.label}</span>{item.id==='ai'&&<span style={{marginLeft:'auto',fontSize:9,fontWeight:700,padding:'2px 6px',background:'rgba(139,92,246,0.2)',color:'#A78BFA',borderRadius:100}}>AI</span>}</div>;
        })}
      </div>
      <div style={{padding:'12px',borderTop:'1px solid var(--border)'}}>
        <div onClick={()=>{setUser(null);setPage('home');}} style={{display:'flex',alignItems:'center',gap:10,padding:'9px 16px',borderRadius:10,cursor:'pointer',fontSize:14,color:'#FB7185',transition:'all .2s'}} onMouseEnter={e=>e.currentTarget.style.background='rgba(244,63,94,0.08)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
          <span>🚪</span><span>Logout</span>
        </div>
      </div>
    </div>
  );
};

/* ================================================================
   LAYOUT: TOP BAR (public)
================================================================ */
const TopBar = ({page,setPage}) => {
  const links = ['Home','Programs','Mentors','Events','About'];
  return (
    <div style={{position:'fixed',top:0,left:0,right:0,zIndex:50,height:64,display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 40px',background:'rgba(3,11,26,0.92)',backdropFilter:'blur(20px)',borderBottom:'1px solid var(--border)'}}>
      <div style={{display:'flex',alignItems:'center',gap:10,cursor:'pointer'}} onClick={()=>setPage('home')}>
        <div style={{width:32,height:32,borderRadius:8,background:'linear-gradient(135deg,#3B82F6,#8B5CF6)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16}}>🚀</div>
        <span style={{fontFamily:'var(--fd)',fontWeight:800,fontSize:18}}>VIC Platform</span>
      </div>
      <div style={{display:'flex',gap:2}}>
        {links.map(l=><button key={l} onClick={()=>setPage(l.toLowerCase())} style={{background:'transparent',border:'none',cursor:'pointer',padding:'8px 14px',borderRadius:8,fontSize:14,fontWeight:500,color:page===l.toLowerCase()?'var(--text)':'var(--text2)',fontFamily:'var(--fb)',transition:'color .2s'}} onMouseEnter={e=>e.currentTarget.style.color='var(--text)'} onMouseLeave={e=>{if(page!==l.toLowerCase())e.currentTarget.style.color='var(--text2)'}}>{l}</button>)}
      </div>
      <div style={{display:'flex',gap:10}}>
        <Btn variant="secondary" onClick={()=>setPage('login')} style={{padding:'8px 18px'}}>Login</Btn>
        <Btn onClick={()=>setPage('login')} style={{padding:'8px 18px'}}>Apply Now →</Btn>
      </div>
    </div>
  );
};

/* ================================================================
   PAGE: HOME
================================================================ */
const HomePage = ({setPage}) => {
  const feats = [
    {icon:"🚀",title:"Startup Dashboard",desc:"Real-time KPIs, milestones, revenue, and growth analytics with beautiful charts",col:"#3B82F6"},
    {icon:"🤖",title:"AI Assistant",desc:"Claude-powered guidance for business plans, pitch decks, and market research",col:"#8B5CF6"},
    {icon:"👥",title:"Mentor Connect",desc:"Book 1:1 sessions with 200+ industry experts, VCs, and successful founders",col:"#10B981"},
    {icon:"💰",title:"Funding Access",desc:"Government grants, angel investors, and VC opportunities matched to your stage",col:"#F59E0B"},
    {icon:"📚",title:"Learning Academy",desc:"100+ courses on entrepreneurship, finance, legal, product management, and more",col:"#F43F5E"},
    {icon:"🏆",title:"Assessment Engine",desc:"AI-evaluated scoring on innovation, team, market, tech, and scalability",col:"#06B6D4"},
  ];
  const stories = [
    {name:"AgriSense AI",founder:"Priya Sharma",sector:"AgriTech",raised:"₹8Cr",cust:"12K+",logo:"🌾",col:"#10B981"},
    {name:"HealthSync Pro",founder:"Rohit Kumar",sector:"HealthTech",raised:"₹15Cr",cust:"50K+",logo:"🏥",col:"#F43F5E"},
    {name:"EduPath India",founder:"Amit Verma",sector:"EdTech",raised:"₹5Cr",cust:"1L+",logo:"📚",col:"#3B82F6"},
    {name:"GreenLogix",founder:"Sneha Patel",sector:"CleanTech",raised:"₹12Cr",cust:"200+",logo:"🌿",col:"#8B5CF6"},
  ];
  const programs = [
    {name:"Idea Stage Bootcamp",dur:"3 months",cohort:"20 startups",benefits:["Structured Mentorship","Co-working Access","₹5L Seed Grant"],bv:"blue",col:"#3B82F6"},
    {name:"MVP Accelerator",dur:"6 months",cohort:"15 startups",benefits:["₹25L Grant","Investor Network","Product Support"],bv:"emerald",col:"#10B981"},
    {name:"Growth Catalyst",dur:"9 months",cohort:"10 startups",benefits:["₹1Cr+ Funding","Market Expansion","IPR Support"],bv:"purple",col:"#8B5CF6"},
  ];
  const partners=["IIT Delhi","IIM Bangalore","NASSCOM","DPIIT","SIDBI","Sequoia","TATA Trusts","Google for Startups","AWS Activate"];
  return (
    <div style={{fontFamily:'var(--fb)'}}>
      {/* HERO */}
      <section style={{minHeight:'100vh',display:'flex',alignItems:'center',position:'relative',overflow:'hidden',paddingTop:64,backgroundImage:'linear-gradient(rgba(59,130,246,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(59,130,246,0.04) 1px,transparent 1px)',backgroundSize:'40px 40px'}}>
        <div style={{position:'absolute',width:700,height:700,borderRadius:'50%',background:'radial-gradient(circle,rgba(59,130,246,0.08) 0%,transparent 70%)',top:-150,right:-150,pointerEvents:'none'}}/>
        <div style={{position:'absolute',width:500,height:500,borderRadius:'50%',background:'radial-gradient(circle,rgba(139,92,246,0.06) 0%,transparent 70%)',bottom:0,left:'10%',pointerEvents:'none'}}/>
        <div style={{maxWidth:1200,margin:'0 auto',padding:'80px 40px',width:'100%'}}>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:60,alignItems:'center'}}>
            <div className="fadeUp">
              <div style={{marginBottom:20}}><Bdg text="🌟 India's #1 Virtual Incubation Center" v="blue"/></div>
              <h1 style={{fontFamily:'var(--fd)',fontSize:58,fontWeight:800,lineHeight:1.05,letterSpacing:'-2px',marginBottom:20}}>Launch Your<br/><GText>Startup</GText><br/>Journey Today</h1>
              <p style={{fontSize:17,color:'var(--text2)',lineHeight:1.7,marginBottom:36,maxWidth:460}}>The most comprehensive virtual incubation platform for India's next generation of founders. Mentorship, AI assistance, funding access, and community support — all in one place.</p>
              <div style={{display:'flex',gap:12,marginBottom:48,flexWrap:'wrap'}}>
                <Btn onClick={()=>setPage('login')} style={{fontSize:16,padding:'14px 32px',boxShadow:'0 8px 24px rgba(59,130,246,0.3)'}}>Apply for Incubation →</Btn>
                <Btn variant="secondary" style={{fontSize:16,padding:'14px 32px'}}>▶ Watch Demo</Btn>
              </div>
              <div style={{display:'flex',gap:36,flexWrap:'wrap'}}>
                {[{v:"500+",l:"Startups",c:"#3B82F6"},{v:"₹52Cr+",l:"Funds Raised",c:"#10B981"},{v:"200+",l:"Mentors",c:"#8B5CF6"},{v:"85%",l:"Success Rate",c:"#F59E0B"}].map(s=><div key={s.l}><div style={{fontFamily:'var(--fd)',fontSize:30,fontWeight:800,color:s.c}}>{s.v}</div><div style={{fontSize:12,color:'var(--text3)',marginTop:3}}>{s.l}</div></div>)}
              </div>
            </div>
            <div className="float" style={{position:'relative'}}>
              <div style={{background:'rgba(12,26,46,0.7)',backdropFilter:'blur(20px)',border:'1px solid rgba(59,130,246,0.2)',borderRadius:20,padding:24,boxShadow:'0 0 60px rgba(59,130,246,0.1)'}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
                  <span style={{fontFamily:'var(--fd)',fontWeight:700,fontSize:14}}>📊 Live Analytics</span>
                  <Bdg text="● Live" v="emerald"/>
                </div>
                <ResponsiveContainer width="100%" height={130}>
                  <AreaChart data={REVENUE_DATA}>
                    <defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3B82F6" stopOpacity={.4}/><stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/></linearGradient></defs>
                    <Area type="monotone" dataKey="revenue" stroke="#3B82F6" fill="url(#hg)" strokeWidth={2.5} dot={false}/>
                  </AreaChart>
                </ResponsiveContainer>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10,marginTop:14}}>
                  {[{l:"Revenue",v:"₹24L",c:"#10B981",ch:"▲ 18%"},{l:"Customers",v:"1,240",c:"#3B82F6",ch:"▲ 32%"},{l:"Raised",v:"₹2Cr",c:"#8B5CF6",ch:"Pre-Seed"}].map(m=><div key={m.l} style={{background:'rgba(255,255,255,0.04)',borderRadius:10,padding:12,border:'1px solid rgba(59,130,246,0.1)'}}><div style={{fontSize:10,color:'var(--text3)',marginBottom:4}}>{m.l}</div><div style={{fontFamily:'var(--fd)',fontWeight:700,fontSize:15}}>{m.v}</div><div style={{fontSize:10,color:m.c,marginTop:2}}>{m.ch}</div></div>)}
                </div>
                <div style={{marginTop:14}}>{[{l:"Product Milestone",v:75},{l:"Cohort Progress",v:60}].map(p=><div key={p.l} style={{marginBottom:8}}><div style={{display:'flex',justifyContent:'space-between',fontSize:10,color:'var(--text3)',marginBottom:4}}><span>{p.l}</span><span>{p.v}%</span></div><Prog val={p.v}/></div>)}</div>
              </div>
              <div style={{position:'absolute',top:-16,right:-16,background:'rgba(12,26,46,0.9)',backdropFilter:'blur(12px)',border:'1px solid rgba(59,130,246,0.2)',borderRadius:12,padding:'10px 14px',display:'flex',alignItems:'center',gap:8}}>
                <span style={{fontSize:18}}>🎯</span><div><div style={{fontSize:12,fontWeight:600}}>New Mentor Match!</div><div style={{fontSize:10,color:'var(--text3)'}}>Arjun Mehta • SaaS Expert</div></div>
              </div>
              <div style={{position:'absolute',bottom:-16,left:-16,background:'rgba(12,26,46,0.9)',backdropFilter:'blur(12px)',border:'1px solid rgba(16,185,129,0.25)',borderRadius:12,padding:'10px 14px',display:'flex',alignItems:'center',gap:8}}>
                <span style={{fontSize:18}}>💰</span><div><div style={{fontSize:12,fontWeight:600}}>Grant Approved!</div><div style={{fontSize:10,color:'#34D399'}}>₹50L BIRAC Grant Unlocked</div></div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* FEATURES */}
      <section style={{maxWidth:1200,margin:'0 auto',padding:'80px 40px'}}>
        <div style={{textAlign:'center',marginBottom:52}}>
          <Bdg text="Everything You Need" v="purple" style={{marginBottom:16,display:'inline-block'}}/>
          <h2 style={{fontFamily:'var(--fd)',fontSize:42,fontWeight:800,letterSpacing:'-1.5px',marginBottom:16}}>Your Complete Startup <GText>Ecosystem</GText></h2>
          <p style={{color:'var(--text2)',fontSize:17,maxWidth:560,margin:'0 auto'}}>From idea to IPO, VIC provides every tool, connection, and resource your startup needs to succeed.</p>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:20}}>
          {feats.map(f=><div key={f.title} style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:16,padding:28,position:'relative',overflow:'hidden',cursor:'pointer',transition:'all .25s ease'}} onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-3px)';e.currentTarget.style.borderColor=`${f.col}40`;e.currentTarget.style.boxShadow=`0 12px 32px ${f.col}18`;}} onMouseLeave={e=>{e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.boxShadow='none';}}>
            <div style={{position:'absolute',top:0,right:0,width:100,height:100,background:`radial-gradient(circle,${f.col}18 0%,transparent 70%)`,borderRadius:'0 16px 0 0'}}/>
            <div style={{fontSize:36,marginBottom:16}}>{f.icon}</div>
            <h3 style={{fontFamily:'var(--fd)',fontSize:17,fontWeight:700,marginBottom:8}}>{f.title}</h3>
            <p style={{fontSize:14,color:'var(--text2)',lineHeight:1.6,marginBottom:16}}>{f.desc}</p>
            <span style={{fontSize:13,color:f.col,fontWeight:600}}>Explore →</span>
          </div>)}
        </div>
      </section>
      {/* SUCCESS STORIES */}
      <section style={{background:'var(--bg2)',padding:'80px 40px'}}>
        <div style={{maxWidth:1200,margin:'0 auto'}}>
          <div style={{textAlign:'center',marginBottom:48}}>
            <Bdg text="Success Stories" v="emerald" style={{marginBottom:16,display:'inline-block'}}/>
            <h2 style={{fontFamily:'var(--fd)',fontSize:38,fontWeight:800,letterSpacing:'-1px'}}>Startups That Built <GText>India's Future</GText></h2>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:20}}>
            {stories.map(s=><div key={s.name} style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:16,padding:24,textAlign:'center',transition:'all .25s ease',cursor:'pointer'}} onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-4px)';e.currentTarget.style.borderColor=`${s.col}40`;}} onMouseLeave={e=>{e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.borderColor='var(--border)';}}>
              <div style={{fontSize:48,marginBottom:12}}>{s.logo}</div>
              <h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:4}}>{s.name}</h3>
              <p style={{fontSize:12,color:'var(--text3)',marginBottom:12}}>by {s.founder}</p>
              <Bdg text={s.sector} v="blue" style={{marginBottom:14,display:'inline-block'}}/>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginTop:10}}>
                {[{l:"Raised",v:s.raised},{l:"Customers",v:s.cust}].map(m=><div key={m.l} style={{background:'var(--card2)',borderRadius:8,padding:10}}><div style={{fontSize:13,fontWeight:700,color:s.col}}>{m.v}</div><div style={{fontSize:10,color:'var(--text3)'}}>{m.l}</div></div>)}
              </div>
            </div>)}
          </div>
        </div>
      </section>
      {/* PROGRAMS */}
      <section style={{maxWidth:1200,margin:'0 auto',padding:'80px 40px'}}>
        <div style={{textAlign:'center',marginBottom:48}}>
          <Bdg text="Programs & Cohorts" v="amber" style={{marginBottom:16,display:'inline-block'}}/>
          <h2 style={{fontFamily:'var(--fd)',fontSize:38,fontWeight:800,letterSpacing:'-1px'}}>Find Your Perfect <GText>Program</GText></h2>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:24}}>
          {programs.map((p,i)=><div key={p.name} style={{background:'var(--card)',border:`1px solid ${p.col}25`,borderRadius:20,padding:28,position:'relative',overflow:'hidden'}}>
            <div style={{position:'absolute',top:0,left:0,right:0,height:4,background:p.col}}/>
            <div style={{marginBottom:16}}><Bdg text={['Open','Rolling','Selective'][i]} v={p.bv}/></div>
            <h3 style={{fontFamily:'var(--fd)',fontSize:20,fontWeight:700,marginBottom:8}}>{p.name}</h3>
            <p style={{fontSize:13,color:'var(--text3)',marginBottom:20}}>{p.dur} · {p.cohort}</p>
            <div style={{marginBottom:24}}>{p.benefits.map(b=><div key={b} style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}><span style={{color:p.col,fontSize:14,flexShrink:0}}>✓</span><span style={{fontSize:14,color:'var(--text2)'}}>{b}</span></div>)}</div>
            <Btn onClick={()=>setPage('login')} style={{width:'100%',textAlign:'center',background:`linear-gradient(135deg,${p.col},${p.col}cc)`}}>Apply Now</Btn>
          </div>)}
        </div>
      </section>
      {/* EVENTS */}
      <section style={{maxWidth:1200,margin:'0 auto',padding:'0 40px 80px'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:32}}>
          <div><h2 style={{fontFamily:'var(--fd)',fontSize:32,fontWeight:800,letterSpacing:'-1px'}}>Upcoming <GText>Events</GText></h2><p style={{color:'var(--text2)',marginTop:4,fontSize:14}}>Workshops, hackathons, demo days, and networking</p></div>
          <Btn variant="secondary" onClick={()=>setPage('login')}>View All →</Btn>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:20}}>
          {EVENTS.slice(0,3).map(e=><div key={e.id} style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:14,overflow:'hidden',cursor:'pointer',transition:'all .25s ease'}} onMouseEnter={ev=>{ev.currentTarget.style.transform='translateY(-3px)';ev.currentTarget.style.borderColor=`${e.col}40`;}} onMouseLeave={ev=>{ev.currentTarget.style.transform='translateY(0)';ev.currentTarget.style.borderColor='var(--border)';}}>
            <div style={{height:4,background:e.col}}/>
            <div style={{padding:20}}><div style={{marginBottom:10}}><Bdg text={e.type} v="blue"/></div><h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:8}}>{e.title}</h3><p style={{fontSize:12,color:'var(--text3)',marginBottom:14,lineHeight:1.7}}>📅 {e.date} · {e.time}<br/>📍 {e.loc}</p><div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><span style={{fontSize:12,color:'var(--text3)'}}>{e.reg}/{e.cap} registered</span><button onClick={()=>setPage('login')} style={{background:e.col,border:'none',color:'#fff',padding:'6px 14px',borderRadius:8,fontSize:12,fontWeight:600,cursor:'pointer',fontFamily:'var(--fb)'}}>Register</button></div></div>
          </div>)}
        </div>
      </section>
      {/* PARTNERS */}
      <section style={{background:'var(--bg2)',padding:'60px 40px'}}>
        <div style={{maxWidth:1200,margin:'0 auto',textAlign:'center'}}>
          <p style={{fontSize:12,color:'var(--text3)',letterSpacing:'2px',textTransform:'uppercase',marginBottom:32}}>Trusted by Leading Organizations</p>
          <div style={{display:'flex',flexWrap:'wrap',gap:16,justifyContent:'center'}}>
            {partners.map(p=><div key={p} style={{padding:'8px 18px',background:'var(--card)',border:'1px solid var(--border)',borderRadius:10,fontSize:13,fontWeight:600,color:'var(--text2)'}}>{p}</div>)}
          </div>
        </div>
      </section>
      {/* CTA */}
      <section style={{background:'linear-gradient(135deg,rgba(59,130,246,0.1),rgba(139,92,246,0.1))',border:'1px solid rgba(59,130,246,0.15)',borderRadius:28,margin:'80px 40px',padding:'80px 60px',textAlign:'center',position:'relative',overflow:'hidden'}}>
        <div style={{position:'absolute',width:500,height:500,borderRadius:'50%',background:'radial-gradient(circle,rgba(59,130,246,0.06) 0%,transparent 70%)',top:-200,right:-100}}/>
        <h2 style={{fontFamily:'var(--fd)',fontSize:44,fontWeight:800,letterSpacing:'-1.5px',marginBottom:16,position:'relative'}}>Ready to <GText>Build the Future?</GText></h2>
        <p style={{fontSize:18,color:'var(--text2)',marginBottom:36,maxWidth:500,margin:'0 auto 36px',position:'relative'}}>Join 500+ startups already growing with VIC. Apply today and get access to mentors, funding, and a world-class community.</p>
        <div style={{display:'flex',gap:16,justifyContent:'center',flexWrap:'wrap',position:'relative'}}>
          <Btn onClick={()=>setPage('login')} style={{fontSize:16,padding:'16px 36px',boxShadow:'0 8px 24px rgba(59,130,246,0.3)'}}>Start Your Application →</Btn>
          <Btn variant="secondary" style={{fontSize:16,padding:'16px 36px'}}>Schedule a Call</Btn>
        </div>
      </section>
      {/* FOOTER */}
      <footer style={{background:'var(--bg2)',borderTop:'1px solid var(--border)',padding:40,textAlign:'center'}}>
        <div style={{fontFamily:'var(--fd)',fontSize:20,fontWeight:800,marginBottom:8}}>🚀 VIC Platform</div>
        <p style={{color:'var(--text3)',fontSize:13,marginBottom:8}}>Virtual Incubation Center — Empowering India's innovators</p>
        <p style={{color:'var(--text3)',fontSize:12}}>© 2026 VIC Platform · Powered by Anthropic Claude AI · All rights reserved</p>
      </footer>
    </div>
  );
};

/* ================================================================
   PAGE: AUTH
================================================================ */
const AuthPage = ({setPage,setUser}) => {
  const [isLogin,setIsLogin]=useState(true);
  const [role,setRole]=useState('startup');
  const [form,setForm]=useState({email:'',password:'',name:'',startup:''});
  const [loading,setLoading]=useState(false);
  const roles=[{id:'startup',label:'Startup Founder',icon:'🚀'},{id:'mentor',label:'Expert Mentor',icon:'🎓'},{id:'investor',label:'Investor',icon:'💼'},{id:'admin',label:'Administrator',icon:'⭐'}];
  const demos=[{role:'startup',name:'Amit Sharma',email:'startup@vic.in',startup:'AgriSense AI'},{role:'mentor',name:'Dr. Priya Sharma',email:'mentor@vic.in'},{role:'admin',name:'Admin User',email:'admin@vic.in'}];
  const handleSubmit=async()=>{
    setLoading(true);
    await new Promise(r=>setTimeout(r,900));
    const demo=demos.find(d=>d.role===role)||demos[0];
    setUser({...demo,role});
    setPage(role==='admin'?'admin':'dashboard');
    setLoading(false);
  };
  return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',padding:40,paddingTop:100,background:'radial-gradient(ellipse at center,rgba(59,130,246,0.05) 0%,transparent 60%)'}}>
      <div style={{width:'100%',maxWidth:880,display:'grid',gridTemplateColumns:'1fr 1fr',gap:0,borderRadius:24,overflow:'hidden',border:'1px solid var(--border)'}}>
        <div style={{background:'linear-gradient(135deg,#0A1628 0%,#0F1D35 100%)',padding:'48px 40px',display:'flex',flexDirection:'column',justifyContent:'space-between',borderRight:'1px solid var(--border)'}}>
          <div>
            <div style={{fontSize:36,marginBottom:12}}>🚀</div>
            <h2 style={{fontFamily:'var(--fd)',fontSize:28,fontWeight:800,marginBottom:12}}>Welcome to<br/><GText>VIC Platform</GText></h2>
            <p style={{color:'var(--text2)',fontSize:14,lineHeight:1.7,marginBottom:32}}>India's most comprehensive virtual incubation platform for startups, mentors, and investors.</p>
            <div style={{display:'flex',flexDirection:'column',gap:14}}>
              {[{icon:"🎯",text:"AI-powered startup guidance"},{icon:"👥",text:"200+ expert mentors"},{icon:"💰",text:"₹52Cr+ in funding facilitated"},{icon:"🏆",text:"500+ startups incubated"}].map(f=><div key={f.text} style={{display:'flex',alignItems:'center',gap:12,fontSize:14,color:'var(--text2)'}}><span style={{fontSize:20}}>{f.icon}</span><span>{f.text}</span></div>)}
            </div>
          </div>
          <div style={{marginTop:32}}>
            <p style={{fontSize:11,color:'var(--text3)',marginBottom:10,textTransform:'uppercase',letterSpacing:'1px'}}>Quick Demo Access</p>
            {demos.map(d=><div key={d.role} onClick={()=>{setRole(d.role);setForm(f=>({...f,email:d.email}));}} style={{display:'flex',alignItems:'center',gap:8,padding:'8px 12px',borderRadius:8,cursor:'pointer',marginBottom:6,background:'rgba(59,130,246,0.06)',border:'1px solid rgba(59,130,246,0.1)',transition:'all .2s ease',fontSize:13}} onMouseEnter={e=>e.currentTarget.style.background='rgba(59,130,246,0.12)'} onMouseLeave={e=>e.currentTarget.style.background='rgba(59,130,246,0.06)'}>
              <span>🎭</span><span style={{color:'var(--text2)'}}>Login as <strong style={{color:'var(--text)'}}>{d.role}</strong> — {d.email}</span>
            </div>)}
          </div>
        </div>
        <div style={{background:'var(--card)',padding:'48px 40px'}}>
          <div style={{display:'flex',gap:4,padding:4,background:'var(--card2)',borderRadius:12,marginBottom:32,width:'fit-content'}}>
            {['Login','Register'].map(t=><button key={t} onClick={()=>setIsLogin(t==='Login')} style={{padding:'8px 20px',borderRadius:9,border:'none',cursor:'pointer',fontFamily:'var(--fb)',fontSize:14,fontWeight:600,transition:'all .2s',...(isLogin===(t==='Login')?{background:'#3B82F6',color:'#fff'}:{background:'transparent',color:'var(--text2)'})}}>{t}</button>)}
          </div>
          <h3 style={{fontFamily:'var(--fd)',fontSize:22,fontWeight:700,marginBottom:6}}>{isLogin?'Sign in to your account':'Create your account'}</h3>
          <p style={{fontSize:13,color:'var(--text3)',marginBottom:24}}>{isLogin?'Welcome back! Enter your credentials below.':'Join 500+ startups on VIC Platform.'}</p>
          <div style={{marginBottom:20}}>
            <label style={{display:'block',fontSize:13,fontWeight:500,color:'var(--text2)',marginBottom:8}}>I am a...</label>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
              {roles.map(r=><div key={r.id} onClick={()=>setRole(r.id)} style={{padding:'10px 14px',borderRadius:10,cursor:'pointer',border:`1px solid ${role===r.id?'#3B82F6':'var(--border)'}`,background:role===r.id?'rgba(59,130,246,0.08)':'transparent',display:'flex',alignItems:'center',gap:8,transition:'all .2s ease'}}><span style={{fontSize:18}}>{r.icon}</span><span style={{fontSize:13,fontWeight:500,color:role===r.id?'#60A5FA':'var(--text2)'}}>{r.label}</span></div>)}
            </div>
          </div>
          <div style={{display:'flex',flexDirection:'column',gap:14}}>
            {!isLogin&&<div><label style={{display:'block',fontSize:13,color:'var(--text2)',marginBottom:6}}>Full Name</label><input type="text" placeholder="Your full name" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} style={{width:'100%',background:'var(--card2)',border:'1px solid var(--border)',borderRadius:10,padding:'10px 14px',color:'var(--text)',fontFamily:'var(--fb)',fontSize:14}}/></div>}
            {!isLogin&&role==='startup'&&<div><label style={{display:'block',fontSize:13,color:'var(--text2)',marginBottom:6}}>Startup Name</label><input type="text" placeholder="Your startup name" value={form.startup} onChange={e=>setForm(f=>({...f,startup:e.target.value}))} style={{width:'100%',background:'var(--card2)',border:'1px solid var(--border)',borderRadius:10,padding:'10px 14px',color:'var(--text)',fontFamily:'var(--fb)',fontSize:14}}/></div>}
            <div><label style={{display:'block',fontSize:13,color:'var(--text2)',marginBottom:6}}>Email Address</label><input type="email" placeholder={`${role}@vic.in`} value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} style={{width:'100%',background:'var(--card2)',border:'1px solid var(--border)',borderRadius:10,padding:'10px 14px',color:'var(--text)',fontFamily:'var(--fb)',fontSize:14}}/></div>
            <div><label style={{display:'block',fontSize:13,color:'var(--text2)',marginBottom:6}}>Password</label><input type="password" placeholder="••••••••" value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))} style={{width:'100%',background:'var(--card2)',border:'1px solid var(--border)',borderRadius:10,padding:'10px 14px',color:'var(--text)',fontFamily:'var(--fb)',fontSize:14}}/></div>
          </div>
          <Btn onClick={handleSubmit} disabled={loading} style={{width:'100%',marginTop:20,padding:'13px 0',fontSize:15,textAlign:'center',opacity:loading?.6:1}}>{loading?'⏳ Authenticating...':`${isLogin?'Sign In':'Create Account'} as ${roles.find(r=>r.id===role)?.label} →`}</Btn>
          <p style={{textAlign:'center',fontSize:13,color:'var(--text3)',marginTop:16}}>{isLogin?"Don't have an account? ":"Already have an account? "}<span style={{color:'#60A5FA',cursor:'pointer'}} onClick={()=>setIsLogin(!isLogin)}>{isLogin?'Register here':'Sign in'}</span></p>
        </div>
      </div>
    </div>
  );
};

/* ================================================================
   PAGE: DASHBOARD
================================================================ */
const DashboardPage = ({user,setPage}) => {
  const activities=[
    {text:"Mentor session booked with Arjun Mehta",time:"2h ago",icon:"👥",col:"#3B82F6"},
    {text:"BIRAC Grant application submitted",time:"1d ago",icon:"💰",col:"#10B981"},
    {text:"Completed 'Pitch Deck Mastery' course",time:"2d ago",icon:"📚",col:"#8B5CF6"},
    {text:"Milestone: First 50 paying customers",time:"3d ago",icon:"🏆",col:"#F59E0B"},
    {text:"Investment interest from Nexus Ventures",time:"4d ago",icon:"💼",col:"#F43F5E"},
  ];
  const meetings=[
    {title:"Mentor Session: Arjun Mehta",type:"1:1 Mentoring",time:"Today, 3:00 PM",plat:"Zoom",col:"#3B82F6"},
    {title:"Cohort Review Meeting",type:"Group Session",time:"Tomorrow, 11:00 AM",plat:"Google Meet",col:"#10B981"},
    {title:"Investor Pitch: Kalaari Capital",type:"Investor Meeting",time:"Jun 22, 2:00 PM",plat:"Teams",col:"#F59E0B"},
  ];
  return (
    <div>
      <div style={{background:'linear-gradient(135deg,rgba(59,130,246,0.1),rgba(139,92,246,0.08))',border:'1px solid rgba(59,130,246,0.15)',borderRadius:16,padding:'24px 28px',marginBottom:28,display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:12}}>
        <div>
          <h1 style={{fontFamily:'var(--fd)',fontSize:24,fontWeight:800,marginBottom:4}}>Good morning, {user?.name?.split(' ')[0]}! 👋</h1>
          <p style={{color:'var(--text2)',fontSize:14}}>{user?.startup&&`${user.startup} · `}Cohort 8 · MVP Stage <Bdg text="● Active" v="emerald" style={{marginLeft:10}}/></p>
        </div>
        <div style={{display:'flex',gap:10}}>
          <Btn onClick={()=>setPage('ai')} style={{background:'linear-gradient(135deg,#8B5CF6,#7C3AED)',padding:'10px 20px'}}>🤖 AI Assistant</Btn>
          <Btn onClick={()=>setPage('mentors')} style={{padding:'10px 20px'}}>📅 Book Mentor</Btn>
        </div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:24}}>
        <StatCard label="Monthly Revenue" value="₹7.2L" change="+18% vs last month" icon="💰" col="#10B981"/>
        <StatCard label="Active Customers" value="1,240" change="+32% this month" icon="👥" col="#3B82F6"/>
        <StatCard label="Funding Raised" value="₹2Cr" sub="Pre-Seed Round" icon="📈" col="#8B5CF6"/>
        <StatCard label="Team Size" value="8" change="+2 this month" icon="🏢" col="#F59E0B"/>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'2fr 1fr',gap:20,marginBottom:24}}>
        <Card>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
            <div><h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:2}}>Revenue Growth</h3><p style={{fontSize:12,color:'var(--text3)'}}>Monthly revenue vs target (₹ Lakhs)</p></div>
            <Bdg text="6 months" v="gray"/>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={REVENUE_DATA}>
              <defs>
                <linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3B82F6" stopOpacity={.3}/><stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/></linearGradient>
                <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#8B5CF6" stopOpacity={.2}/><stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
              <XAxis dataKey="month" tick={{fill:'var(--text3)',fontSize:12}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:'var(--text3)',fontSize:12}} axisLine={false} tickLine={false}/>
              <Tooltip content={<ChartTip sfx="L"/>}/>
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#3B82F6" fill="url(#rg)" strokeWidth={2.5} dot={{fill:'#3B82F6',strokeWidth:0,r:4}}/>
              <Area type="monotone" dataKey="target" name="Target" stroke="#8B5CF6" fill="url(#tg)" strokeWidth={2} strokeDasharray="4 4" dot={false}/>
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:4}}>Startup Sectors</h3>
          <p style={{fontSize:12,color:'var(--text3)',marginBottom:16}}>Incubated by industry</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={SECTOR_DATA} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                {SECTOR_DATA.map((entry,i)=><Cell key={i} fill={entry.color}/>)}
              </Pie>
              <Tooltip formatter={v=>`${v}%`} contentStyle={{background:'#0C1A2E',border:'1px solid rgba(59,130,246,0.3)',borderRadius:8,fontSize:12}}/>
            </PieChart>
          </ResponsiveContainer>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6}}>
            {SECTOR_DATA.slice(0,4).map(s=><div key={s.name} style={{display:'flex',alignItems:'center',gap:6}}><div style={{width:8,height:8,borderRadius:2,background:s.color,flexShrink:0}}/><span style={{fontSize:11,color:'var(--text3)'}}>{s.name} {s.value}%</span></div>)}
          </div>
        </Card>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20,marginBottom:24}}>
        <Card>
          <h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:4}}>Customer Growth</h3>
          <p style={{fontSize:12,color:'var(--text3)',marginBottom:16}}>Monthly active users</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={REVENUE_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
              <XAxis dataKey="month" tick={{fill:'var(--text3)',fontSize:11}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:'var(--text3)',fontSize:11}} axisLine={false} tickLine={false}/>
              <Tooltip content={<ChartTip/>}/>
              <Bar dataKey="customers" name="Customers" fill="#10B981" radius={[6,6,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:16}}>Key Milestones</h3>
          {MILESTONES.map(m=><div key={m.id} style={{marginBottom:14}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:6}}>
              <div style={{display:'flex',alignItems:'center',gap:8}}><span style={{fontSize:16}}>{m.done?'✅':'⏳'}</span><span style={{fontSize:13,fontWeight:500,color:m.done?'var(--text3)':'var(--text)'}}>{m.title}</span></div>
              <span style={{fontSize:11,color:'var(--text3)'}}>{m.deadline}</span>
            </div>
            {!m.done&&<div><Prog val={m.progress}/><span style={{fontSize:10,color:'var(--text3)',marginTop:2,display:'block'}}>{m.progress}% complete</span></div>}
          </div>)}
        </Card>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
        <Card>
          <h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:16}}>Recent Activities</h3>
          {activities.map((a,i)=><div key={i} style={{display:'flex',alignItems:'flex-start',gap:12,paddingBottom:14,marginBottom:14,borderBottom:i<activities.length-1?'1px solid var(--border)':'none'}}>
            <div style={{width:36,height:36,borderRadius:10,flexShrink:0,background:`${a.col}20`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:18}}>{a.icon}</div>
            <div style={{flex:1}}><p style={{fontSize:13,marginBottom:2}}>{a.text}</p><span style={{fontSize:11,color:'var(--text3)'}}>{a.time}</span></div>
          </div>)}
        </Card>
        <Card>
          <h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:16}}>Upcoming Meetings</h3>
          {meetings.map((m,i)=><div key={i} style={{padding:14,borderRadius:10,marginBottom:12,background:'var(--card2)',border:`1px solid ${m.col}20`}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:6}}>
              <h4 style={{fontSize:13,fontWeight:600}}>{m.title}</h4>
              <Bdg text={m.plat} v="gray"/>
            </div>
            <p style={{fontSize:12,color:'var(--text3)',marginBottom:8}}>{m.type} · {m.time}</p>
            <button style={{background:m.col,border:'none',color:'#fff',padding:'5px 12px',borderRadius:6,fontSize:11,fontWeight:600,cursor:'pointer',fontFamily:'var(--fb)'}}>Join Meeting →</button>
          </div>)}
        </Card>
      </div>
    </div>
  );
};

/* ================================================================
   PAGE: MENTORS
================================================================ */
const MentorsPage = () => {
  const [search,setSearch]=useState('');
  const [filter,setFilter]=useState('All');
  const [bookModal,setBookModal]=useState(null);
  const [booked,setBooked]=useState(false);
  const [selectedTime,setSelectedTime]=useState('');
  const tags=['All','FinTech','SaaS','AI/ML','Legal','D2C','CleanTech','Strategy','Fundraising'];
  const filtered=MENTORS.filter(m=>{
    const ms=m.name.toLowerCase().includes(search.toLowerCase())||m.role.toLowerCase().includes(search.toLowerCase())||m.tags.some(t=>t.toLowerCase().includes(search.toLowerCase()));
    const mf=filter==='All'||m.tags.some(t=>t.includes(filter));
    return ms&&mf;
  });
  const times=['Jun 20 · 10am','Jun 21 · 2pm','Jun 22 · 11am','Jun 23 · 4pm','Jun 24 · 9am','Jun 25 · 3pm'];
  return (
    <div>
      <PgHdr title="🎓 Mentor Directory" sub="Book 1:1 sessions with 200+ industry experts, investors, and successful founders" actions={<Bdg text={`${MENTORS.length} Mentors`} v="blue"/>}/>
      <div style={{display:'flex',gap:12,marginBottom:24,flexWrap:'wrap'}}>
        <div style={{position:'relative',flex:1,minWidth:240}}>
          <span style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'var(--text3)',fontSize:16}}>🔍</span>
          <input placeholder="Search mentors by name, expertise..." value={search} onChange={e=>setSearch(e.target.value)} style={{width:'100%',paddingLeft:38,background:'var(--card)',border:'1px solid var(--border)',borderRadius:10,padding:'10px 14px 10px 38px',color:'var(--text)',fontFamily:'var(--fb)',fontSize:14}}/>
        </div>
        <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
          {tags.map(t=><button key={t} onClick={()=>setFilter(t)} style={{padding:'8px 14px',borderRadius:8,border:'none',cursor:'pointer',fontSize:13,fontWeight:500,fontFamily:'var(--fb)',transition:'all .2s',...(filter===t?{background:'#3B82F6',color:'#fff'}:{background:'var(--card)',color:'var(--text2)',border:'1px solid var(--border)'})}}>{t}</button>)}
        </div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:20}}>
        {filtered.map(m=><div key={m.id} style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:16,padding:24,transition:'all .25s ease'}} onMouseEnter={e=>{e.currentTarget.style.borderColor=`${m.col}40`;e.currentTarget.style.transform='translateY(-3px)';e.currentTarget.style.boxShadow=`0 12px 32px ${m.col}12`;}} onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow='none';}}>
          <div style={{display:'flex',gap:14,alignItems:'flex-start',marginBottom:16}}>
            <Av name={m.name} col={m.col} sz={52}/>
            <div style={{flex:1}}>
              <h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:2}}>{m.name}</h3>
              <p style={{fontSize:12,color:'var(--text2)',marginBottom:4}}>{m.role}</p>
              <p style={{fontSize:11,color:'var(--text3)'}}>{m.company} · {m.exp}</p>
            </div>
            <div style={{width:10,height:10,borderRadius:'50%',flexShrink:0,background:m.avail?'#10B981':'#64748B',boxShadow:m.avail?'0 0 6px rgba(16,185,129,0.5)':'none'}} title={m.avail?'Available':'Unavailable'}/>
          </div>
          <p style={{fontSize:13,color:'var(--text2)',lineHeight:1.6,marginBottom:14}}>{m.bio}</p>
          <div style={{display:'flex',flexWrap:'wrap',gap:6,marginBottom:16}}>{m.tags.map(t=><Bdg key={t} text={t} v="blue"/>)}</div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
            <div style={{display:'flex',gap:16}}>
              <div><div style={{fontFamily:'var(--fd)',fontSize:18,fontWeight:700,color:'#F59E0B'}}>★ {m.rating}</div><div style={{fontSize:10,color:'var(--text3)'}}>Rating</div></div>
              <div><div style={{fontFamily:'var(--fd)',fontSize:18,fontWeight:700}}>{m.sessions}</div><div style={{fontSize:10,color:'var(--text3)'}}>Sessions</div></div>
            </div>
            <Bdg text="Free (VIC)" v="emerald"/>
          </div>
          <Btn onClick={()=>{if(m.avail){setBookModal(m);setBooked(false);setSelectedTime('');}}} disabled={!m.avail} style={{width:'100%',textAlign:'center',background:m.avail?`linear-gradient(135deg,${m.col},${m.col}cc)`:'var(--card2)',color:m.avail?'#fff':'var(--text3)',cursor:m.avail?'pointer':'not-allowed'}}>{m.avail?'Book Session →':'Currently Unavailable'}</Btn>
        </div>)}
      </div>
      {bookModal&&<Modal onClose={()=>setBookModal(null)}>
        {booked?<div style={{textAlign:'center',padding:'20px 0'}}>
          <div style={{fontSize:64,marginBottom:16}}>🎉</div>
          <h3 style={{fontFamily:'var(--fd)',fontSize:22,fontWeight:700,marginBottom:8}}>Session Booked!</h3>
          <p style={{color:'var(--text2)',fontSize:14,marginBottom:24}}>Your session with <strong>{bookModal.name}</strong> on <strong>{selectedTime}</strong> is confirmed. A Zoom link will be sent to your email.</p>
          <Btn variant="emerald" onClick={()=>setBookModal(null)} style={{padding:'12px 24px'}}>Done ✓</Btn>
        </div>:<>
          <div style={{display:'flex',alignItems:'center',gap:14,marginBottom:24}}><Av name={bookModal.name} col={bookModal.col} sz={52}/><div><h3 style={{fontFamily:'var(--fd)',fontSize:18,fontWeight:700}}>Book a Session</h3><p style={{color:'var(--text2)',fontSize:13}}>with {bookModal.name} · {bookModal.role}</p></div></div>
          <div style={{marginBottom:16}}>
            <label style={{display:'block',fontSize:13,color:'var(--text2)',marginBottom:8}}>Select Date & Time</label>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}}>
              {times.map(t=><div key={t} onClick={()=>setSelectedTime(t)} style={{padding:8,borderRadius:8,border:`1px solid ${selectedTime===t?bookModal.col:'var(--border)'}`,cursor:'pointer',textAlign:'center',fontSize:12,color:selectedTime===t?'var(--text)':'var(--text2)',background:selectedTime===t?`${bookModal.col}12`:'transparent',transition:'all .2s'}}>{t}</div>)}
            </div>
          </div>
          <div style={{marginBottom:20}}>
            <label style={{display:'block',fontSize:13,color:'var(--text2)',marginBottom:8}}>Session Agenda</label>
            <textarea placeholder="What would you like to discuss in this session?" style={{width:'100%',background:'var(--card2)',border:'1px solid var(--border)',borderRadius:10,padding:'10px 14px',color:'var(--text)',fontFamily:'var(--fb)',fontSize:14,resize:'vertical',minHeight:80}}/>
          </div>
          <div style={{display:'flex',gap:10}}>
            <Btn variant="secondary" onClick={()=>setBookModal(null)} style={{flex:1,textAlign:'center'}}>Cancel</Btn>
            <Btn onClick={()=>{if(selectedTime)setBooked(true);}} style={{flex:2,textAlign:'center',background:`linear-gradient(135deg,${bookModal.col},${bookModal.col}cc)`}} disabled={!selectedTime}>Confirm Booking →</Btn>
          </div>
        </>}
      </Modal>}
    </div>
  );
};

/* ================================================================
   PAGE: INVESTORS
================================================================ */
const InvestorsPage = () => {
  const [connected,setConnected]=useState([]);
  const [interest,setInterest]=useState(null);
  return (
    <div>
      <PgHdr title="💼 Investor Connect" sub="AI-matched investors based on your startup profile, sector, and funding stage"/>
      <div style={{background:'linear-gradient(135deg,rgba(139,92,246,0.1),rgba(59,130,246,0.08))',border:'1px solid rgba(139,92,246,0.2)',borderRadius:14,padding:'18px 24px',marginBottom:24,display:'flex',alignItems:'center',gap:16}}>
        <span style={{fontSize:32}}>🤖</span>
        <div><h3 style={{fontSize:15,fontWeight:700,marginBottom:4}}>AI-Powered Investor Matching</h3><p style={{fontSize:13,color:'var(--text2)'}}>Based on your sector (AgriTech), stage (MVP), and funding need (₹2–5Cr), we've matched you with 6 investors. Match scores are AI-calculated.</p></div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(340px,1fr))',gap:20}}>
        {INVESTORS.map(inv=>{
          const isConn=connected.includes(inv.id);
          return <div key={inv.id} style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:16,padding:24,position:'relative',overflow:'hidden',transition:'all .25s ease'}} onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(59,130,246,0.3)';}} onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--border)';}}>
            <div style={{position:'absolute',top:16,right:16}}><span style={{background:inv.match>=85?'rgba(16,185,129,0.15)':'rgba(59,130,246,0.15)',border:`1px solid ${inv.match>=85?'rgba(16,185,129,0.3)':'rgba(59,130,246,0.3)'}`,borderRadius:8,padding:'4px 10px',fontSize:12,fontWeight:700,color:inv.match>=85?'#34D399':'#60A5FA'}}>{inv.match}% match</span></div>
            <div style={{display:'flex',gap:14,alignItems:'flex-start',marginBottom:16,paddingRight:80}}>
              <div style={{width:52,height:52,borderRadius:12,background:'linear-gradient(135deg,rgba(59,130,246,0.15),rgba(139,92,246,0.15))',border:'1px solid var(--border2)',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'var(--fd)',fontSize:14,fontWeight:800,color:'#60A5FA',flexShrink:0}}>{inv.name.split(' ').map(w=>w[0]).join('').slice(0,3)}</div>
              <div><h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:2}}>{inv.name}</h3><p style={{fontSize:12,color:'var(--text2)',marginBottom:4}}>{inv.type}</p><p style={{fontSize:11,color:'var(--text3)'}}>📍 {inv.city}</p></div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:16}}>
              {[{l:"Stage",v:inv.stage},{l:"Ticket Size",v:inv.ticket},{l:"Portfolio",v:`${inv.portfolio} startups`},{l:"Focus",v:inv.focus.slice(0,2).join(', ')}].map(d=><div key={d.l} style={{background:'var(--card2)',borderRadius:8,padding:10}}><div style={{fontSize:10,color:'var(--text3)',marginBottom:2}}>{d.l}</div><div style={{fontSize:12,fontWeight:600,color:'var(--text)'}}>{d.v}</div></div>)}
            </div>
            <div style={{display:'flex',gap:8}}>
              <Btn onClick={()=>setInterest(inv)} variant="secondary" style={{flex:1,textAlign:'center',fontSize:13,padding:'9px 0'}}>View Profile</Btn>
              <Btn onClick={()=>setConnected(c=>isConn?c.filter(x=>x!==inv.id):[...c,inv.id])} style={{flex:1,textAlign:'center',fontSize:13,padding:'9px 0',background:isConn?'rgba(16,185,129,0.15)':'linear-gradient(135deg,#3B82F6,#2563EB)',color:isConn?'#34D399':'#fff',border:isConn?'1px solid rgba(16,185,129,0.3)':'none'}}>{isConn?'✓ Connected':'Connect →'}</Btn>
            </div>
          </div>;
        })}
      </div>
      {interest&&<Modal onClose={()=>setInterest(null)}>
        <h3 style={{fontFamily:'var(--fd)',fontSize:20,fontWeight:700,marginBottom:4}}>{interest.name}</h3>
        <p style={{color:'var(--text2)',fontSize:14,marginBottom:20}}>{interest.type} · {interest.city}</p>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:20}}>
          {[{l:"Investment Stage",v:interest.stage},{l:"Ticket Size",v:interest.ticket},{l:"Portfolio",v:`${interest.portfolio} startups`},{l:"AI Match Score",v:`${interest.match}%`}].map(d=><div key={d.l} style={{background:'var(--card2)',borderRadius:10,padding:14}}><div style={{fontSize:11,color:'var(--text3)',marginBottom:4}}>{d.l}</div><div style={{fontSize:15,fontWeight:700}}>{d.v}</div></div>)}
        </div>
        <div style={{marginBottom:20}}>
          <div style={{fontSize:13,color:'var(--text2)',marginBottom:8}}>Investment Focus</div>
          <div style={{display:'flex',flexWrap:'wrap',gap:6}}>{interest.focus.map(f=><Bdg key={f} text={f} v="blue"/>)}</div>
        </div>
        <Btn onClick={()=>{setConnected(c=>[...c,interest.id]);setInterest(null);}} style={{width:'100%',textAlign:'center',padding:'12px 0'}}>Send Connection Request →</Btn>
      </Modal>}
    </div>
  );
};

/* ================================================================
   PAGE: LEARNING ACADEMY
================================================================ */
const CoursesPage = () => {
  const [filter,setFilter]=useState('All');
  const [enrolled,setEnrolled]=useState([1,2,4,5,7,8]);
  const cats=['All','Business','Fundraising','Finance','Marketing','Product','Legal','Research'];
  const filtered=COURSES.filter(c=>filter==='All'||c.cat===filter);
  return (
    <div>
      <PgHdr title="📚 Learning Academy" sub="Master the skills every startup founder needs to succeed" actions={<div style={{display:'flex',gap:8,alignItems:'center'}}><Bdg text="4 Enrolled" v="blue"/><Bdg text="1 Completed" v="emerald"/></div>}/>
      <div style={{display:'flex',gap:6,marginBottom:24,flexWrap:'wrap'}}>
        {cats.map(c=><button key={c} onClick={()=>setFilter(c)} style={{padding:'8px 16px',borderRadius:8,border:'none',cursor:'pointer',fontSize:13,fontWeight:500,fontFamily:'var(--fb)',transition:'all .2s',...(filter===c?{background:'#3B82F6',color:'#fff'}:{background:'var(--card)',color:'var(--text2)',border:'1px solid var(--border)'})}}>{c}</button>)}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:20}}>
        {filtered.map(c=>{
          const isEnr=enrolled.includes(c.id);
          return <div key={c.id} style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:16,overflow:'hidden',transition:'all .25s ease'}} onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-3px)';e.currentTarget.style.borderColor=`${c.col}40`;}} onMouseLeave={e=>{e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.borderColor='var(--border)';}}>
            <div style={{height:4,background:c.col}}/>
            <div style={{padding:24}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:16}}>
                <div style={{fontSize:36}}>{c.icon}</div>
                <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:6}}><Bdg text={c.level} v={c.level==='Beginner'?'emerald':c.level==='Advanced'?'rose':'amber'}/><span style={{fontSize:11,color:'var(--text3)'}}>★ {c.rating}</span></div>
              </div>
              <h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:6}}>{c.title}</h3>
              <p style={{fontSize:12,color:'var(--text3)',marginBottom:12}}>by {c.inst} · {c.dur} · {c.lessons} lessons</p>
              <div style={{display:'flex',gap:12,marginBottom:16}}>
                <Bdg text={c.cat} v="blue"/>
                <span style={{fontSize:12,color:'var(--text3)'}}>{c.enrolled.toLocaleString()} enrolled</span>
              </div>
              {isEnr&&c.progress>0&&<div style={{marginBottom:16}}>
                <div style={{display:'flex',justifyContent:'space-between',fontSize:11,color:'var(--text3)',marginBottom:4}}><span>{c.progress===100?'✅ Completed':'In Progress'}</span><span>{c.progress}%</span></div>
                <Prog val={c.progress} green={c.progress===100}/>
              </div>}
              <button onClick={()=>!isEnr&&setEnrolled(e=>[...e,c.id])} style={{width:'100%',background:isEnr?`${c.col}20`:c.col,border:isEnr?`1px solid ${c.col}40`:'none',color:isEnr?c.col:'#fff',padding:'11px 0',borderRadius:10,fontSize:14,fontWeight:600,cursor:'pointer',fontFamily:'var(--fb)'}}>{c.progress===100?'📜 Get Certificate':isEnr?'▶ Continue Learning':'+ Enroll Free'}</button>
            </div>
          </div>;
        })}
      </div>
    </div>
  );
};

/* ================================================================
   PAGE: RESOURCES
================================================================ */
const ResourcesPage = () => {
  const [filter,setFilter]=useState('All');
  const [downloaded,setDownloaded]=useState([]);
  const cats=['All','Templates','Finance','Legal','Research','Technology'];
  const filtered=RESOURCES.filter(r=>filter==='All'||r.cat===filter);
  return (
    <div>
      <PgHdr title="📁 Resource Library" sub="Templates, guides, and tools to accelerate your startup journey" actions={<Bdg text={`${RESOURCES.length} Resources`} v="blue"/>}/>
      <div style={{display:'flex',gap:6,marginBottom:24,flexWrap:'wrap'}}>
        {cats.map(c=><button key={c} onClick={()=>setFilter(c)} style={{padding:'8px 16px',borderRadius:8,border:'none',cursor:'pointer',fontSize:13,fontWeight:500,fontFamily:'var(--fb)',transition:'all .2s',...(filter===c?{background:'#3B82F6',color:'#fff'}:{background:'var(--card)',color:'var(--text2)',border:'1px solid var(--border)'})}}>{c}</button>)}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:16}}>
        {filtered.map(r=>{
          const isDl=downloaded.includes(r.id);
          return <div key={r.id} style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:14,padding:20,display:'flex',flexDirection:'column',gap:12,transition:'all .25s ease'}} onMouseEnter={e=>{e.currentTarget.style.borderColor=`${r.col}40`;e.currentTarget.style.transform='translateY(-2px)';}} onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.transform='translateY(0)';}}>
            <div style={{display:'flex',alignItems:'flex-start',gap:12}}>
              <div style={{width:44,height:44,borderRadius:10,background:`${r.col}18`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,flexShrink:0}}>{r.icon}</div>
              <div style={{flex:1}}>
                <h3 style={{fontFamily:'var(--fd)',fontSize:14,fontWeight:700,marginBottom:4}}>{r.name}</h3>
                <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><Bdg text={r.cat} v="blue"/><Bdg text={r.fmt} v="gray"/></div>
              </div>
            </div>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <span style={{fontSize:12,color:'var(--text3)'}}>📥 {r.dl.toLocaleString()} downloads · {r.sz}</span>
            </div>
            <button onClick={()=>setDownloaded(d=>isDl?d:([...d,r.id]))} style={{width:'100%',background:isDl?'rgba(16,185,129,0.1)':r.col,border:isDl?'1px solid rgba(16,185,129,0.25)':'none',color:isDl?'#34D399':'#fff',padding:'10px 0',borderRadius:9,fontSize:13,fontWeight:600,cursor:'pointer',fontFamily:'var(--fb)',transition:'all .2s'}}>{isDl?'✓ Downloaded':'⬇ Download Free'}</button>
          </div>;
        })}
      </div>
    </div>
  );
};

/* ================================================================
   PAGE: FUNDING & GRANTS
================================================================ */
const FundingPage = () => {
  const [myStatus,setMyStatus]=useState(Object.fromEntries(FUNDING.map(f=>[f.id,f.myStatus])));
  const statusMap = {
    'applied':{label:'Applied',v:'blue'},
    'approved':{label:'Approved',v:'emerald'},
    'under-review':{label:'Under Review',v:'amber'},
    'rejected':{label:'Rejected',v:'rose'},
    'not-applied':{label:'Not Applied',v:'gray'},
  };
  const applied=FUNDING.filter(f=>myStatus[f.id]!=='not-applied');
  return (
    <div>
      <PgHdr title="💰 Funding & Grants" sub="Government schemes, grants, and funding opportunities for your startup"/>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:28}}>
        <StatCard label="Total Opportunities" value="6" icon="🏦" col="#3B82F6"/>
        <StatCard label="Applied" value={FUNDING.filter(f=>myStatus[f.id]==='applied').length} icon="📝" col="#8B5CF6"/>
        <StatCard label="Approved" value={FUNDING.filter(f=>myStatus[f.id]==='approved').length} icon="✅" col="#10B981"/>
        <StatCard label="Under Review" value={FUNDING.filter(f=>myStatus[f.id]==='under-review').length} icon="🔍" col="#F59E0B"/>
      </div>
      {applied.length>0&&<div style={{marginBottom:24}}>
        <h3 style={{fontFamily:'var(--fd)',fontSize:16,fontWeight:700,marginBottom:14}}>My Applications</h3>
        <div style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:14,overflow:'hidden'}}>
          {applied.map((f,i)=><div key={f.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'14px 20px',borderBottom:i<applied.length-1?'1px solid var(--border)':'none'}}>
            <div><div style={{fontSize:14,fontWeight:600,marginBottom:2}}>{f.name}</div><div style={{fontSize:12,color:'var(--text3)'}}>{f.auth} · {f.amount}</div></div>
            <Bdg text={statusMap[myStatus[f.id]]?.label||'Applied'} v={statusMap[myStatus[f.id]]?.v||'blue'}/>
          </div>)}
        </div>
      </div>}
      <h3 style={{fontFamily:'var(--fd)',fontSize:16,fontWeight:700,marginBottom:14}}>All Opportunities</h3>
      <div style={{display:'flex',flexDirection:'column',gap:16}}>
        {FUNDING.map(f=>{
          const st=myStatus[f.id];
          return <div key={f.id} style={{background:'var(--card)',border:`1px solid ${f.status==='closing'?'rgba(244,63,94,0.2)':'var(--border)'}`,borderRadius:14,padding:24,transition:'all .25s ease'}} onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(59,130,246,0.25)'} onMouseLeave={e=>e.currentTarget.style.borderColor=f.status==='closing'?'rgba(244,63,94,0.2)':'var(--border)'}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12,flexWrap:'wrap',gap:8}}>
              <div>
                <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:6}}>
                  <h3 style={{fontFamily:'var(--fd)',fontSize:16,fontWeight:700}}>{f.name}</h3>
                  {f.status==='closing'&&<Bdg text="⚠ Closing Soon" v="rose"/>}
                </div>
                <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><Bdg text={f.auth} v="blue"/><Bdg text={f.cat} v="gray"/></div>
              </div>
              <div style={{textAlign:'right'}}>
                <div style={{fontFamily:'var(--fd)',fontSize:18,fontWeight:700,color:'#10B981'}}>{f.amount}</div>
                <div style={{fontSize:12,color:f.status==='closing'?'#FB7185':'var(--text3)',marginTop:2}}>Deadline: {f.deadline}</div>
              </div>
            </div>
            <p style={{fontSize:13,color:'var(--text2)',marginBottom:16}}>{f.desc}</p>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:10}}>
              <Bdg text={statusMap[st]?.label||'Not Applied'} v={statusMap[st]?.v||'gray'}/>
              <div style={{display:'flex',gap:8}}>
                {st==='not-applied'&&<><Btn onClick={()=>setMyStatus(s=>({...s,[f.id]:'applied'}))} style={{padding:'8px 16px',fontSize:13}}>Apply Now →</Btn><Btn variant="secondary" style={{padding:'8px 16px',fontSize:13}}>View Details</Btn></>}
                {st==='applied'&&<Bdg text="Application Under Review" v="blue"/>}
                {st==='approved'&&<Bdg text="🎉 Funds Disbursed" v="emerald"/>}
                {st==='under-review'&&<Bdg text="⏳ Being Reviewed" v="amber"/>}
              </div>
            </div>
          </div>;
        })}
      </div>
    </div>
  );
};

/* ================================================================
   PAGE: EVENTS
================================================================ */
const EventsPage = () => {
  const [filter,setFilter]=useState('All');
  const [registered,setRegistered]=useState([]);
  const types=['All','Demo Day','Hackathon','Workshop','Conference','Networking','Competition'];
  const filtered=EVENTS.filter(e=>filter==='All'||e.type===filter);
  return (
    <div>
      <PgHdr title="📅 Events & Workshops" sub="Workshops, hackathons, demo days, and networking events" actions={<Bdg text={`${EVENTS.length} Upcoming`} v="blue"/>}/>
      <div style={{display:'flex',gap:6,marginBottom:24,flexWrap:'wrap'}}>
        {types.map(t=><button key={t} onClick={()=>setFilter(t)} style={{padding:'8px 14px',borderRadius:8,border:'none',cursor:'pointer',fontSize:13,fontWeight:500,fontFamily:'var(--fb)',transition:'all .2s',...(filter===t?{background:'#3B82F6',color:'#fff'}:{background:'var(--card)',color:'var(--text2)',border:'1px solid var(--border)'})}}>{t}</button>)}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))',gap:20}}>
        {filtered.map(e=>{
          const isReg=registered.includes(e.id);
          const pct=Math.round((e.reg/e.cap)*100);
          return <div key={e.id} style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:16,overflow:'hidden',transition:'all .25s ease'}} onMouseEnter={ev=>{ev.currentTarget.style.transform='translateY(-3px)';ev.currentTarget.style.borderColor=`${e.col}40`;}} onMouseLeave={ev=>{ev.currentTarget.style.transform='translateY(0)';ev.currentTarget.style.borderColor='var(--border)';}}>
            <div style={{height:5,background:e.col}}/>
            <div style={{padding:24}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
                <span style={{fontSize:32}}>{e.icon}</span>
                <Bdg text={e.type} v="blue"/>
              </div>
              <h3 style={{fontFamily:'var(--fd)',fontSize:16,fontWeight:700,marginBottom:10}}>{e.title}</h3>
              <div style={{display:'flex',flexDirection:'column',gap:6,marginBottom:16}}>
                <span style={{fontSize:13,color:'var(--text2)'}}>📅 {e.date} · {e.time}</span>
                <span style={{fontSize:13,color:'var(--text2)'}}>📍 {e.loc}</span>
              </div>
              <div style={{marginBottom:16}}>
                <div style={{display:'flex',justifyContent:'space-between',fontSize:12,color:'var(--text3)',marginBottom:6}}><span>Registration</span><span>{e.reg}/{e.cap}</span></div>
                <Prog val={pct}/>
              </div>
              <button onClick={()=>setRegistered(r=>isReg?r.filter(x=>x!==e.id):[...r,e.id])} style={{width:'100%',background:isReg?'rgba(16,185,129,0.1)':e.col,border:isReg?'1px solid rgba(16,185,129,0.25)':'none',color:isReg?'#34D399':'#fff',padding:'11px 0',borderRadius:10,fontSize:14,fontWeight:600,cursor:'pointer',fontFamily:'var(--fb)'}}>{isReg?'✓ Registered — Manage':'Register Now →'}</button>
            </div>
          </div>;
        })}
      </div>
    </div>
  );
};

/* ================================================================
   PAGE: COMMUNITY
================================================================ */
const CommunityPage = ({user}) => {
  const [posts,setPosts]=useState(POSTS);
  const [newPost,setNewPost]=useState('');
  const [posting,setPosting]=useState(false);
  const toggleLike=(id)=>setPosts(ps=>ps.map(p=>p.id===id?{...p,liked:!p.liked,likes:p.liked?p.likes-1:p.likes+1}:p));
  const handlePost=async()=>{
    if(!newPost.trim())return;
    setPosting(true);
    await new Promise(r=>setTimeout(r,500));
    setPosts(ps=>[{id:Date.now(),author:user?.name||'You',startup:user?.startup||'Your Startup',time:'Just now',content:newPost,likes:0,comments:0,liked:false,col:'#3B82F6'},...ps]);
    setNewPost('');
    setPosting(false);
  };
  return (
    <div style={{maxWidth:680,margin:'0 auto'}}>
      <PgHdr title="💬 Startup Community" sub="Connect, share, and learn with 500+ founders"/>
      <Card style={{marginBottom:24}}>
        <div style={{display:'flex',gap:14,alignItems:'flex-start'}}>
          <Av name={user?.name||'You'} col="#3B82F6" sz={40}/>
          <div style={{flex:1}}>
            <textarea value={newPost} onChange={e=>setNewPost(e.target.value)} placeholder="Share an update, insight, or ask the community..." style={{width:'100%',background:'var(--card2)',border:'1px solid var(--border)',borderRadius:12,padding:'12px 14px',color:'var(--text)',fontFamily:'var(--fb)',fontSize:14,resize:'none',minHeight:90}}/>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:10}}>
              <div style={{display:'flex',gap:8}}><Bdg text="📸 Photo" v="gray"/><Bdg text="🔗 Link" v="gray"/></div>
              <Btn onClick={handlePost} disabled={!newPost.trim()||posting} style={{padding:'8px 20px',fontSize:13}}>{posting?'Posting...':'Post Update'}</Btn>
            </div>
          </div>
        </div>
      </Card>
      <div style={{display:'flex',flexDirection:'column',gap:16}}>
        {posts.map(p=><Card key={p.id}>
          <div style={{display:'flex',gap:12,marginBottom:14}}>
            <Av name={p.author} col={p.col} sz={44}/>
            <div>
              <div style={{fontWeight:700,fontSize:14}}>{p.author}</div>
              <div style={{fontSize:12,color:'var(--text3)'}}>{p.startup} · {p.time}</div>
            </div>
          </div>
          <p style={{fontSize:14,lineHeight:1.7,color:'var(--text2)',marginBottom:16,whiteSpace:'pre-wrap'}}>{p.content}</p>
          <div style={{display:'flex',gap:16,paddingTop:12,borderTop:'1px solid var(--border)'}}>
            <button onClick={()=>toggleLike(p.id)} style={{background:'transparent',border:'none',cursor:'pointer',display:'flex',alignItems:'center',gap:6,fontSize:13,color:p.liked?'#3B82F6':'var(--text3)',fontFamily:'var(--fb)',fontWeight:500,transition:'all .2s'}}><span>{p.liked?'👍':'👍'}</span>{p.likes}</button>
            <button style={{background:'transparent',border:'none',cursor:'pointer',display:'flex',alignItems:'center',gap:6,fontSize:13,color:'var(--text3)',fontFamily:'var(--fb)',fontWeight:500}}>💬 {p.comments}</button>
            <button style={{background:'transparent',border:'none',cursor:'pointer',display:'flex',alignItems:'center',gap:6,fontSize:13,color:'var(--text3)',fontFamily:'var(--fb)',fontWeight:500,marginLeft:'auto'}}>↗ Share</button>
          </div>
        </Card>)}
      </div>
    </div>
  );
};

/* ================================================================
   PAGE: AI ASSISTANT
================================================================ */
const AIAssistantPage = ({user}) => {
  const [msgs,setMsgs]=useState([{role:'assistant',content:"Hello! I'm your AI Startup Assistant powered by Claude. I can help you with:\n\n• Business plan review & improvement\n• Pitch deck structure and analysis\n• Market research & competitive analysis\n• Funding strategies & investor matching\n• Legal and compliance guidance\n• Product roadmaps & growth strategies\n\nWhat would you like to work on today?"}]);
  const [input,setInput]=useState('');
  const [loading,setLoading]=useState(false);
  const endRef=useRef(null);
  const quickP=[
    "Review my pitch deck structure",
    "Help with financial projections",
    "Which funding schemes suit my startup?",
    "How do I find product-market fit?",
    "Help me prepare for investor meetings",
    "Review my go-to-market strategy",
  ];
  const send=useCallback(async(text=input)=>{
    if(!text.trim()||loading)return;
    const userMsg={role:'user',content:text};
    const newMsgs=[...msgs,userMsg];
    setMsgs(newMsgs);
    setInput('');
    setLoading(true);
    try{
      const apiMsgs=newMsgs.slice(newMsgs.findIndex(m=>m.role==='user'));
      const resp=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          system:`You are an expert startup assistant for a Virtual Incubation Center (VIC) in India. You help founders with business plans, pitch decks, market research, funding strategies, legal guidance, and growth. Be practical, concise, and India-specific where relevant. Use bullet points for clarity. Be encouraging and constructive. The user's startup context: ${user?.startup?`Startup: ${user.startup}`:'Early stage startup'}.`,
          messages:apiMsgs
        })
      });
      const data=await resp.json();
      const aiText=data.content?.[0]?.text||"I apologize, I couldn't process that request. Please try again.";
      setMsgs(prev=>[...prev,{role:'assistant',content:aiText}]);
    }catch(err){
      setMsgs(prev=>[...prev,{role:'assistant',content:"I'm having trouble connecting right now. Please check your connection and try again."}]);
    }
    setLoading(false);
  },[msgs,input,loading,user]);
  useEffect(()=>endRef.current?.scrollIntoView({behavior:'smooth'}),[msgs]);
  return (
    <div style={{display:'flex',flexDirection:'column',height:'calc(100vh - 64px)'}}>
      <PgHdr title="🤖 AI Startup Assistant" sub="Powered by Anthropic Claude — Your intelligent startup co-founder"/>
      <div style={{display:'flex',gap:20,flex:1,minHeight:0}}>
        <div style={{flex:1,display:'flex',flexDirection:'column',minHeight:0}}>
          <div style={{flex:1,overflowY:'auto',marginBottom:16,display:'flex',flexDirection:'column',gap:16,padding:'4px 0'}}>
            {msgs.map((m,i)=><div key={i} style={{display:'flex',gap:10,alignItems:'flex-start',...(m.role==='user'?{flexDirection:'row-reverse'}:{})}}>
              {m.role==='assistant'&&<div style={{width:36,height:36,borderRadius:10,background:'linear-gradient(135deg,#3B82F6,#8B5CF6)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,flexShrink:0}}>🤖</div>}
              {m.role==='user'&&<Av name={user?.name||'You'} col="#3B82F6" sz={36}/>}
              <div style={{maxWidth:'80%',background:m.role==='user'?'linear-gradient(135deg,#3B82F6,#2563EB)':'var(--card)',border:m.role==='assistant'?'1px solid var(--border)':'none',borderRadius:m.role==='user'?'16px 16px 4px 16px':'16px 16px 16px 4px',padding:'12px 16px',fontSize:14,lineHeight:1.7,color:m.role==='user'?'#fff':'var(--text)',whiteSpace:'pre-wrap'}}>{m.content}</div>
            </div>)}
            {loading&&<div style={{display:'flex',gap:10,alignItems:'flex-start'}}>
              <div style={{width:36,height:36,borderRadius:10,background:'linear-gradient(135deg,#3B82F6,#8B5CF6)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,flexShrink:0}}>🤖</div>
              <div style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:'16px 16px 16px 4px',padding:'16px',display:'flex',gap:6}}>
                {[0,1,2].map(i=><div key={i} className="pulseDot" style={{width:8,height:8,borderRadius:'50%',background:'var(--text3)',animationDelay:`${i*.2}s`}}/>)}
              </div>
            </div>}
            <div ref={endRef}/>
          </div>
          <div style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:14,padding:16}}>
            <div style={{display:'flex',gap:10}}>
              <textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}}} placeholder="Ask about your startup, pitch deck, funding, market research..." style={{flex:1,background:'var(--card2)',border:'1px solid var(--border)',borderRadius:10,padding:'10px 14px',color:'var(--text)',fontFamily:'var(--fb)',fontSize:14,resize:'none',height:52}}/>
              <button onClick={()=>send()} disabled={!input.trim()||loading} style={{width:52,height:52,borderRadius:10,background:input.trim()&&!loading?'linear-gradient(135deg,#3B82F6,#2563EB)':'var(--card2)',border:'none',cursor:input.trim()&&!loading?'pointer':'not-allowed',fontSize:20,flexShrink:0,transition:'all .2s',color:'#fff'}}>↑</button>
            </div>
          </div>
        </div>
        <div style={{width:220,flexShrink:0}}>
          <Card style={{padding:16}}>
            <h3 style={{fontFamily:'var(--fd)',fontSize:13,fontWeight:700,marginBottom:12,color:'var(--text2)',textTransform:'uppercase',letterSpacing:'0.5px'}}>Quick Prompts</h3>
            {quickP.map(p=><button key={p} onClick={()=>send(p)} style={{width:'100%',background:'var(--card2)',border:'1px solid var(--border)',color:'var(--text2)',padding:'10px 12px',borderRadius:9,fontSize:12,cursor:'pointer',fontFamily:'var(--fb)',textAlign:'left',marginBottom:8,transition:'all .2s',lineHeight:1.4}} onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(59,130,246,0.3)';e.currentTarget.style.color='var(--text)';}} onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.color='var(--text2)';}}>→ {p}</button>)}
          </Card>
          <Card style={{padding:16,marginTop:12}}>
            <h3 style={{fontFamily:'var(--fd)',fontSize:13,fontWeight:700,marginBottom:12,color:'var(--text2)',textTransform:'uppercase',letterSpacing:'0.5px'}}>Powered By</h3>
            <div style={{display:'flex',alignItems:'center',gap:8}}><span style={{fontSize:24}}>🤖</span><div><div style={{fontSize:13,fontWeight:600}}>Claude Sonnet</div><div style={{fontSize:11,color:'var(--text3)'}}>by Anthropic</div></div></div>
            <div style={{marginTop:12,padding:'10px 12px',background:'var(--card2)',borderRadius:8,fontSize:12,color:'var(--text3)',lineHeight:1.5}}>AI responses are for guidance only. Consult professionals for legal and financial decisions.</div>
          </Card>
        </div>
      </div>
    </div>
  );
};

/* ================================================================
   PAGE: ASSESSMENT ENGINE
================================================================ */
const AssessmentPage = () => {
  const [scores,setScores]=useState(Object.fromEntries(ASSESSMENT_PARAMS.map(p=>[p.key,5])));
  const [submitted,setSubmitted]=useState(false);
  const [loading,setLoading]=useState(false);
  const calcScore=(wt)=>ASSESSMENT_PARAMS.reduce((acc,p)=>acc+scores[p.key]*p.weight,0)*10;
  const overallRaw=ASSESSMENT_PARAMS.reduce((acc,p)=>acc+scores[p.key]*p.weight,0)*10;
  const overall=Math.round(overallRaw);
  const incubation=Math.round(overallRaw*1.05<100?overallRaw*1.05:99);
  const readiness=Math.round(overallRaw*0.9);
  const funding=Math.round(overallRaw*0.85);
  const radarData=ASSESSMENT_PARAMS.map(p=>({subject:p.label,value:scores[p.key],fullMark:10}));
  const handleSubmit=async()=>{setLoading(true);await new Promise(r=>setTimeout(r,1200));setSubmitted(true);setLoading(false);};
  const getGrade=(s)=>s>=80?{label:'Excellent',v:'emerald'}:s>=65?{label:'Good',v:'blue'}:s>=50?{label:'Fair',v:'amber'}:{label:'Needs Work',v:'rose'};
  return (
    <div>
      <PgHdr title="🏆 Startup Assessment Engine" sub="Get evaluated on 6 key parameters to determine your incubation readiness"/>
      {!submitted?<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:24}}>
        <div>
          {ASSESSMENT_PARAMS.map(p=><Card key={p.key} style={{marginBottom:16}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
              <div style={{display:'flex',alignItems:'center',gap:10}}><span style={{fontSize:28}}>{p.icon}</span><div><div style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700}}>{p.label}</div><div style={{fontSize:12,color:'var(--text3)'}}>Weight: {(p.weight*100).toFixed(0)}%</div></div></div>
              <div style={{fontFamily:'var(--fd)',fontSize:28,fontWeight:800,color:scores[p.key]>=7?'#10B981':scores[p.key]>=5?'#3B82F6':'#F43F5E'}}>{scores[p.key]}/10</div>
            </div>
            <p style={{fontSize:13,color:'var(--text2)',marginBottom:14}}>{p.desc}</p>
            <input type="range" min={1} max={10} value={scores[p.key]} onChange={e=>setScores(s=>({...s,[p.key]:+e.target.value}))} style={{width:'100%',accentColor:'#3B82F6'}}/>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:10,color:'var(--text3)',marginTop:4}}><span>1 – Poor</span><span>5 – Average</span><span>10 – Excellent</span></div>
          </Card>)}
          <Btn onClick={handleSubmit} disabled={loading} style={{width:'100%',textAlign:'center',padding:'14px 0',fontSize:16,marginTop:8}}>{loading?'⏳ Calculating Score...':'Generate Assessment Report →'}</Btn>
        </div>
        <div>
          <Card style={{marginBottom:16}}>
            <h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:4}}>Live Score Preview</h3>
            <p style={{fontSize:12,color:'var(--text3)',marginBottom:16}}>Updates as you rate each parameter</p>
            <div style={{textAlign:'center',marginBottom:16}}>
              <div style={{fontFamily:'var(--fd)',fontSize:52,fontWeight:800,color:overall>=70?'#10B981':overall>=50?'#3B82F6':'#F43F5E'}}>{overall}</div>
              <div style={{fontSize:14,color:'var(--text2)'}}>Overall Score / 100</div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10,marginBottom:16}}>
              {[{l:"Incubation",v:incubation},{l:"Readiness",v:readiness},{l:"Funding",v:funding}].map(s=><div key={s.l} style={{background:'var(--card2)',borderRadius:10,padding:'12px 8px',textAlign:'center'}}><div style={{fontFamily:'var(--fd)',fontSize:22,fontWeight:800}}>{s.v}</div><div style={{fontSize:11,color:'var(--text3)',marginTop:2}}>{s.l}</div></div>)}
            </div>
          </Card>
          <Card>
            <h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:16}}>Radar Chart</h3>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(59,130,246,0.1)"/>
                <PolarAngleAxis dataKey="subject" tick={{fill:'var(--text2)',fontSize:11}}/>
                <PolarRadiusAxis angle={90} domain={[0,10]} tick={{fill:'var(--text3)',fontSize:9}}/>
                <Radar name="Score" dataKey="value" stroke="#3B82F6" fill="#3B82F6" fillOpacity={.2} strokeWidth={2}/>
              </RadarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </div>:<div>
        <div style={{background:'linear-gradient(135deg,rgba(59,130,246,0.1),rgba(139,92,246,0.08))',border:'1px solid rgba(59,130,246,0.2)',borderRadius:16,padding:'28px 32px',marginBottom:24,textAlign:'center'}}>
          <div style={{fontSize:48,marginBottom:12}}>📊</div>
          <h2 style={{fontFamily:'var(--fd)',fontSize:28,fontWeight:800,marginBottom:8}}>Assessment Complete!</h2>
          <p style={{color:'var(--text2)',fontSize:15}}>Here's your comprehensive startup evaluation report</p>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:24}}>
          <div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12,marginBottom:20}}>
              {[{l:"Overall Score",v:overall,icon:"🏆"},{l:"Incubation Score",v:incubation,icon:"🚀"},{l:"Readiness Score",v:readiness,icon:"✅"},{l:"Funding Score",v:funding,icon:"💰"},{l:"Startup Stage",v:"MVP",icon:"⚙️"},{l:"Recommendation",v:getGrade(overall).label,icon:"🎯"}].map(s=><div key={s.l} style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:12,padding:16,textAlign:'center'}}><div style={{fontSize:24,marginBottom:6}}>{s.icon}</div><div style={{fontFamily:'var(--fd)',fontSize:typeof s.v==='number'?24:16,fontWeight:800,color:typeof s.v==='number'?s.v>=70?'#10B981':'#3B82F6':'var(--text)'}}>{s.v}</div><div style={{fontSize:11,color:'var(--text3)',marginTop:2}}>{s.l}</div></div>)}
            </div>
            <Card>
              <h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:16}}>Parameter Scores</h3>
              {ASSESSMENT_PARAMS.map(p=><div key={p.key} style={{marginBottom:14}}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}><span style={{fontSize:13,fontWeight:600}}>{p.icon} {p.label}</span><span style={{fontSize:13,fontWeight:700,color:scores[p.key]>=7?'#10B981':scores[p.key]>=5?'#3B82F6':'#F43F5E'}}>{scores[p.key]}/10</span></div>
                <Prog val={scores[p.key]*10}/>
              </div>)}
            </Card>
          </div>
          <div>
            <Card style={{marginBottom:16}}>
              <h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:16}}>Radar Analysis</h3>
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(59,130,246,0.1)"/>
                  <PolarAngleAxis dataKey="subject" tick={{fill:'var(--text2)',fontSize:11}}/>
                  <PolarRadiusAxis angle={90} domain={[0,10]} tick={{fill:'var(--text3)',fontSize:9}}/>
                  <Radar name="Score" dataKey="value" stroke="#3B82F6" fill="#3B82F6" fillOpacity={.2} strokeWidth={2}/>
                </RadarChart>
              </ResponsiveContainer>
            </Card>
            <Card>
              <h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:14}}>Incubation Verdict</h3>
              <div style={{background:overall>=65?'rgba(16,185,129,0.08)':'rgba(245,158,11,0.08)',border:`1px solid ${overall>=65?'rgba(16,185,129,0.2)':'rgba(245,158,11,0.2)'}`,borderRadius:10,padding:16,marginBottom:14}}>
                <div style={{fontSize:20,marginBottom:6}}>{overall>=65?'🟢 Recommended for Incubation':'🟡 Conditional Recommendation'}</div>
                <p style={{fontSize:13,color:'var(--text2)',lineHeight:1.6}}>{overall>=65?`Your startup shows strong fundamentals with an overall score of ${overall}/100. We recommend you apply for the VIC MVP Accelerator program.`:`Your startup has potential but needs improvement in some areas. Score: ${overall}/100. We suggest the Idea Stage Bootcamp first.`}</p>
              </div>
              <Btn style={{width:'100%',textAlign:'center',padding:'12px 0'}}>Apply for Incubation →</Btn>
              <button onClick={()=>setSubmitted(false)} style={{width:'100%',background:'transparent',border:'1px solid var(--border)',color:'var(--text2)',padding:'10px 0',borderRadius:10,fontSize:13,cursor:'pointer',fontFamily:'var(--fb)',marginTop:8}}>Retake Assessment</button>
            </Card>
          </div>
        </div>
      </div>}
    </div>
  );
};

/* ================================================================
   PAGE: IP & PATENTS
================================================================ */
const PatentPage = () => {
  const patents=[
    {id:1,title:"AI-Driven Soil Analysis System",type:"Patent",status:"Filed",date:"Mar 15, 2026",appNo:"IN202611234567",category:"Technology"},
    {id:2,title:"AgriSense Brand",type:"Trademark",status:"Registered",date:"Jan 10, 2026",appNo:"TM2026/45678",category:"Brand"},
    {id:3,title:"Predictive Crop Yield Algorithm",type:"Patent",status:"Under Examination",date:"Feb 5, 2026",appNo:"IN202611234892",category:"Software"},
  ];
  const statusV={Filed:'blue','Under Examination':'amber',Registered:'emerald',Granted:'emerald',Rejected:'rose'};
  return (
    <div>
      <PgHdr title="💡 IP & Patent Cell" sub="Track and manage your intellectual property portfolio"/>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:28}}>
        <StatCard label="Total IP Assets" value="3" icon="💡" col="#3B82F6"/>
        <StatCard label="Patents Filed" value="2" icon="📄" col="#8B5CF6"/>
        <StatCard label="Trademarks" value="1" icon="™" col="#10B981"/>
        <StatCard label="Granted" value="1" icon="🏆" col="#F59E0B"/>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:24}}>
        <div>
          <h3 style={{fontFamily:'var(--fd)',fontSize:16,fontWeight:700,marginBottom:16}}>IP Portfolio</h3>
          {patents.map(p=><Card key={p.id} style={{marginBottom:12}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10}}>
              <div>
                <h4 style={{fontFamily:'var(--fd)',fontSize:14,fontWeight:700,marginBottom:4}}>{p.title}</h4>
                <div style={{display:'flex',gap:8}}><Bdg text={p.type} v="blue"/><Bdg text={p.category} v="gray"/></div>
              </div>
              <Bdg text={p.status} v={statusV[p.status]||'gray'}/>
            </div>
            <div style={{display:'flex',gap:16,fontSize:12,color:'var(--text3)'}}><span>📅 {p.date}</span><span>🔢 {p.appNo}</span></div>
          </Card>)}
          <Btn style={{width:'100%',textAlign:'center',marginTop:8}}>+ File New IP →</Btn>
        </div>
        <div>
          <h3 style={{fontFamily:'var(--fd)',fontSize:16,fontWeight:700,marginBottom:16}}>IP Services</h3>
          {[{icon:"📄",title:"Patent Filing Assistance",desc:"End-to-end support for filing patents in India and internationally. Our IP cell handles documentation and prosecution.",btn:"Get Help"},{icon:"™",title:"Trademark Registration",desc:"Register your brand name, logo, and tagline as trademarks. We cover Class 9, 35, 42 and more.",btn:"Register"},{icon:"©",title:"Copyright Protection",desc:"Protect your software, content, and creative works with copyright registration.",btn:"Protect Now"},{icon:"🔬",title:"Prior Art Search",desc:"Before filing, our team conducts a thorough prior art search to ensure patentability.",btn:"Start Search"}].map(s=><Card key={s.title} style={{marginBottom:12}}>
            <div style={{display:'flex',gap:14,alignItems:'flex-start'}}>
              <span style={{fontSize:28,flexShrink:0}}>{s.icon}</span>
              <div style={{flex:1}}>
                <h4 style={{fontFamily:'var(--fd)',fontSize:14,fontWeight:700,marginBottom:6}}>{s.title}</h4>
                <p style={{fontSize:13,color:'var(--text2)',marginBottom:10,lineHeight:1.5}}>{s.desc}</p>
                <Btn variant="secondary" style={{padding:'6px 14px',fontSize:12}}>{s.btn}</Btn>
              </div>
            </div>
          </Card>)}
        </div>
      </div>
    </div>
  );
};

/* ================================================================
   PAGE: ADMIN
================================================================ */
const AdminPage = () => {
  const adminStats={total:487,active:312,graduated:128,fundsRaised:"₹52.4Cr",jobsCreated:3240,patents:89,pending:23,mentors:198};
  const monthData=[
    {month:"Jan",applications:18,graduated:3},
    {month:"Feb",applications:24,graduated:4},
    {month:"Mar",applications:31,graduated:5},
    {month:"Apr",applications:27,graduated:4},
    {month:"May",applications:35,graduated:6},
    {month:"Jun",applications:42,graduated:8},
  ];
  return (
    <div>
      <PgHdr title="📊 Admin Overview" sub="Virtual Incubation Center — Management Dashboard" actions={<Bdg text="Live Dashboard" v="emerald"/>}/>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:24}}>
        <StatCard label="Total Startups" value={adminStats.total} change="+12 this month" icon="🚀" col="#3B82F6"/>
        <StatCard label="Active Startups" value={adminStats.active} sub="64% of total" icon="✅" col="#10B981"/>
        <StatCard label="Graduated" value={adminStats.graduated} change="+8 this quarter" icon="🎓" col="#8B5CF6"/>
        <StatCard label="Pending Applications" value={adminStats.pending} icon="⏳" col="#F59E0B"/>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:24}}>
        <StatCard label="Total Funds Raised" value={adminStats.fundsRaised} icon="💰" col="#10B981"/>
        <StatCard label="Jobs Created" value={adminStats.jobsCreated.toLocaleString()} icon="👥" col="#3B82F6"/>
        <StatCard label="Patents Filed" value={adminStats.patents} icon="💡" col="#8B5CF6"/>
        <StatCard label="Active Mentors" value={adminStats.mentors} icon="🎓" col="#F59E0B"/>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'2fr 1fr',gap:20,marginBottom:24}}>
        <Card>
          <h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:4}}>Applications & Graduations</h3>
          <p style={{fontSize:12,color:'var(--text3)',marginBottom:16}}>Monthly trend</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
              <XAxis dataKey="month" tick={{fill:'var(--text3)',fontSize:12}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:'var(--text3)',fontSize:12}} axisLine={false} tickLine={false}/>
              <Tooltip content={<ChartTip/>}/>
              <Bar dataKey="applications" name="Applications" fill="#3B82F6" radius={[4,4,0,0]}/>
              <Bar dataKey="graduated" name="Graduated" fill="#10B981" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:4}}>Sector Distribution</h3>
          <p style={{fontSize:12,color:'var(--text3)',marginBottom:16}}>Active startups by sector</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart><Pie data={SECTOR_DATA} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">{SECTOR_DATA.map((e,i)=><Cell key={i} fill={e.color}/>)}</Pie><Tooltip formatter={v=>`${v}%`} contentStyle={{background:'#0C1A2E',border:'1px solid rgba(59,130,246,0.3)',borderRadius:8,fontSize:12}}/></PieChart>
          </ResponsiveContainer>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:4}}>
            {SECTOR_DATA.slice(0,4).map(s=><div key={s.name} style={{display:'flex',alignItems:'center',gap:5}}><div style={{width:8,height:8,borderRadius:2,background:s.color,flexShrink:0}}/><span style={{fontSize:10,color:'var(--text3)'}}>{s.name} {s.value}%</span></div>)}
          </div>
        </Card>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
        <Card>
          <h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:16}}>Pending Approvals</h3>
          {[{name:"NeuroPay",founder:"Ananya Singh",sector:"FinTech",stage:"Prototype",score:67},{name:"FarmLink",founder:"Raju Verma",sector:"AgriTech",stage:"Idea",score:55},{name:"MedAssist AI",founder:"Kavita Rao",sector:"HealthTech",stage:"MVP",score:71}].map((s,i)=><div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'12px 0',borderBottom:i<2?'1px solid var(--border)':'none'}}>
            <div><div style={{fontSize:14,fontWeight:600,marginBottom:2}}>{s.name}</div><div style={{fontSize:12,color:'var(--text3)'}}>{s.founder} · {s.sector} · {s.stage}</div></div>
            <div style={{display:'flex',gap:8,alignItems:'center'}}>
              <span style={{fontSize:13,fontWeight:700,color:s.score>=70?'#10B981':'#F59E0B'}}>{s.score}/100</span>
              <Btn style={{padding:'5px 12px',fontSize:12}}>Review</Btn>
            </div>
          </div>)}
        </Card>
        <Card>
          <h3 style={{fontFamily:'var(--fd)',fontSize:15,fontWeight:700,marginBottom:16}}>Quick Actions</h3>
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            {[{icon:"📧",label:"Send Cohort Announcement",v:"primary"},{icon:"📊",label:"Generate Monthly Report",v:"secondary"},{icon:"👥",label:"Onboard New Mentors",v:"secondary"},{icon:"🎓",label:"Process Graduations",v:"secondary"},{icon:"💰",label:"Manage Funding Pipeline",v:"secondary"}].map(a=><button key={a.label} style={{display:'flex',alignItems:'center',gap:12,width:'100%',background:a.v==='primary'?'linear-gradient(135deg,#3B82F6,#2563EB)':'var(--card2)',border:a.v==='primary'?'none':'1px solid var(--border)',color:a.v==='primary'?'#fff':'var(--text)',padding:'12px 16px',borderRadius:10,fontSize:14,fontWeight:500,cursor:'pointer',fontFamily:'var(--fb)',textAlign:'left',transition:'all .2s'}} onMouseEnter={e=>a.v!=='primary'&&(e.currentTarget.style.borderColor='rgba(59,130,246,0.3)')} onMouseLeave={e=>a.v!=='primary'&&(e.currentTarget.style.borderColor='var(--border)')}><span style={{fontSize:18}}>{a.icon}</span>{a.label}</button>)}
          </div>
        </Card>
      </div>
    </div>
  );
};

/* ================================================================
   PAGE: STARTUPS ADMIN
================================================================ */
const StartupsAdminPage = () => {
  const [search,setSearch]=useState('');
  const [filter,setFilter]=useState('All');
  const statusV={Active:'emerald',Graduated:'blue','Under Review':'amber',Pending:'gray'};
  const filtered=STARTUPS_ADMIN.filter(s=>{
    const ms=s.name.toLowerCase().includes(search.toLowerCase())||s.founder.toLowerCase().includes(search.toLowerCase());
    const mf=filter==='All'||s.status===filter;
    return ms&&mf;
  });
  return (
    <div>
      <PgHdr title="🚀 Startup Management" sub={`Managing ${STARTUPS_ADMIN.length} startups in VIC`} actions={<Btn style={{padding:'8px 18px',fontSize:13}}>+ Add Startup</Btn>}/>
      <div style={{display:'flex',gap:12,marginBottom:24,flexWrap:'wrap'}}>
        <div style={{position:'relative',flex:1,minWidth:200}}>
          <span style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'var(--text3)'}}>🔍</span>
          <input placeholder="Search startups..." value={search} onChange={e=>setSearch(e.target.value)} style={{width:'100%',paddingLeft:36,background:'var(--card)',border:'1px solid var(--border)',borderRadius:10,padding:'10px 14px 10px 36px',color:'var(--text)',fontFamily:'var(--fb)',fontSize:14}}/>
        </div>
        {['All','Active','Graduated','Under Review','Pending'].map(f=><button key={f} onClick={()=>setFilter(f)} style={{padding:'8px 14px',borderRadius:8,border:'none',cursor:'pointer',fontSize:13,fontWeight:500,fontFamily:'var(--fb)',...(filter===f?{background:'#3B82F6',color:'#fff'}:{background:'var(--card)',color:'var(--text2)',border:'1px solid var(--border)'})}}>{f}</button>)}
      </div>
      <Card style={{padding:0,overflow:'hidden'}}>
        <table style={{width:'100%',borderCollapse:'collapse'}}>
          <thead>
            <tr style={{borderBottom:'1px solid var(--border)'}}>
              {['Startup','Founder','Sector','Stage','Status','Revenue','Funding','Score','Actions'].map(h=><th key={h} style={{textAlign:'left',padding:'12px 16px',fontSize:11,fontWeight:600,textTransform:'uppercase',letterSpacing:'0.5px',color:'var(--text3)'}}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {filtered.map((s,i)=><tr key={s.id} style={{borderBottom:i<filtered.length-1?'1px solid rgba(59,130,246,0.05)':'none'}} onMouseEnter={e=>e.currentTarget.style.background='rgba(59,130,246,0.03)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
              <td style={{padding:'13px 16px'}}><div style={{fontWeight:600,fontSize:14}}>{s.name}</div></td>
              <td style={{padding:'13px 16px',color:'var(--text2)',fontSize:13}}>{s.founder}</td>
              <td style={{padding:'13px 16px'}}><Bdg text={s.sector} v="blue"/></td>
              <td style={{padding:'13px 16px',color:'var(--text2)',fontSize:13}}>{s.stage}</td>
              <td style={{padding:'13px 16px'}}><Bdg text={s.status} v={statusV[s.status]||'gray'}/></td>
              <td style={{padding:'13px 16px',fontWeight:600,fontSize:13,color:'#10B981'}}>{s.revenue}</td>
              <td style={{padding:'13px 16px',fontWeight:600,fontSize:13}}>{s.funding}</td>
              <td style={{padding:'13px 16px'}}><span style={{fontFamily:'var(--fd)',fontWeight:800,color:s.score>=80?'#10B981':s.score>=65?'#3B82F6':'#F59E0B'}}>{s.score}</span></td>
              <td style={{padding:'13px 16px'}}><div style={{display:'flex',gap:6}}><button style={{background:'transparent',border:'1px solid var(--border)',color:'var(--text2)',padding:'5px 10px',borderRadius:6,fontSize:11,cursor:'pointer',fontFamily:'var(--fb)'}}>View</button><button style={{background:'#3B82F6',border:'none',color:'#fff',padding:'5px 10px',borderRadius:6,fontSize:11,cursor:'pointer',fontFamily:'var(--fb)'}}>Edit</button></div></td>
            </tr>)}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

/* ================================================================
   MAIN APP
================================================================ */
export default function VICPlatform() {
  const [page,setPage]=useState('home');
  const [user,setUser]=useState(null);

  useEffect(()=>{
    const style=document.createElement('style');
    style.textContent=STYLES;
    document.head.appendChild(style);
    return ()=>document.head.removeChild(style);
  },[]);

  useEffect(()=>{
    if(user&&page==='home') setPage(user.role==='admin'?'admin':'dashboard');
  },[user]);

  const renderPage=()=>{
    switch(page){
      case 'home': return <HomePage setPage={setPage}/>;
      case 'login': return <AuthPage setPage={setPage} setUser={setUser}/>;
      case 'dashboard': return <DashboardPage user={user} setPage={setPage}/>;
      case 'mentors': return <MentorsPage/>;
      case 'investors': return <InvestorsPage/>;
      case 'courses': return <CoursesPage/>;
      case 'resources': return <ResourcesPage/>;
      case 'funding': return <FundingPage/>;
      case 'events': return <EventsPage/>;
      case 'community': return <CommunityPage user={user}/>;
      case 'ai': return <AIAssistantPage user={user}/>;
      case 'assessment': return <AssessmentPage/>;
      case 'patent': return <PatentPage/>;
      case 'admin': return <AdminPage/>;
      case 'startups-admin': return <StartupsAdminPage/>;
      case 'programs': return <HomePage setPage={setPage}/>;
      case 'about': return <HomePage setPage={setPage}/>;
      default: return <HomePage setPage={setPage}/>;
    }
  };

  const isPublic=['home','login','programs','about','mentors-public','events-public'].includes(page)||!user;
  const needSidebar=!!user&&page!=='login';

  return (
    <div style={{minHeight:'100vh',background:'var(--bg)',fontFamily:'var(--fb)'}}>
      {!user&&<TopBar page={page} setPage={setPage}/>}
      {needSidebar&&<Sidebar page={page} setPage={setPage} user={user} setUser={setUser}/>}
      <div style={{
        marginLeft:needSidebar?255:0,
        paddingTop:!user?0:0,
        minHeight:'100vh',
        ...(needSidebar?{padding:'32px'}:{})
      }}>
        {renderPage()}
      </div>
    </div>
  );
}
