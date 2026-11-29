import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { createPortal } from "react-dom";
import {
  Activity, BookOpen, Code2, FlaskConical, Home, Menu, Play, GraduationCap,
  ChartNoAxesCombined, Terminal, ExternalLink, ChevronRight, Copy, Check,
  Calculator, Sigma, Layers, Globe, ArrowUpRight, RefreshCw, ClipboardList, QrCode,
  BookMarked, Target, Sparkles, Clock3, CircleCheck, ArrowRight, CalendarDays, Download, Search, Bookmark, BookmarkCheck, Trophy, Maximize2, Minimize2, Presentation, Wifi, Tv, FileText
} from "lucide-react";
import {
  ResponsiveContainer, ComposedChart, Bar, Line, LineChart, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, AreaChart, Area
} from "recharts";
import MonteCarloIntegral from "./MonteCarloIntegral.jsx";
import TP_DATA from "./tpData.js";
import sugarProjectSource from "./assets/exemple_loi_normale.R?raw";
import batteryProjectSource from "./assets/exemple_loi_exponentielle.R?raw";
import QRCode from "qrcode";
import probabilityOriginalSource from "./assets/app(3).R?raw";
import "./styles.css";

const NAV = [
  ["overview","Tableau de bord",Home],
  ["presentation","Introduction à R",GraduationCap],
  ["qrcode","QR-code",QrCode],
  ["installation","Installation R / RStudio",BookOpen],
  ["learn","Les bases de R",Code2],
  ["lab","Lois de probabilité",FlaskConical],
  ["montecarlo","Méthodes de Monte-Carlo",Activity],
  ["tp","Travaux pratiques (TP)",ClipboardList],
  ["quiz","Quiz & évaluation",Trophy],
  ["resources","Ressources",BookMarked],
  ["wifi","Connexion Wi-Fi & TV",Wifi],
];

// Parcours prévu pour la présentation orale du binôme.
// Les cours détaillés de R seront enrichis séparément avec les supports du groupe.
const GUIDED_PRESENTATION_ORDER = [
  "presentation", "qrcode", "installation", "learn", "lab",
  "montecarlo", "tp", "quiz", "resources"
];

const distributions = [
 {id:"binomial",name:"Binomiale",symbol:"B(m, p)",group:"Lois discrètes",desc:"Nombre de succès dans m essais indépendants.",params:[["size","Nombre d'essais m",10,1,100,1],["prob","Probabilité p",.3,0,1,.01]],theory:"E(X)=mp · Var(X)=mp(1-p)",r:"x <- rbinom(n, size = m, prob = p)"},
 {id:"poisson",name:"Poisson",symbol:"P(λ)",group:"Lois discrètes",desc:"Nombre d'événements sur un intervalle donné.",params:[["lambda","Paramètre λ",4,.1,30,.1]],theory:"E(X)=λ · Var(X)=λ",r:"x <- rpois(n, lambda = lambda)"},
 {id:"geometric",name:"Géométrique",symbol:"Geom(p)",group:"Lois discrètes",desc:"Nombre d'échecs avant le premier succès (convention R).",params:[["prob","Probabilité p",.3,.01,1,.01]],theory:"E(X)=(1-p)/p · Var(X)=(1-p)/p²",r:"x <- rgeom(n, prob = p)"},
 {id:"negative_binomial",name:"Binomiale négative",symbol:"NB(r, p)",group:"Lois discrètes",desc:"Nombre d'échecs avant l'obtention de r succès.",params:[["size","Succès visés r",3,1,100,1],["prob","Probabilité p",.4,.01,1,.01]],theory:"E(X)=r(1-p)/p · Var(X)=r(1-p)/p²",r:"x <- rnbinom(n, size = r, prob = p)"},
 {id:"hypergeometric",name:"Hypergéométrique",symbol:"H(m, n, k)",group:"Lois discrètes",desc:"Nombre de succès dans des tirages sans remise.",params:[["m","Succès dans l'urne m",20,1,500,1],["n_fail","Échecs dans l'urne n",30,1,500,1],["k","Tirages k",10,1,100,1]],theory:"E(X)=km/(m+n)",r:"x <- rhyper(nn = n, m = m, n = n_fail, k = k)"},
 {id:"normal",name:"Normale",symbol:"N(μ, σ²)",group:"Lois continues",desc:"Modélise des phénomènes continus autour d'une moyenne.",params:[["mu","Moyenne μ",0,-10,10,.1],["sigma","Écart-type σ",1,.01,5,.1]],theory:"E(X)=μ · Var(X)=σ²",r:"x <- rnorm(n, mean = mu, sd = sigma)"},
 {id:"uniform",name:"Uniforme",symbol:"U(a, b)",group:"Lois continues",desc:"Toutes les valeurs d'un intervalle ont la même densité.",params:[["a","Borne a",0,-10,10,.1],["b","Borne b",1,-9,20,.1]],theory:"E(X)=(a+b)/2 · Var(X)=(b-a)²/12",r:"x <- runif(n, min = a, max = b)"},
 {id:"exponential",name:"Exponentielle",symbol:"Exp(λ)",group:"Lois continues",desc:"Modélise un temps d'attente entre événements.",params:[["rate","Taux λ",1,.01,10,.1]],theory:"E(X)=1/λ · Var(X)=1/λ²",r:"x <- rexp(n, rate = rate)"},
 {id:"gamma",name:"Gamma",symbol:"Γ(α, λ)",group:"Lois continues",desc:"Modélise des durées et sommes de variables exponentielles.",params:[["shape","Forme (shape)",2,.1,20,.1],["rate","Taux (rate)",1,.01,10,.1]],theory:"E(X)=α/λ · Var(X)=α/λ²",r:"x <- rgamma(n, shape = shape, rate = rate)"},
 {id:"beta",name:"Bêta",symbol:"Beta(α, β)",group:"Lois continues",desc:"Loi définie sur [0,1], utile pour les proportions.",params:[["shape1","Paramètre α",2,.1,20,.1],["shape2","Paramètre β",5,.1,20,.1]],theory:"E(X)=α/(α+β)",r:"x <- rbeta(n, shape1 = shape1, shape2 = shape2)"},
 {id:"chisquare",name:"Khi-deux",symbol:"χ²(df)",group:"Lois continues",desc:"Somme de carrés de variables normales standard indépendantes.",params:[["df","Degrés de liberté",4,.1,50,.1]],theory:"E(X)=df · Var(X)=2df",r:"x <- rchisq(n, df = df)"},
 {id:"student",name:"Student",symbol:"t(df)",group:"Lois continues",desc:"Loi utilisée notamment pour l'inférence sur une moyenne.",params:[["df","Degrés de liberté",5,.1,100,.1]],theory:"Moyenne si df>1 ; variance si df>2",r:"x <- rt(n, df = df)"},
 {id:"fisher",name:"Fisher",symbol:"F(df1, df2)",group:"Lois continues",desc:"Rapport de deux variables khi-deux normalisées.",params:[["df1","Degrés de liberté df1",5,.1,50,.1],["df2","Degrés de liberté df2",10,.1,50,.1]],theory:"Moyenne si df2>2 ; variance si df2>4",r:"x <- rf(n, df1 = df1, df2 = df2)"},
 {id:"lognormal",name:"Log-normale",symbol:"LN(μ, σ²)",group:"Lois continues",desc:"Une variable positive dont le logarithme suit une loi normale.",params:[["meanlog","Moyenne du log",0,-5,5,.1],["sdlog","Écart-type du log",.5,.01,3,.1]],theory:"E(X)=exp(μ+σ²/2)",r:"x <- rlnorm(n, meanlog = meanlog, sdlog = sdlog)"},
 {id:"weibull",name:"Weibull",symbol:"W(k, λ)",group:"Lois continues",desc:"Loi courante en fiabilité et analyse des durées de vie.",params:[["shape","Forme",1.5,.1,10,.1],["scale","Échelle",1,.01,10,.1]],theory:"E(X)=λΓ(1+1/k)",r:"x <- rweibull(n, shape = shape, scale = scale)"},
 {id:"cauchy",name:"Cauchy",symbol:"C(x₀, γ)",group:"Lois continues",desc:"Loi à queues lourdes, sans espérance ni variance.",params:[["location","Position",0,-10,10,.1],["scale","Échelle",1,.01,10,.1]],theory:"Espérance et variance non définies",r:"x <- rcauchy(n, location = location, scale = scale)"},
 {id:"logistic",name:"Logistique",symbol:"Logis(μ, s)",group:"Lois continues",desc:"Loi symétrique à fonction de répartition sigmoïde.",params:[["location","Position",0,-10,10,.1],["scale","Échelle",1,.01,10,.1]],theory:"E(X)=μ · Var(X)=s²π²/3",r:"x <- rlogis(n, location = location, scale = scale)"}
];

function randn(){let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
function erf(x){const sign=x<0?-1:1; x=Math.abs(x); const t=1/(1+0.3275911*x); const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x); return sign*y;}
function sampleOne(id,p){
  if(id==="normal") return Number(p.mu)+Number(p.sigma)*randn();
  if(id==="uniform") return Number(p.a)+(Number(p.b)-Number(p.a))*Math.random();
  if(id==="bernoulli") return Math.random()<Number(p.p)?1:0;
  if(id==="binomial"){let s=0;for(let i=0;i<Number(p.size);i++)if(Math.random()<Number(p.p))s++;return s}
  if(id==="poisson"){let L=Math.exp(-Number(p.lambda)),k=0,q=1;do{k++;q*=Math.random()}while(q>L);return k-1}
  if(id==="exponential") return -Math.log(1-Math.random())/Number(p.rate);
}
function theory(id,p,x){
  if(id==="normal"){let z=(x-p.mu)/p.sigma;return Math.exp(-z*z/2)/(p.sigma*Math.sqrt(2*Math.PI))}
  if(id==="uniform")return x>=p.a&&x<=p.b?1/(p.b-p.a):0;
  if(id==="exponential")return x>=0?p.rate*Math.exp(-p.rate*x):0;
  return 0;
}
function makeSimulation(id,n,p){
  const vals=Array.from({length:n},()=>sampleOne(id,p));
  const mean=vals.reduce((a,b)=>a+b,0)/n;
  const variance=vals.reduce((a,b)=>a+(b-mean)**2,0)/(n-1);
  const discrete=["bernoulli","binomial","poisson"].includes(id);
  let data=[];
  if(discrete){
    let max=id==="bernoulli"?1:id==="binomial"?Number(p.size):Math.max(8,Math.ceil(Number(p.lambda)+4*Math.sqrt(Number(p.lambda))));
    let min=0;
    for(let k=min;k<=max;k++){
      let f=vals.filter(v=>Math.round(v)===k).length/n;
      let t=0;
      if(id==="bernoulli")t=k===1?p.p:1-p.p;
      if(id==="binomial"){let c=1;for(let j=1;j<=k;j++)c=c*(p.size-j+1)/j;t=c*Math.pow(p.p,k)*Math.pow(1-p.p,p.size-k)}
      if(id==="poisson"){let prob=Math.exp(-p.lambda);for(let j=1;j<=k;j++)prob*=p.lambda/j;t=prob}
      data.push({x:String(k),empirical:f,theoretical:t});
    }
  }else{
    const a=id==="normal"?p.mu-4*p.sigma:id==="uniform"?p.a:0;
    const b=id==="normal"?p.mu+4*p.sigma:id==="uniform"?p.b:Math.max(...vals.filter(Number.isFinite),5/p.rate);
    const bins=36,w=(b-a)/bins;
    for(let i=0;i<bins;i++){
      const x=a+(i+.5)*w;
      const count=vals.filter(v=>v>=a+i*w&&v<a+(i+1)*w).length;
      data.push({x:Number(x.toFixed(2)),empirical:count/(n*w),theoretical:theory(id,p,x)});
    }
  }
  const theoreticalMean=id==="normal"?p.mu:id==="uniform"?(p.a+p.b)/2:id==="bernoulli"?p.p:id==="binomial"?p.size*p.p:id==="poisson"?p.lambda:1/p.rate;
  const theoreticalVariance=id==="normal"?p.sigma**2:id==="uniform"?(p.b-p.a)**2/12:id==="bernoulli"?p.p*(1-p.p):id==="binomial"?p.size*p.p*(1-p.p):id==="poisson"?p.lambda:1/(p.rate**2);
  return {vals,mean,variance,theoreticalMean,theoreticalVariance,data,discrete};
}
const fmt=(v)=>Number(v).toFixed(4);
function erfApprox(x){const sign=x<0?-1:1; x=Math.abs(x); const t=1/(1+0.3275911*x); const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x); return sign*y;}
function normalCdf(x,mu,sigma){return .5*(1+erfApprox((x-mu)/(sigma*Math.SQRT2)));}
function poissonPmf(k,lambda){if(k<0||!Number.isInteger(k))return 0;let v=Math.exp(-lambda);for(let j=1;j<=k;j++)v*=lambda/j;return v;}
function binomialPmf(k,m,p){if(k<0||k>m||!Number.isInteger(k))return 0;let c=1;for(let j=1;j<=k;j++)c=c*(m-j+1)/j;return c*Math.pow(p,k)*Math.pow(1-p,m-k);}
function distributionCdf(id,p,x){
 if(id==='normal')return normalCdf(x,p.mu,p.sigma);
 if(id==='uniform')return x<p.a?0:x>=p.b?1:(x-p.a)/(p.b-p.a);
 if(id==='exponential')return x<0?0:1-Math.exp(-p.rate*x);
 if(id==='bernoulli')return x<0?0:x<1?1-p.p:1;
 if(id==='binomial'){let total=0;for(let k=0;k<=Math.floor(x);k++)total+=binomialPmf(k,p.size,p.p);return Math.min(1,total);}
 if(id==='poisson'){let total=0;for(let k=0;k<=Math.floor(x);k++)total+=poissonPmf(k,p.lambda);return Math.min(1,total);}
 return NaN;
}
function probabilityBetween(id,p,a,b){if(!Number.isFinite(a)||!Number.isFinite(b))throw new Error('Saisissez deux bornes numériques valides.');if(a>b)throw new Error('La borne inférieure doit être ≤ à la borne supérieure.');if(id==='uniform'&&p.b<=p.a)throw new Error('Pour la loi uniforme, b doit être strictement supérieur à a.');
 if(['bernoulli','binomial','poisson'].includes(id)){
   const lo=Math.ceil(a),hi=Math.floor(b); if(lo>hi)return 0;
   if(id==='bernoulli'){let sum=0;for(let k=lo;k<=hi;k++)sum+=k===0?1-p.p:k===1?p.p:0;return sum;}
   if(id==='binomial'){let sum=0;for(let k=lo;k<=hi;k++)sum+=binomialPmf(k,p.size,p.p);return sum;}
   let sum=0;for(let k=lo;k<=hi;k++)sum+=poissonPmf(k,p.lambda);return sum;
 }
 return Math.max(0,Math.min(1,distributionCdf(id,p,b)-distributionCdf(id,p,a)));
}


const presentationSlides = [
 {section:"INTRODUCTION · R",title:"Introduction : qu’est-ce que R ?",lead:"R est un langage de programmation et un environnement logiciel libre, dédié au calcul statistique, à l’analyse de données et à la visualisation.",columns:[["Calculer","lois, tests, estimations"],["Simuler","méthode de Monte-Carlo"],["Modéliser","régressions, apprentissage"],["Visualiser","courbes, histogrammes, cartes"]],takeaway:"Libre et gratuit · Licence GNU GPL · fonctionne sous Windows, macOS et Linux",sourcePage:"1 / 3"},
 {section:"INTRODUCTION · R",title:"Les points forts de R",numberedCards:[["Pensé pour les statistiques","Lois de probabilité, tests et modèles intégrés d’origine : dnorm, t.test, lm…"],["Libre et gratuit","Aucune licence à payer, code ouvert et vérifiable par tous."],["Un écosystème immense","Plus de 20 000 packages disponibles sur le CRAN."],["Graphiques de qualité","Courbes, histogrammes, cartes : base R et ggplot2."],["Résultats reproductibles","Code, résultats et texte réunis dans un même document avec R Markdown."],["Applications interactives","Tableaux de bord et démos web avec Shiny."]],sourcePage:"2 / 3"},
 {section:"INTRODUCTION · R",title:"L’histoire de R",timeline:[["1976","Le langage S · Créé aux laboratoires Bell par John Chambers et son équipe"],["1993","Naissance de R · Ross Ihaka et Robert Gentleman, Auckland. Le nom R vient de leurs initiales"],["1995","Licence libre · R est publié sous licence GNU GPL"],["1997","CRAN et R Core Team · Dépôt des packages et équipe de développeurs"],["2000","R 1.0.0 · Première version stable (29 février)"],["2003","R Foundation · Création de la fondation qui soutient le projet"],["2011","RStudio · Première version de l’interface de référence"],["2020","R 4.0.0 · Début de la série 4.x"]],sourcePage:"3 / 3"},
 {section:"DÉCLARER LES LOIS EN R",title:"Comment déclarer une loi en R",functions:[["d : densité","P(X = k) ou f(x)","dbinom(3, 10, 0.3)"],["p : répartition","P(X ≤ x)","pbinom(3, 10, 0.3)"],["q : quantile","inverse de p","qbinom(0.5, 10, 0.3)"],["r : simulation","n valeurs aléatoires","rbinom(5, 10, 0.3)"]],code:"dbinom(3, size = 10, prob = 0.3)\n# dbinom = d + binom (densité + nom de la loi)\n# 3 = la valeur demandée\n# size, prob = les paramètres de la loi",habits:["Nommer les paramètres (size =, prob =)","Passer un vecteur : dbinom(0:10, …)","Consulter l’aide : ?dbinom"],sourcePage:"1 / 4"},
 {section:"DÉCLARER LES LOIS EN R",title:"Lois discrètes en R",table:{headers:["Loi","Nom R","Arguments","Exemple d’appel"],rows:[["Binomiale B(n, p)","binom","size = n, prob = p","dbinom(3, size = 10, prob = 0.3)"],["Poisson P(λ)","pois","lambda = λ","dpois(2, lambda = 4)"],["Géométrique G(p)","geom","prob = p","dgeom(2, prob = 0.3)"],["Binomiale négative","nbinom","size = r, prob = p","dnbinom(2, size = 3, prob = 0.4)"],["Hypergéométrique","hyper","m, n, k","dhyper(3, m = 20, n = 30, k = 10)"]]},warning:"Attention : en R, la géométrique et la binomiale négative comptent les ÉCHECS, pas les essais.",sourcePage:"2 / 4"},
 {section:"DÉCLARER LES LOIS EN R",title:"Lois continues en R (1/2)",table:{headers:["Loi","Nom R","Arguments","Exemple d’appel"],rows:[["Normale N(μ, σ²)","norm","mean = μ, sd = σ","dnorm(10, mean = 10, sd = 2)"],["Uniforme U(a, b)","unif","min = a, max = b","dunif(3, min = 2, max = 6)"],["Exponentielle E(λ)","exp","rate = λ","dexp(1, rate = 2)"],["Gamma Γ(α, β)","gamma","shape = α, rate = β","dgamma(2, shape = 2, rate = 1)"],["Bêta B(α, β)","beta","shape1 = α, shape2 = β","dbeta(0.3, shape1 = 2, shape2 = 5)"],["Khi-deux χ²(k)","chisq","df = k","dchisq(4, df = 4)"]]},warning:"Attention : pour la normale, R attend l’écart-type σ (sd), et non la variance σ².",sourcePage:"3 / 4"},
 {section:"DÉCLARER LES LOIS EN R",title:"Lois continues en R (2/2)",table:{headers:["Loi","Nom R","Arguments","Exemple d’appel"],rows:[["Student t(ν)","t","df = ν","dt(0, df = 5)"],["Fisher F(d1, d2)","f","df1, df2","df(1, df1 = 5, df2 = 10)"],["Log-normale","lnorm","meanlog = μ, sdlog = σ","dlnorm(1, meanlog = 0, sdlog = 0.5)"],["Weibull W(k, λ)","weibull","shape = k, scale = λ","dweibull(1, shape = 1.5, scale = 1)"],["Cauchy","cauchy","location = x0, scale = s","dcauchy(0, location = 0, scale = 1)"],["Logistique","logis","location = μ, scale = s","dlogis(0, location = 0, scale = 1)"]]},warning:"Attention : la densité de Fisher s’appelle df(), à ne pas confondre avec l’argument df des autres lois.",sourcePage:"4 / 4"}
];

const slideMeta = [
 "Présentez la définition de R telle qu’elle apparaît sur la diapositive, puis parcourez les quatre usages : calculer, simuler, modéliser et visualiser.",
 "Présentez successivement les six points forts de R, en conservant les exemples et formulations affichés.",
 "Suivez la chronologie de 1976 à 2020 et présentez chaque étape dans l’ordre indiqué.",
 "Expliquez les quatre préfixes d, p, q et r à partir des définitions et des exemples affichés. Terminez par les trois bonnes habitudes.",
 "Présentez les cinq lois discrètes, leurs noms R, arguments et exemples. Insistez sur l’avertissement concernant le comptage des échecs.",
 "Présentez les six lois continues de cette première partie. Soulignez la distinction entre l’écart-type sd et la variance σ².",
 "Présentez les six lois continues de cette deuxième partie et l’avertissement spécifique à la fonction df() de Fisher."
];
const slideSources = Array.from({length:7},()=>[]);
presentationSlides.forEach((slide,index)=>{slide.presenterNotes=slideMeta[index];slide.references=slideSources[index];});

function SlideVisual({slide,active,demoCount,onDemoCount,onDemoRun,demoStats}){
 return <div key={active} className={`slide-canvas slide-enter ${slide.type==="cover"?`slide-cover slide-cover-${slide.coverTheme||"intro"}`:""}`}>
  <div className="slide-topline"><span>{slide.section}</span><span>MASTER MAIM</span></div>
  {slide.type==="cover"?<div className="slide-cover-content"><img className="fsan-cover-wordmark" src="/fsan-wordmark-white.png" alt="Faculté des sciences appliquées de Nador"/><div className="eyebrow">PRÉSENTATION ACADÉMIQUE</div><h1>{slide.title}</h1><h2>{slide.subtitle}</h2><div className="slide-cover-rule"/><p>{slide.tagline}</p><span className="slide-cover-note">{slide.note}</span><span className="slide-supervisor">Encadrée par : <strong>{slide.supervisor}</strong></span></div>:<div className="slide-content"><div className="slide-heading"><span className="slide-index">{String(active+1).padStart(2,"0")}</span><div><div className="eyebrow">{slide.section}</div><h1>{slide.title}</h1></div></div>{slide.lead&&<p className="slide-lead">{slide.lead}</p>}
    {slide.bullets&&<ul className="slide-bullets">{slide.bullets.map((b,i)=><li key={i}><span>{String(i+1).padStart(2,"0")}</span>{b}</li>)}</ul>}
    {slide.timeline&&<div className="slide-timeline animated-timeline">{slide.timeline.map(([year,label],i)=><div key={year} style={{"--timeline-index":i}}><b>{year}</b><span>{label}</span></div>)}</div>}
    {slide.columns&&<div className="slide-columns">{slide.columns.map(([title,body])=><article key={title}><b>{title}</b><p>{body}</p></article>)}</div>}
    {slide.numberedCards&&<div className="slide-strength-grid">{slide.numberedCards.map(([title,body],i)=><article key={title} style={{"--timeline-index":i}}><span>{i+1}</span><div><b>{title}</b><p>{body}</p></div></article>)}</div>}
    {slide.functions&&<div className="slide-function-grid">{slide.functions.map(([title,meaning,example],i)=><article key={title} style={{"--timeline-index":i}}><b>{title}</b><span>{meaning}</span><code>{example}</code></article>)}</div>}
    {slide.code&&<pre className="slide-code">{slide.code}</pre>}
    {slide.habits&&<div className="slide-habits"><b>3 bonnes habitudes</b>{slide.habits.map((habit,i)=><span key={i}>{i+1}. {habit}</span>)}</div>}
    {slide.table&&<div className="slide-table-wrap"><table className="slide-table"><thead><tr>{slide.table.headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{slide.table.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}>{j===1?<code>{cell}</code>:j===3?<code>{cell}</code>:cell}</td>)}</tr>)}</tbody></table></div>}
    {slide.warning&&<div className="slide-warning">{slide.warning}</div>}
    {slide.demo&&<div className="r-demo-widget"><div className="r-demo-controls"><label>Nombre de simulations <strong>{demoCount.toLocaleString("fr-FR")}</strong><input type="range" min="100" max="5000" step="100" value={demoCount} onChange={e=>onDemoCount(Number(e.target.value))}/></label><button className="primary" onClick={onDemoRun}><Play size={14}/> Exécuter la simulation</button></div><div className="r-demo-results"><span>Moyenne empirique <b>{demoStats.mean.toFixed(3)}</b></span><span>Écart-type <b>{demoStats.sd.toFixed(3)}</b></span><span>Théorie <b>0 / 1</b></span></div><div className="r-demo-bars">{demoStats.bins.map((v,i)=><i key={i} style={{height:`${Math.max(3,v*100)}%`}}/>)}</div><small>Histogramme empirique simplifié · X ~ N(0, 1)</small></div>}
    {slide.takeaway&&<div className="slide-takeaway"><Sparkles size={19}/><span>{slide.takeaway}</span></div>}
    {slide.references?.length>0&&<div className="slide-source-strip"><b>Sources</b>{slide.references.map((r,i)=><a key={i} href={r.url} target="_blank" rel="noreferrer">{r.label}</a>)}</div>}
   </div>}
  <div className="slide-footer"><span>A35 PROBA LAB</span><span>{slide.sourcePage?"DIAPOSITIVE SOURCE · "+slide.sourcePage:"R · PROBABILITÉS"}</span></div>
 </div>;
}
function InteractivePresentation({deck="intro"}){
 const deckSlides = deck==="laws" ? presentationSlides.slice(3) : presentationSlides.slice(0,3);
 const coverSlide = deck==="laws"
  ? {type:"cover",coverTheme:"intro",section:"LABORATOIRE DES PROBABILITÉS",title:"Déclarer les lois en R",subtitle:"Fonctions d · p · q · r et distributions de probabilité",tagline:"Explorer les lois. Calculer les probabilités. Simuler les observations.",note:"Master MAIM · Faculté des Sciences Appliquées de Nador",supervisor:"Dr. AHLLI Hajar"}
  : {type:"cover",coverTheme:"intro",section:"INTRODUCTION À R",title:"R : calculer, simuler, comprendre",subtitle:"Un environnement pour les probabilités, les statistiques et la visualisation",tagline:"De la découverte du langage R aux premières expériences statistiques.",note:"Master MAIM · Faculté des Sciences Appliquées de Nador",supervisor:"Dr. AHLLI Hajar"};
 const slides=[coverSlide,...deckSlides];
 const [active,setActive]=useState(0);
 const [isFullscreen,setIsFullscreen]=useState(false);
 const [showNotes,setShowNotes]=useState(true);
 const [presenterWindow,setPresenterWindow]=useState(null);
 const [demoCount,setDemoCount]=useState(1000);
 const [demoSeed,setDemoSeed]=useState(0);
 const [startedAt]=useState(Date.now());
 const [elapsed,setElapsed]=useState(0);
 const rootRef=useRef(null);
 const slide=slides[active];
 const notes=slide.presenterNotes||`Présenter l’idée principale de cette diapositive, développer chaque point avec un exemple, puis faire le lien avec la diapositive suivante.`;
 const change=(delta)=>setActive(v=>Math.max(0,Math.min(slides.length-1,v+delta)));
 const enterFullscreen=async()=>{setIsFullscreen(true);try{await rootRef.current?.requestFullscreen?.()}catch{}};
 const exitFullscreen=async()=>{setIsFullscreen(false);if(document.fullscreenElement)try{await document.exitFullscreen()}catch{}};
 const openPresenter=()=>{
  const win=window.open("","A35-PROBA-LAB-SLIDES","popup=yes,width=1280,height=800");
  if(!win){alert("Autorisez les fenêtres pop-up pour ouvrir l’écran du projection.");return;}
  win.document.write(`<!doctype html><html><head><title>A35 PROBA LAB · Écran de présentation</title><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="${window.location.origin}/src/styles.css"></head><body style="margin:0;background:#090D18;color:#F4F0E6;font-family:Inter,Arial,sans-serif"><div id="a35-projector" style="padding:2vh 2vw"></div></body></html>`);
  win.document.close();
  document.querySelectorAll('style,link[rel="stylesheet"]').forEach(node=>win.document.head.appendChild(node.cloneNode(true)));
  setPresenterWindow(win);
  win.addEventListener("beforeunload",()=>setPresenterWindow(null));
  win.addEventListener("keydown",event=>{
   if(["ArrowRight","PageDown"," "].includes(event.key)){event.preventDefault();change(1);}
   else if(["ArrowLeft","PageUp"].includes(event.key)){event.preventDefault();change(-1);}
   else if(event.key==="Home"){event.preventDefault();setActive(0);}
   else if(event.key==="End"){event.preventDefault();setActive(slides.length-1);}
  });
  win.document.getElementById("a35-projector").addEventListener("dblclick",()=>{try{win.document.documentElement.requestFullscreen?.()}catch{}});

 };
 useEffect(()=>{if(!presenterWindow)return;const timer=setInterval(()=>{if(presenterWindow.closed){setPresenterWindow(null);clearInterval(timer)}},700);return()=>clearInterval(timer)},[presenterWindow]);
 useEffect(()=>{if(!isFullscreen)return;const key=e=>{if(["ArrowRight","PageDown"," "].includes(e.key)){e.preventDefault();change(1)}else if(["ArrowLeft","PageUp"].includes(e.key)){e.preventDefault();change(-1)}else if(e.key==="Home"){e.preventDefault();setActive(0)}else if(e.key==="End"){e.preventDefault();setActive(slides.length-1)}else if(e.key==="Escape"){setIsFullscreen(false)}};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key)},[isFullscreen]);
 useEffect(()=>{const timer=setInterval(()=>setElapsed(Math.floor((Date.now()-startedAt)/1000)),1000);return()=>clearInterval(timer)},[startedAt]);
 useEffect(()=>{const sync=()=>setIsFullscreen(Boolean(document.fullscreenElement));document.addEventListener("fullscreenchange",sync);return()=>document.removeEventListener("fullscreenchange",sync)},[]);
 const demoStats=useMemo(()=>{let seed=123+demoSeed;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const vals=Array.from({length:demoCount},()=>{const u=Math.max(rand(),1e-9),v=rand();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)});const mean=vals.reduce((a,b)=>a+b,0)/vals.length;const sd=Math.sqrt(vals.reduce((a,b)=>a+(b-mean)**2,0)/(vals.length-1));const bins=Array(24).fill(0);vals.forEach(x=>{const k=Math.floor((x+4)/8*24);if(k>=0&&k<24)bins[k]++});const max=Math.max(...bins);return {mean,sd,bins:bins.map(v=>v/max)}},[demoCount,demoSeed]);
 const projector=presenterWindow&&!presenterWindow.closed?createPortal(<div className="projector-window"><SlideVisual slide={slide} active={active} demoCount={demoCount} onDemoCount={setDemoCount} onDemoRun={()=>setDemoSeed(v=>v+1)} demoStats={demoStats}/><div className="projector-progress" style={{width:`${(active+1)/slides.length*100}%`}}/></div>,presenterWindow.document.getElementById("a35-projector")):null;
 return <div ref={rootRef} className={`academic-slideshow ${isFullscreen?"slideshow-fullscreen":""}`}>
  <div className="slideshow-toolbar"><div><span className="eyebrow">A35 PROBA LAB · {deck==="laws"?"LABORATOIRE DES PROBABILITÉS":"INTRODUCTION"}</span><b>{deck==="laws"?"Laboratoire des probabilités · Déclaration des lois":"Introduction à R"}</b></div><div className="slideshow-toolbar-actions"><span className="slideshow-count">{String(active+1).padStart(2,"0")} / {String(slides.length).padStart(2,"0")}</span><button className="secondary" onClick={()=>setShowNotes(v=>!v)}><BookOpen size={15}/>{showNotes?"Masquer les notes":"Afficher les notes"}</button><button className="secondary" onClick={openPresenter}><Presentation size={15}/> Mode double écran</button><button className="primary" onClick={enterFullscreen}><Maximize2 size={15}/> Plein écran</button></div></div>
  <SlideVisual slide={slide} active={active} demoCount={demoCount} onDemoCount={setDemoCount} onDemoRun={()=>setDemoSeed(v=>v+1)} demoStats={demoStats}/>
  {showNotes&&<div className="presenter-notes"><div><span className="eyebrow">NOTES DU PRÉSENTATEUR</span><span className="presenter-time"><Clock3 size={13}/> {String(Math.floor(elapsed/60)).padStart(2,"0")}:{String(elapsed%60).padStart(2,"0")}</span></div><p>{notes}</p>{slide.references&&<div className="slide-references"><b>Références :</b> {slide.references.map((r,i)=><a key={i} href={r.url} target="_blank" rel="noreferrer">{r.label}</a>)}</div>}</div>}
  <div className="slideshow-progress"><div style={{width:`${(active+1)/slides.length*100}%`}}/></div>
  <div className="slideshow-controls"><button className="secondary" onClick={()=>change(-1)} disabled={active===0}>← Précédent</button><div className="slide-dots">{slides.map((s,i)=><button key={i} aria-label={`Aller à la diapositive ${i+1}`} title={`${i+1}. ${s.title||"Couverture"}`} className={i===active?"active":""} onClick={()=>setActive(i)}/>)}</div><button className="primary" onClick={()=>active===slides.length-1?setActive(0):change(1)}>{active===slides.length-1?"Recommencer":"Suivant →"}</button></div>
  {isFullscreen&&<button className="slideshow-exit" onClick={exitFullscreen}><Minimize2 size={16}/> Quitter le plein écran · Esc</button>}
  <p className="slideshow-hint">Navigation : ← → · Espace · Page précédente/suivante · Home / End · Échap pour quitter le plein écran. Double écran : ouvrez une fenêtre projection puis déplacez-la sur le vidéoprojecteur.</p>
  {projector}
 </div>;
}
function renderRLine(line){
 const pattern=/(#.*|"(?:[^"\\]|\\.)*"|\b(?:function|if|else|TRUE|FALSE|NULL|NA|return|for|while|in)\b|\b[A-Za-z.][\w.]*\s*(?=\())/g;
 const parts=[];let last=0,match;
 while((match=pattern.exec(line))!==null){if(match.index>last)parts.push(<span key={last}>{line.slice(last,match.index)}</span>);const token=match[0];const cls=token.startsWith("#")?"r-comment":token.startsWith('"')?"r-string":/^(function|if|else|TRUE|FALSE|NULL|NA|return|for|while|in)$/.test(token)?"r-keyword":"r-function";parts.push(<span className={cls} key={match.index}>{token}</span>);last=pattern.lastIndex;}
 if(last<line.length)parts.push(<span key={last}>{line.slice(last)}</span>);return parts.length?parts:line;
}
function SourceCodePanel({title,subtitle,source,filename,downloadHref,copy,copied}){
 const [isFullscreen,setIsFullscreen]=useState(false);
 const lines=source.replace(/\r/g,"").split("\n");
 useEffect(()=>{
  if(!isFullscreen)return;
  const onKeyDown=(event)=>{if(event.key==="Escape")setIsFullscreen(false);};
  window.addEventListener("keydown",onKeyDown);
  return ()=>window.removeEventListener("keydown",onKeyDown);
 },[isFullscreen]);
 return <section className={`panel source-first-panel source-code-panel ${isFullscreen?"source-code-fullscreen":""}`}>
  <div className="source-panel-head"><div><div className="eyebrow">CODE SOURCE · SOURCE ORIGINAL</div><h2>{title}</h2><p>{subtitle}</p></div><div className="source-actions"><button className="copy-btn" onClick={()=>copy(source)}>{copied?<Check size={14}/>:<Copy size={14}/>} {copied?"Copié":"Copier le code"}</button><a className="download-link" href={downloadHref} download><Download size={15}/> Télécharger {filename}</a></div></div>
  <div className="source-file-label"><Code2 size={15}/><b>{filename}</b><span>{lines.length} lignes · R</span><button type="button" className="source-fullscreen-btn" onClick={()=>setIsFullscreen(v=>!v)} aria-label={isFullscreen?"Quitter le plein écran":"Afficher le code en plein écran"}>{isFullscreen?<Minimize2 size={16}/>:<Maximize2 size={16}/>}<span>{isFullscreen?"Quitter":"Plein écran"}</span></button></div>
  <div className="source-code-scroll" tabIndex="0" aria-label={`Code source ${filename}`}><pre>{lines.map((line,i)=><span className="source-code-line" key={i}><i>{String(i+1).padStart(3,"0")}</i><code>{renderRLine(line || " ")}</code></span>)}</pre></div>
 </section>;
}


function RConsole({apiBase,copy,copied}){
 const lawExamples=[
  ["Binomiale","dbinom(3, size = 10, prob = 0.3)\npbinom(3, size = 10, prob = 0.3)\nqbinom(0.95, size = 10, prob = 0.3)\nrbinom(1000, size = 10, prob = 0.3)"],
  ["Poisson","dpois(4, lambda = 3)\nppois(4, lambda = 3)\nqpois(0.95, lambda = 3)\nrpois(1000, lambda = 3)"],
  ["Géométrique","dgeom(2, prob = 0.25)\npgeom(2, prob = 0.25)\nqgeom(0.95, prob = 0.25)\nrgeom(1000, prob = 0.25)"],
  ["Binomiale négative","dnbinom(5, size = 4, prob = 0.4)\npnbinom(5, size = 4, prob = 0.4)\nqnbinom(0.95, size = 4, prob = 0.4)\nrnbinom(1000, size = 4, prob = 0.4)"],
  ["Hypergéométrique","dhyper(3, m = 20, n = 30, k = 10)\nphyper(3, m = 20, n = 30, k = 10)\nqhyper(0.95, m = 20, n = 30, k = 10)\nrhyper(1000, m = 20, n = 30, k = 10)"],
  ["Normale","dnorm(1, mean = 0, sd = 1)\npnorm(1, mean = 0, sd = 1)\nqnorm(0.95, mean = 0, sd = 1)\nrnorm(1000, mean = 0, sd = 1)"],
  ["Uniforme","dunif(0.4, min = 0, max = 1)\npunif(0.4, min = 0, max = 1)\nqunif(0.95, min = 0, max = 1)\nrunif(1000, min = 0, max = 1)"],
  ["Exponentielle","dexp(2, rate = 0.5)\npexp(2, rate = 0.5)\nqexp(0.95, rate = 0.5)\nrexp(1000, rate = 0.5)"],
  ["Gamma","dgamma(2, shape = 3, rate = 2)\npgamma(2, shape = 3, rate = 2)\nqgamma(0.95, shape = 3, rate = 2)\nrgamma(1000, shape = 3, rate = 2)"],
  ["Bêta","dbeta(0.4, shape1 = 2, shape2 = 5)\npbeta(0.4, shape1 = 2, shape2 = 5)\nqbeta(0.95, shape1 = 2, shape2 = 5)\nrbeta(1000, shape1 = 2, shape2 = 5)"],
  ["Khi-deux","dchisq(4, df = 5)\npchisq(4, df = 5)\nqchisq(0.95, df = 5)\nrchisq(1000, df = 5)"],
  ["Student","dt(1, df = 10)\npt(1, df = 10)\nqt(0.95, df = 10)\nrt(1000, df = 10)"],
  ["Fisher","df(2, df1 = 5, df2 = 10)\npf(2, df1 = 5, df2 = 10)\nqf(0.95, df1 = 5, df2 = 10)\nrf(1000, df1 = 5, df2 = 10)"],
  ["Log-normale","dlnorm(2, meanlog = 0, sdlog = 0.5)\nplnorm(2, meanlog = 0, sdlog = 0.5)\nqlnorm(0.95, meanlog = 0, sdlog = 0.5)\nrlnorm(1000, meanlog = 0, sdlog = 0.5)"],
  ["Weibull","dweibull(2, shape = 2, scale = 1)\npweibull(2, shape = 2, scale = 1)\nqweibull(0.95, shape = 2, scale = 1)\nrweibull(1000, shape = 2, scale = 1)"],
  ["Cauchy","dcauchy(1, location = 0, scale = 1)\npcauchy(1, location = 0, scale = 1)\nqcauchy(0.95, location = 0, scale = 1)\nrcauchy(1000, location = 0, scale = 1)"],
  ["Logistique","dlogis(1, location = 0, scale = 1)\nplogis(1, location = 0, scale = 1)\nqlogis(0.95, location = 0, scale = 1)\nrlogis(1000, location = 0, scale = 1)"]
 ];
 const [selectedLaw,setSelectedLaw]=useState(0);
 const [command,setCommand]=useState("set.seed(123)\nx <- rnorm(1000, mean = 0, sd = 1)\nmean(x)\nsd(x)\nsummary(x)");
 const [output,setOutput]=useState("Console R prête. Connectez le backend pour exécuter les commandes.");
 const [busy,setBusy]=useState(false),[history,setHistory]=useState([]);
 const execute=async()=>{
  if(!apiBase){setOutput("Backend R non configuré. Les ressources, le code et les simulations navigateur restent disponibles. Configurez VITE_R_API_URL avec l’URL publique de l’API R pour activer la console.");return;}
  setBusy(true);
  try{
   const response=await fetch(`${apiBase}/api/console`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code:command})});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||"Erreur R");
   setOutput(data.output||"(Aucune sortie)");
   setHistory(v=>[command,...v].slice(0,8));
  }catch(e){setOutput(`ERREUR : ${e.message}\n\nVérifiez que le moteur R Plumber est démarré.`)}
  finally{setBusy(false)}
 };
 return <section className="panel r-console-panel">
  <div className="console-heading"><div><div className="eyebrow">MOTEUR · CONSOLE INTERACTIVE</div><h2>Console R — 17 lois</h2><p>Véritable moteur R : fonctions de densité, répartition, quantile et génération aléatoire pour les 17 distributions.</p></div><span className="console-live"><i/> {apiBase?"MOTEUR R · API CONFIGURÉE":"MOTEUR R · API NON CONFIGURÉE"}</span></div>
  <div className="console-law-picker"><label className="field-label">Exemple par loi<select value={selectedLaw} onChange={e=>setSelectedLaw(Number(e.target.value))}>{lawExamples.map((law,i)=><option value={i} key={law[0]}>{String(i+1).padStart(2,"0")} · {law[0]}</option>)}</select></label><button className="secondary" onClick={()=>setCommand(lawExamples[selectedLaw][1])}>Charger les 4 fonctions</button></div>
  <div className="console-family-guide"><b>Convention R :</b> <code>d*</code> densité / probabilité ponctuelle · <code>p*</code> fonction de répartition · <code>q*</code> quantile · <code>r*</code> simulation aléatoire.</div>
  <label className="field-label">Commandes R<textarea className="r-console-input" rows="7" value={command} onChange={e=>setCommand(e.target.value)} spellCheck="false"/></label>
  <div className="console-actions"><button className="primary" onClick={execute} disabled={busy||!apiBase}><Play size={14}/>{busy?"Exécution…":apiBase?"Exécuter dans R":"API R non configurée"}</button><button className="secondary" onClick={()=>setCommand("set.seed(123)\nx <- rnorm(1000, mean = 0, sd = 1)\nmean(x)\nvar(x)\nsd(x)\nquantile(x)\nsummary(x)")}>Statistiques descriptives</button><button className="secondary" onClick={()=>setCommand("set.seed(123)\nx <- rbinom(1000, size = 10, prob = 0.3)\ntable(x)\nmean(x)\ndbinom(3, size = 10, prob = 0.3)\npbinom(3, size = 10, prob = 0.3)")}>Exemple binomial</button></div>
  <div className="r-console-output"><div><span>R CONSOLE · OUTPUT</span><button onClick={()=>copy(output)}>{copied?<Check size={13}/>:<Copy size={13}/>} Copier</button></div><pre>{output}</pre></div>
  {history.length>0&&<div className="console-history"><b>Historique des commandes</b>{history.map((h,i)=><button key={i} onClick={()=>setCommand(h)}>{h.split("\n")[0]}…</button>)}</div>}
  <p className="micro-note">Les graphiques complexes (histogrammes, courbes, boxplots) sont à lancer dans RStudio avec les scripts de cours. La console web renvoie les sorties numériques et tabulaires. Environnement restreint aux fonctions pédagogiques et statistiques. {!apiBase&&"Pour activer l’exécution R dans le navigateur, déployez le service backend puis définissez VITE_R_API_URL dans Vercel."}</p>
 </section>;
}
function InstallationGuide({copy,copied}){
 const [os,setOs]=useState("windows");
 const [checked,setChecked]=useState([false,false,false,false]);
 const steps={
  windows:["Télécharger l’installateur Windows depuis CRAN (fichier .exe).","Ouvrir le fichier téléchargé et suivre l’assistant d’installation.","Conserver les options proposées si tu n’as pas de besoin particulier.","Vérifier que R est installé, puis passer à RStudio Desktop."] ,
  mac:["Sur CRAN, choisir macOS et télécharger le paquet adapté à ton Mac.","Ouvrir le fichier .pkg téléchargé.","Suivre l’assistant et autoriser l’installation si macOS le demande.","Vérifier R, puis installer RStudio Desktop depuis Posit."] ,
  linux:["Sur CRAN, choisir Linux puis sélectionner ta distribution.","Suivre les instructions officielles correspondant à ta version (Ubuntu, Debian, Fedora…).","Installer les dépendances indiquées par la documentation de ta distribution.","Vérifier R dans un terminal, puis installer RStudio Desktop si une version compatible est disponible."]
 };
 const verifyCode='# Vérifier la version de R\nR.version.string\nR.version\n\n# Vérifier les calculs\n1 + 1\nsqrt(16)\n\n# Créer un premier échantillon\nx <- rnorm(1000, mean = 0, sd = 1)\nmean(x)\nvar(x)\nhist(x, col = "#F47735", main = "Échantillon normal", xlab = "Valeurs")';
 return <>
  <div className="page-intro"><div className="eyebrow">MODULE 03 · INSTALLATION & SETUP</div><h1>Préparer ton environnement <em>R.</em></h1><p>Installe R en premier, ajoute RStudio Desktop, puis réalise les vérifications pour être prêt à travailler sur les simulations et les TP.</p></div>
  <section className="install-hero panel"><div><span className="module-status ready">GUIDE PAS À PAS</span><h2>Deux outils complémentaires, un seul environnement de travail.</h2><p><b>R</b> est le langage et l’environnement de calcul statistique. <b>RStudio Desktop</b> est un IDE qui facilite l’écriture, l’exécution et l’organisation des scripts R.</p></div><div className="install-order"><div><span>01</span><b>Installer R</b><small>Le moteur de calcul</small></div><ArrowRight/><div><span>02</span><b>Installer RStudio</b><small>L’environnement de travail</small></div></div></section>
  <div className="install-grid install-download-grid">
   <article className="panel install-tool"><div className="panel-icon"><Terminal/></div><div className="eyebrow">ÉTAPE 01</div><h2>Installer R</h2><p>Télécharge R depuis le projet officiel CRAN. Choisis ton système d’exploitation et suis les instructions de l’installateur.</p><a className="download-link" href="https://cran.r-project.org/" target="_blank" rel="noreferrer">Accéder à CRAN <ExternalLink size={15}/></a><small className="install-note">R doit être installé avant RStudio Desktop.</small></article>
   <article className="panel install-tool"><div className="panel-icon gold"><Layers/></div><div className="eyebrow">ÉTAPE 02</div><h2>Installer RStudio Desktop</h2><p>Télécharge la version gratuite RStudio Desktop depuis le site officiel de Posit. Choisis l’installateur correspondant à ton système.</p><a className="download-link gold-link" href="https://posit.co/download/rstudio-desktop/" target="_blank" rel="noreferrer">Accéder à Posit <ExternalLink size={15}/></a><small className="install-note">RStudio Desktop utilise une installation de R déjà présente.</small></article>
  </div>
  <section className="panel install-os-panel"><div className="section-head"><div><div className="eyebrow">INSTALLATION SELON LE SYSTÈME</div><h2>Choisir ton système d’exploitation</h2><p>Les étapes générales à suivre après avoir ouvert CRAN.</p></div></div><div className="os-tabs">{[["windows","Windows"],["mac","macOS"],["linux","Linux"]].map(([id,label])=><button className={os===id?"os-tab active":"os-tab"} onClick={()=>{setOs(id);setChecked([false,false,false,false])}}>{label}</button>)}</div><ol className="os-steps">{steps[os].map((step,i)=><li><span>{String(i+1).padStart(2,"0")}</span><p>{step}</p></li>)}</ol><p className="install-note">Les noms des menus et les détails peuvent varier selon la version du système. Pour les instructions spécifiques, suis la documentation officielle de CRAN.</p></section>
  <section className="panel install-check-panel"><div className="section-head"><div><div className="eyebrow">CHECKLIST</div><h2>Vérifier que tout est prêt</h2><p>Coche chaque étape après l’avoir réalisée sur ton ordinateur.</p></div><span className="academic-chip">{checked.filter(Boolean).length}/4 terminées</span></div><div className="install-checklist">{["R est installé sur mon ordinateur.","RStudio Desktop est installé et s’ouvre correctement.","La Console RStudio accepte les commandes.","Le script de vérification s’exécute sans erreur."].map((item,i)=><label className={checked[i]?"install-check done":"install-check"}><input type="checkbox" checked={checked[i]} onChange={e=>setChecked(old=>old.map((v,j)=>j===i?e.target.checked:v))}/><span className="fake-check">{checked[i]?<Check size={13}/>:null}</span><span>{item}</span></label>)}</div><div className="install-progress"><span style={{width:`${checked.filter(Boolean).length*25}%`}}/></div></section>
  <section className="panel wide install-ide-panel"><div className="eyebrow">DÉCOUVRIR L’INTERFACE</div><h2>Les quatre zones principales de RStudio</h2><p>La disposition peut varier, mais ces panneaux constituent les repères essentiels de l’interface.</p><div className="ide-mock"><div className="ide-top">RStudio IDE <span>— Source · Console · Environment · Plots</span></div><div className="ide-body"><div className="ide-source"><b>Source / Script</b><code>1&nbsp; x &lt;- rnorm(1000)<br/>2&nbsp; mean(x)<br/>3&nbsp; var(x)<br/>4&nbsp; hist(x)</code></div><div className="ide-right"><div><b>Environment</b><small> x · num [1:1000]</small></div><div><b>Plots</b><small> Histogram</small></div></div></div></div><div className="four-points">{[["Source","Écrire, modifier et enregistrer les scripts R."],["Console","Exécuter immédiatement une commande R."],["Environment","Voir les objets créés pendant la session."],["Plots","Afficher les graphiques générés par les commandes."]].map(x=><div><b>{x[0]}</b><small>{x[1]}</small></div>)}</div></section>
  <section className="panel install-first-run"><div className="first-run-copy"><div className="eyebrow">PREMIÈRE SESSION</div><h2>Exécuter ton premier script R</h2><p>Dans RStudio : File → New File → R Script. Copie le code, enregistre le fichier sous <code>verification_installation.R</code>, puis exécute les lignes avec Ctrl + Enter (Windows/Linux) ou Cmd + Enter (macOS).</p><a className="download-link" href="/verification_installation.R" download> <Download size={15}/> Télécharger le script de vérification</a><a className="download-link gold-link" href="/app(3).R" download><Download size={15}/> Télécharger app(3).R · application Shiny</a></div><div className="first-run-code"><div className="chapter-code-head"><b>VERIFICATION_INSTALLATION.R</b><button className="copy-btn" onClick={()=>copy(verifyCode)}>{copied?<Check size={14}/>:<Copy size={14}/>} Copier</button></div><pre className="chapter-code">{verifyCode}</pre></div></section>
  <section className="install-troubleshoot"><div className="eyebrow">EN CAS DE DIFFICULTÉ</div><h2>Quelques vérifications utiles</h2><div className="trouble-grid"><article className="panel"><b>RStudio ne trouve pas R</b><p>Vérifie que R est bien installé, ferme puis relance RStudio. Si nécessaire, consulte la documentation Posit.</p></article><article className="panel"><b>Une commande affiche une erreur</b><p>Vérifie les parenthèses, les guillemets, les virgules et l’orthographe du nom de la fonction.</p></article><article className="panel"><b>Le graphique n’apparaît pas</b><p>Exécute la commande <code>hist(x)</code> dans la Console et ouvre l’onglet Plots.</p></article></div></section>
 </>;
}

function RStudioTeachingConsole({code,apiBase,copy,copied}){
 const [output,setOutput]=useState("Prêt. Cliquez sur « Exécuter » pour lancer cet exemple dans le moteur R.");
 const [busy,setBusy]=useState(false);
 const [expanded,setExpanded]=useState(false);
 const run=async()=>{
  if(!apiBase){setOutput("Backend R non configuré. Copiez ce code et exécutez-le dans RStudio, ou configurez VITE_R_API_URL avec l’URL publique de l’API R.");setExpanded(true);return;}
  setBusy(true);
  try{
   const response=await fetch(`${apiBase}/api/console`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code})});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||"Erreur R");
   setOutput(data.output||"(Aucune sortie)");
  }catch(error){setOutput(`ERREUR : ${error.message}\nVérifiez que le backend R est démarré.`)}
  finally{setBusy(false);setExpanded(true)}
 };
 const lines=code.replace(/\r/g,"").split("\n");
 return <section className="teaching-rstudio" aria-label="Exemple dans la console R">
  <div className="teaching-rstudio-top"><div className="teaching-rstudio-brand"><span className="rstudio-dot red"/><span className="rstudio-dot yellow"/><span className="rstudio-dot green"/><b>RStudio · Console</b></div><span className="teaching-r-version">R 4.6.2</span></div>
  <div className="teaching-rstudio-tabs"><span className="active">Console</span><span>Terminal</span><span>Jobs</span><span className="teaching-session">R · Global Environment</span></div>
  <div className="teaching-r-code">{lines.map((line,i)=><div className="teaching-r-line" key={i}><span className="teaching-r-prompt">{line.trim()? (i===0?">":"+"):" "}</span><code>{renderRLine(line||" ")}</code></div>)}</div>
  <div className="teaching-r-actions"><button className="primary" onClick={run} disabled={busy||!apiBase}><Play size={14}/>{busy?"Exécution…":apiBase?"Exécuter dans R":"Copier vers RStudio"}</button><button className="secondary" onClick={()=>copy(code)}>{copied?<Check size={14}/>:<Copy size={14}/>} Copier le code</button><button className="secondary" onClick={()=>setExpanded(v=>!v)}>{expanded?"Masquer la sortie":"Afficher la sortie"}</button></div>
  {expanded&&<div className="teaching-r-output"><div><span>R CONSOLE · OUTPUT</span><span>{busy?"RUNNING":"READY"}</span></div><pre>{output}</pre></div>}
 </section>;
}

function LearnR({copy,copied,apiBase}){
 const lessons=[
  {title:"Variables & types",level:"Débutant",goal:"Créer des objets et reconnaître les principaux types de données.",explain:["L’affectation avec <- associe une valeur à un nom.","numeric représente les nombres, character les chaînes de caractères et logical les valeurs TRUE/FALSE.","R distingue les majuscules et minuscules : note et Note sont deux objets différents."],code:'# Affectation\nage <- 22\nnom <- "MAIM"\ninscrit <- TRUE\n\n# Vérifier les types\nclass(age)\nclass(nom)\nclass(inscrit)\n\n# Afficher les objets\nprint(age)\nls()'},
  {title:"Vecteurs & opérations",level:"Débutant",goal:"Construire des vecteurs et appliquer des opérations élément par élément.",explain:["c() combine plusieurs valeurs dans un vecteur.","Les opérations vectorisées s’appliquent à chaque élément.","length(), sum(), min(), max() et mean() résument un vecteur."],code:'notes <- c(12, 15, 14, 17, 16)\n\nlength(notes)\nsum(notes)\nmean(notes)\nmin(notes)\nmax(notes)\nnotes + 2\nnotes[1]       # premier élément\nnotes[2:4]     # éléments 2 à 4'},
  {title:"Matrices & data frames",level:"Intermédiaire",goal:"Organiser des données en deux dimensions et accéder aux lignes et colonnes.",explain:["matrix() construit une matrice homogène.","data.frame() rassemble des colonnes pouvant avoir des types différents.","L’indexation [ligne, colonne] permet de sélectionner une partie du tableau."],code:'# Matrice 2 x 3\nM <- matrix(1:6, nrow = 2, ncol = 3)\nM\nM[1, 2]\n\n# Tableau de données\netudiants <- data.frame(\n  nom = c("Amine", "Sara", "Yassine"),\n  note = c(14, 17, 12),\n  admis = c(TRUE, TRUE, TRUE)\n)\netudiants\netudiants$note\nsummary(etudiants)'},
  {title:"Conditions & boucles",level:"Intermédiaire",goal:"Contrôler l’exécution et répéter une opération.",explain:["if / else choisit un bloc selon une condition logique.","for parcourt une séquence connue ; while répète tant qu’une condition est vraie.","Une boucle peut automatiser des simulations répétées."],code:'note <- 14\nif (note >= 10) {\n  print("Admis")\n} else {\n  print("Non admis")\n}\n\n# Boucle for\nfor (i in 1:5) {\n  print(i^2)\n}\n\n# Répéter une simulation\nresultats <- numeric(100)\nfor (i in 1:100) {\n  resultats[i] <- mean(rnorm(50))\n}'},
  {title:"Fonctions",level:"Intermédiaire",goal:"Écrire une fonction réutilisable avec des arguments et une valeur retournée.",explain:["function() définit une fonction.","Les arguments personnalisent le calcul.","R retourne généralement la dernière expression évaluée ; return() peut rendre le retour explicite."],code:'statistiques <- function(x) {\n  moyenne <- mean(x)\n  variance <- var(x)\n  return(c(moyenne = moyenne, variance = variance))\n}\n\nechantillon <- c(4, 7, 8, 10, 11)\nstatistiques(echantillon)'},
  {title:"Statistiques descriptives & graphiques",level:"Pour les probabilités",goal:"Résumer un échantillon et représenter sa distribution.",explain:["mean() calcule la moyenne empirique.","var() utilise la variance empirique corrigée avec le dénominateur n−1 ; sd() donne l’écart-type.","hist() construit un histogramme ; boxplot() permet de visualiser la dispersion et les valeurs atypiques."],code:'set.seed(123)\nx <- rnorm(1000, mean = 5, sd = 2)\n\nmean(x)\nvar(x)\nsd(x)\nsummary(x)\n\nhist(x, probability = TRUE,\n     col = "#F47735",\n     main = "Échantillon simulé",\n     xlab = "Valeurs")\nboxplot(x, horizontal = TRUE,\n        col = "#D6B66C")'}
,
  {title:"Opérateurs & indexation",level:"Débutant",goal:"Utiliser les opérateurs arithmétiques, relationnels et logiques, puis sélectionner des éléments.",explain:["+, -, *, / et ^ réalisent les opérations numériques.","<, <=, ==, !=, >= et > comparent les valeurs.","&, | et ! combinent ou inversent des conditions logiques ; l’indexation commence à 1 en R."],code:'x <- c(4, 8, 12, 16, 20)\nx[x >= 10]\nx[x %% 2 == 0]\n\na <- 8\nb <- 12\na < b\n(a > 5) & (b < 20)\n1:10\nseq(from = 0, to = 1, by = 0.1)'},
  {title:"Listes & tableaux (arrays)",level:"Intermédiaire",goal:"Comprendre les structures permettant de stocker des objets de types et dimensions différents.",explain:["Une liste peut contenir des vecteurs, matrices, tableaux ou autres listes.","Un array généralise la matrice à plusieurs dimensions.","Les éléments d’une liste s’extraient avec [[ ]] ou avec $ lorsque le nom est connu."],code:'etude <- list(nom = "MAIM", notes = c(14, 16, 12), valide = TRUE)\netude$nom\netude[[2]]\n\nA <- array(1:24, dim = c(3, 4, 2))\nA[1, 2, 1]\ndim(A)\nstr(etude)'},
  {title:"Facteurs & variables qualitatives",level:"Intermédiaire",goal:"Coder des catégories et définir leur ordre pour l’analyse statistique.",explain:["factor() transforme un vecteur en variable catégorielle.","Les niveaux (levels) définissent les modalités possibles.","ordered = TRUE indique un ordre naturel entre les catégories."],code:'filiere <- factor(c("MAIM", "MAIM", "DATA", "IA", "DATA"))\nlevels(filiere)\ntable(filiere)\n\nniveau <- factor(c("Faible", "Élevé", "Moyen"),\n  levels = c("Faible", "Moyen", "Élevé"),\n  ordered = TRUE)\nniveau\nsummary(niveau)'},
  {title:"Data frames : filtrer & transformer",level:"Intermédiaire",goal:"Créer, sélectionner, filtrer et résumer un tableau de données.",explain:["Un data.frame associe des colonnes de même longueur.","$ sélectionne une colonne et [lignes, colonnes] sélectionne une partie du tableau.","subset() permet un filtrage lisible ; transform() crée ou modifie des colonnes."],code:'etudiants <- data.frame(\n nom = c("Amine", "Sara", "Yassine", "Nora"),\n note = c(12, 17, 9, 15),\n absences = c(2, 0, 5, 1)\n)\netudiants[etudiants$note >= 10, ]\nsubset(etudiants, note >= 10 & absences <= 2)\netudiants$moyenne <- etudiants$note\netudiants$mention <- ifelse(etudiants$note >= 16, "Très bien", "Autre")\nsummary(etudiants)'},
  {title:"Importer & exporter des données",level:"Intermédiaire",goal:"Lire et enregistrer des jeux de données avec les fonctions de base de R.",explain:["read.csv() importe un fichier CSV dans un data.frame.","write.csv() exporte un tableau ; getwd() affiche le répertoire courant.","file.choose() permet de sélectionner un fichier graphiquement dans RStudio."],code:'# Définir ou vérifier le dossier de travail\ngetwd()\n# setwd("C:/MonDossier/Projet")\n\n# Importer un CSV\ndonnees <- read.csv("donnees.csv", header = TRUE)\nhead(donnees)\nstr(donnees)\n\n# Exporter un tableau\nwrite.csv(donnees, "resultats.csv", row.names = FALSE)'},
  {title:"Statistiques descriptives approfondies",level:"Probabilités & statistiques",goal:"Décrire la tendance centrale, la dispersion et la position d’un échantillon.",explain:["La médiane et les quantiles sont robustes aux valeurs extrêmes.","IQR() mesure l’écart interquartile ; range() donne les bornes observées.","Attention : var() et sd() calculent les estimateurs empiriques avec n−1."],code:'set.seed(35)\nx <- c(rnorm(95, 12, 2), 35, 38, 42, 45, 50)\nmean(x)\nmedian(x)\nvar(x)\nsd(x)\nquantile(x, probs = c(0, .25, .5, .75, 1))\nIQR(x)\nrange(x)\nsummary(x)'},
  {title:"Graphiques statistiques",level:"Visualisation",goal:"Représenter une distribution, une relation et des valeurs atypiques.",explain:["hist() représente une variable quantitative par classes.","boxplot() résume médiane, quartiles et valeurs atypiques potentielles.","plot() explore une relation entre deux variables ; abline() ajoute une référence."],code:'set.seed(123)\nx <- rnorm(500, 10, 2)\ny <- 2 * x + rnorm(500, 0, 3)\npar(mfrow = c(1, 3))\nhist(x, col = "#F47735", main = "Distribution", xlab = "x")\nboxplot(x, col = "#D6B66C", main = "Dispersion")\nplot(x, y, pch = 19, col = "#344B78", main = "Relation x-y")\npar(mfrow = c(1, 1))'},
  {title:"Probabilités : les familles d/p/q/r",level:"Probabilités",goal:"Calculer probabilités, fonctions de répartition, quantiles et simulations avec les fonctions R.",explain:["dxxx() donne une masse de probabilité (discret) ou une densité (continu).","pxxx() calcule la fonction de répartition P(X ≤ x).","qxxx() inverse la fonction de répartition ; rxxx() génère un échantillon aléatoire."],code:'# Loi binomiale B(10, 0.3)\ndbinom(3, size = 10, prob = 0.3)\npbinom(3, size = 10, prob = 0.3)\nqbinom(0.95, size = 10, prob = 0.3)\nrbinom(10, size = 10, prob = 0.3)\n\n# Loi normale N(0, 1)\ndnorm(1)\npnorm(1)\nqnorm(0.95)\nrnorm(10)'},
  {title:"Simulation & reproductibilité",level:"Probabilités",goal:"Générer des variables aléatoires et comparer les résultats empiriques aux propriétés théoriques.",explain:["set.seed() fixe l’état du générateur pseudo-aléatoire pour reproduire une expérience.","Les fonctions rxxx() génèrent des échantillons selon une loi choisie.","La loi des grands nombres explique la stabilisation des moyennes empiriques lorsque n augmente."],code:'set.seed(2026)\nN <- c(10, 100, 1000, 10000)\nfor (n in N) {\n  x <- rexp(n, rate = 2)\n  cat("n =", n, "moyenne =", mean(x), "\\n")\n}\n# La moyenne théorique vaut 1 / rate = 0.5'},
  {title:"Monte-Carlo : estimer une intégrale",level:"Approfondissement",goal:"Approcher une intégrale par la moyenne d’une fonction évaluée en points aléatoires.",explain:["Pour U uniforme sur [a,b], l’intégrale vaut (b-a) E[f(U)].","L’estimateur Monte-Carlo est la moyenne des f(U_i), multipliée par la longueur de l’intervalle.","L’erreur-type empirique diminue approximativement comme 1/sqrt(n)."],code:'set.seed(123)\nf <- function(x) exp(-x^2)\na <- 0\nb <- 1\nn <- 100000\nU <- runif(n, min = a, max = b)\nestimation <- (b - a) * mean(f(U))\nerreur_type <- (b - a) * sd(f(U)) / sqrt(n)\nestimation\nerreur_type\n# Référence numérique : integrate(f, a, b)'},
  {title:"Packages & aide intégrée",level:"Autonomie",goal:"Installer, charger et documenter des extensions du langage R.",explain:["install.packages() installe un package depuis un dépôt comme CRAN.","library() charge un package dans la session.","?fonction et help.search() ouvrent la documentation locale."],code:'# À exécuter une seule fois pour installer\ninstall.packages("ggplot2")\n\n# À chaque nouvelle session\nlibrary(ggplot2)\n\n# Documentation\n?mean\nhelp.search("normal distribution")\nexample(hist)'}
,
  {title:"Valeurs manquantes & nettoyage",level:"Intermédiaire",goal:"Repérer et traiter les valeurs manquantes avant une analyse statistique.",explain:["NA représente une valeur manquante ; ce n’est pas la même chose que zéro.","is.na() repère les valeurs manquantes et na.omit() retire les observations incomplètes.","Les fonctions statistiques proposent souvent l’argument na.rm = TRUE pour ignorer les valeurs manquantes."],code:'notes <- c(12, 15, NA, 18, 14, NA)\nis.na(notes)\nsum(is.na(notes))\nmean(notes)\nmean(notes, na.rm = TRUE)\nnotes_nettoyees <- na.omit(notes)\nsummary(notes_nettoyees)'},
  {title:"Chaînes de caractères & dates",level:"Intermédiaire",goal:"Manipuler des textes et convertir des dates pour préparer des données réelles.",explain:["paste() et paste0() assemblent des chaînes de caractères.","nchar() mesure la longueur d’un texte ; substr() extrait une partie d’une chaîne.","as.Date() convertit une chaîne en date et difftime() calcule une durée."],code:'prenoms <- c("Amine", "Sara", "Yassine")\npaste("Étudiant", prenoms)\nnchar(prenoms)\nsubstr(prenoms, 1, 2)\n\ndates <- as.Date(c("2026-11-01", "2026-11-26"))\ndates\ndifftime(dates[2], dates[1], units = "days")'},
  {title:"Famille apply & programmation vectorisée",level:"Approfondissement",goal:"Appliquer une fonction à plusieurs lignes, colonnes ou éléments sans écrire systématiquement des boucles.",explain:["apply() applique une fonction sur les lignes ou colonnes d’une matrice.","lapply() retourne une liste ; sapply() simplifie le résultat lorsque c’est possible.","La vectorisation est souvent plus concise et lisible qu’une boucle explicite."],code:'M <- matrix(1:12, nrow = 3, ncol = 4)\nM\napply(M, 1, mean) # moyenne par ligne\napply(M, 2, sum)  # somme par colonne\n\nlistes <- list(a = 1:5, b = 6:10, c = 11:15)\nlapply(listes, mean)\nsapply(listes, sum)'}
 ];
 const [active,setActive]=useState(0),[done,setDone]=useState([]),[showQuiz,setShowQuiz]=useState(false),[answers,setAnswers]=useState({}),[submitted,setSubmitted]=useState(false),[fullscreen,setFullscreen]=useState(false);
 const quiz=[
  {q:"Quel opérateur est couramment utilisé pour affecter une valeur à un objet en R ?",opts:["==","<-","%>%"],a:1,why:"<- est l’opérateur d’affectation classique en R."},
  {q:"Quelle fonction construit un vecteur à partir de plusieurs valeurs ?",opts:["c()","data.frame()","matrix()"],a:0,why:"c() combine des valeurs dans un vecteur."},
  {q:"Quelle fonction calcule la variance empirique corrigée ?",opts:["mean()","var()","sd()"],a:1,why:"var() utilise le dénominateur n−1."},
  {q:"Quelle structure permet de répéter un bloc un nombre déterminé de fois ?",opts:["if","for","function"],a:1,why:"for parcourt les éléments d’une séquence."},
  {q:"Quelle commande trace un histogramme ?",opts:["hist(x)","summary(x)","length(x)"],a:0,why:"hist(x) représente la distribution sous forme d’histogramme."}
 ];
 const lesson=lessons[active],score=quiz.filter((q,i)=>answers[i]===q.a).length;
 useEffect(()=>{if(!fullscreen)return;const onKey=e=>{if(e.key==="Escape")setFullscreen(false);if(e.key==="ArrowRight")setActive(v=>Math.min(lessons.length-1,v+1));if(e.key==="ArrowLeft")setActive(v=>Math.max(0,v-1));};window.addEventListener("keydown",onKey);return()=>window.removeEventListener("keydown",onKey)},[fullscreen,lessons.length]);
 return <div className={`learn-shell ${fullscreen?"is-fullscreen":""}`}>
  <div className="page-intro learn-page-intro"><div><div className="eyebrow">MODULE 04 · FONDEMENTS DE R</div><h1>Apprendre <em>R.</em></h1><p>Un parcours progressif, du premier objet jusqu’à l’analyse statistique et aux graphiques. Chaque exemple est conçu pour être exécuté dans RStudio.</p></div><div className="learn-view-actions"><a className="download-link" href="/A35_COURS_COMPLET_BASES_R.pdf" target="_blank" rel="noreferrer"><FileText size={15}/> Cours de probabilités (PDF)</a><button className="primary" onClick={()=>setFullscreen(v=>!v)}>{fullscreen?<Minimize2 size={16}/>:<Maximize2 size={16}/>} {fullscreen?"Quitter plein écran":"Mode plein écran"}</button></div></div>
  <section className="learn-overview panel"><div><span className="eyebrow">PARCOURS D’APPRENTISSAGE</span><h2>Construire les bases avant de simuler.</h2><p>Étudie les notions, copie les scripts dans RStudio, puis valide les leçons et teste tes connaissances.</p></div><div className="learn-progress"><b>{done.length} / {lessons.length}</b><span>leçons terminées</span><div className="progress-track"><i style={{width:`${done.length/lessons.length*100}%`}}/></div></div></section>
  <div className="learn-layout"><aside className="learn-nav panel"><div className="eyebrow">CONTENU DU COURS</div>{lessons.map((l,i)=><button key={l.title} className={`learn-nav-item ${active===i&&!showQuiz?"active":""}`} onClick={()=>{setActive(i);setShowQuiz(false)}}><span>{String(i+1).padStart(2,"0")}</span><b>{l.title}</b>{done.includes(i)&&<CircleCheck size={15}/>}</button>)}<button className={`learn-nav-item quiz-nav ${showQuiz?"active":""}`} onClick={()=>setShowQuiz(true)}><span>QZ</span><b>Quiz de validation</b><Target size={15}/></button></aside>
  <div className="learn-main">{!showQuiz?<article className="panel learn-lesson"><div className="learn-lesson-top"><span className="eyebrow">LEÇON {String(active+1).padStart(2,"0")} / {String(lessons.length).padStart(2,"0")}</span><span className="academic-chip">{lesson.level}</span></div><h2>{lesson.title}</h2><div className="objective-box"><Target size={18}/><div><b>Objectif pédagogique</b><p>{lesson.goal}</p></div></div><div className="learn-explanations">{lesson.explain.map((line,i)=><div className="learn-explain" key={i}><span>{String(i+1).padStart(2,"0")}</span><p>{line}</p></div>)}</div><div className="chapter-code-head"><div><b>EXEMPLE DE CODE R</b><small>Copier puis exécuter dans RStudio</small></div><button className="copy-btn" onClick={()=>copy(lesson.code)}>{copied?<Check size={14}/>:<Copy size={14}/>} Copier</button></div><RStudioTeachingConsole code={lesson.code} apiBase={apiBase} copy={copy} copied={copied}/><div className="learn-tip"><Sparkles size={17}/><p><b>Conseil pratique</b><br/>Crée un nouveau script R, colle le code, puis exécute les lignes avec Ctrl + Enter (Windows/Linux) ou Cmd + Enter (macOS).</p></div><div className="chapter-actions"><button className="secondary" disabled={active===0} onClick={()=>setActive(v=>v-1)}>← Précédent</button><button className="copy-btn" onClick={()=>setDone(old=>old.includes(active)?old: [...old,active])}>{done.includes(active)?<Check size={14}/>:<CircleCheck size={14}/>} {done.includes(active)?"Leçon validée":"Marquer comme terminée"}</button><button className="primary" onClick={()=>{setDone(old=>old.includes(active)?old:[...old,active]);if(active<lessons.length-1)setActive(v=>v+1);else setShowQuiz(true)}}>{active===lessons.length-1?"Passer au quiz":"Leçon suivante"} <ArrowRight size={15}/></button></div></article>:<article className="panel learn-quiz"><div className="eyebrow">ÉVALUATION · 5 QUESTIONS</div><h2>Vérifier les acquis</h2><p>Choisis une réponse pour chaque question, puis affiche ta correction.</p>{quiz.map((q,i)=><section className="quiz-question" key={q.q}><b>{String(i+1).padStart(2,"0")} · {q.q}</b><div className="quiz-options">{q.opts.map((opt,j)=><label className={submitted&&j===q.a?"correct-option":""} key={opt}><input type="radio" name={`quiz-${i}`} checked={answers[i]===j} onChange={()=>{setAnswers(old=>({...old,[i]:j}));setSubmitted(false)}}/><span>{opt}</span></label>)}</div>{submitted&&<p className="quiz-feedback"><b>{answers[i]===q.a?"Correct !":"À revoir."}</b> {q.why}</p>}</section>)}<div className="chapter-actions"><button className="secondary" onClick={()=>{setAnswers({});setSubmitted(false)}}>Réinitialiser</button><button className="primary" onClick={()=>setSubmitted(true)}>Corriger le quiz <ArrowRight size={15}/></button></div>{submitted&&<div className="quiz-score"><b>{score} / {quiz.length}</b><span>{score>=4?"Très bien ! Les bases sont acquises.":"Reprends les leçons indiquées et réessaie."}</span></div>}</article>}</div></div>
  <section className="panel learn-reference"><div className="eyebrow">MÉMO DES FONCTIONS</div><h2>Les commandes essentielles à retenir</h2><div className="function-list">{[["class(x)","Type d’un objet"],["length(x)","Nombre d’éléments"],["str(x)","Structure d’un objet"],["mean(x)","Moyenne empirique"],["var(x) / sd(x)","Variance et écart-type"],["summary(x)","Résumé statistique"],["hist(x)","Histogramme"],["set.seed(123)","Reproductibilité d’une simulation"]].map(x=><div key={x[0]}><code>{x[0]}</code><span>{x[1]}</span></div>)}</div><a className="download-link" href="/apprendre_R_fondamentaux.R" download><Download size={15}/> Télécharger le script complet des leçons</a><a className="download-link gold-link" href="/A35_COURS_COMPLET_BASES_R.pdf" target="_blank" rel="noreferrer"><FileText size={15}/> Télécharger le cours de probabilités et simulation</a></section>
 </div>; 
}



function PracticalWork({copy,copied}){
 const practicals = TP_DATA;
 const [active,setActive]=useState(0),[done,setDone]=useState([]),[answers,setAnswers]=useState({}),[checked,setChecked]=useState(false),[showTasks,setShowTasks]=useState(true);
 const tp=practicals[active];
 const score=tp.questions.reduce((acc,q,i)=>acc+(answers[`${active}-${i}`]||"").trim().toLowerCase()===q[1].toLowerCase()?1:0,0);
 const scriptAll=practicals.map(t=>t.code).join("\n\n\n");
 return <>
  <div className="page-intro"><div className="eyebrow">MODULE 06 · MISE EN PRATIQUE</div><h1>Travaux <em>pratiques.</em></h1><p>Six TP officiels : prise en main de R, lois de probabilité, estimation statistique, Monte-Carlo, marche aléatoire et scénario météorologique. Les énoncés PDF fournis sont conservés.</p></div>
  <section className="tp-overview panel"><div><span className="eyebrow">OBJECTIF PÉDAGOGIQUE</span><h2>Expérimenter, mesurer, interpréter.</h2><p>Chaque TP présente un objectif, une liste de tâches, un script R complet et des questions d’interprétation. Réalise les calculs dans RStudio, puis utilise les questions pour vérifier ta compréhension.</p></div><div className="tp-overview-stats"><b>{String(practicals.length).padStart(2,"0")} <small>TP guidés</small></b><b>R <small>Scripts exécutables</small></b><b>01 <small>Progression locale</small></b></div></section>
  <section className="panel tp-pdf-library"><div><div className="eyebrow">SUPPORTS À EMPORTER</div><h2>Les six TP en PDF</h2><p>Des consignes détaillées, scripts de référence, questions d’analyse et livrables attendus pour travailler à domicile.</p></div><div className="tp-pdf-grid">{practicals.map((item,i)=><a key={item.id} href={`/TP${i+1}.pdf`} target="_blank" rel="noreferrer"><FileText size={17}/><b>{item.id}</b><span>{item.title}</span><small>{item.duration} · Ouvrir le PDF</small></a>)}</div></section>
  <section className="panel tp-correction-banner"><div><div className="eyebrow">DOCUMENT DE RÉFÉRENCE</div><h2>Corrigé complet des six TP</h2><p>Retrouve les scripts R commentés, les résultats, les graphiques et les réponses aux questions d’analyse dans un seul document.</p></div><a className="download-link gold-link" href="/CORRIGE_TP_R_PROBA_LAB.pdf" target="_blank" rel="noreferrer"><FileText size={16}/> Ouvrir le corrigé PDF</a></section>
  <div className="tp-layout">
   <aside className="panel tp-sidebar"><div className="eyebrow">PARCOURS DES TP</div>{practicals.map((t,i)=><button key={t.id} className={`tp-nav-item ${active===i?"active":""}`} onClick={()=>{setActive(i);setChecked(false)}}><span>{t.id}</span><b>{t.title}</b><small>{t.duration}</small>{done.includes(i)&&<CircleCheck size={15}/>}</button>)}<div className="tp-progress"><span>{done.length}/{practicals.length} réalisés</span><div><i style={{width:`${done.length/practicals.length*100}%`}}/></div></div><a className="download-link tp-download-all" href="/TP_A35_PROBA_LAB_COMPLET.R" download><Download size={14}/> Tous les scripts R</a></aside>
   <article className="panel tp-content">
    <div className="tp-title-row"><div><span className="module-status ready">{tp.level}</span><h2>{tp.id} — {tp.title}</h2><p>{tp.duration} · Travail individuel dans RStudio</p></div><span className="tp-index">{String(active+1).padStart(2,"0")} / {String(practicals.length).padStart(2,"0")}</span></div>
    <div className="objective-box"><Target size={18}/><div><b>Objectif du TP</b><p>{tp.objective}</p></div></div>
    <div className="tp-section-head"><h3>Travail demandé</h3><button className="text-button" onClick={()=>setShowTasks(v=>!v)}>{showTasks?"Masquer":"Afficher"} <ChevronRight size={14}/></button></div>
    {showTasks&&<div className="tp-task-list">{tp.tasks.map((task,i)=><div className="tp-task" key={task[0]}><span>{String(i+1).padStart(2,"0")}</span><div><b>{task[0]}</b><p>{task[1]}</p></div></div>)}</div>}
    <div className="tp-code-heading"><div><b>CODE R — {tp.id}</b><small>Copie le script dans un fichier .R dans RStudio</small></div><button className="copy-btn" onClick={()=>copy(tp.code)}>{copied?<Check size={14}/>:<Copy size={14}/>} {copied?"Copié":"Copier le code"}</button></div>
    <pre className="tp-code">{tp.code}</pre>
    <div className="tp-download-actions"><a className="download-link" href={`/TP0${active+1}_A35_PROBA_LAB.R`} download><Download size={14}/> Script R</a><a className="download-link gold-link" href={`/TP${active+1}.pdf`} target="_blank" rel="noreferrer"><FileText size={14}/> TP détaillé en PDF</a></div>
    <div className="tp-interpretation"><Sparkles size={17}/><div><b>Interprétation attendue</b><p>{tp.interpretation}</p></div></div>
    <section className="tp-questions"><div className="eyebrow">AUTO-ÉVALUATION</div><h3>Vérifier la compréhension</h3><p>Réponds avec tes propres mots. Compare ensuite avec les éléments de correction.</p>{tp.questions.map((q,i)=><label className="tp-question" key={q[0]}><b>{i+1}. {q[0]}</b><textarea rows="2" value={answers[`${active}-${i}`]||""} onChange={e=>{setAnswers(v=>({...v,[`${active}-${i}`]:e.target.value}));setChecked(false)}} placeholder="Ta réponse…"/>{checked&&<small className="tp-answer-key">Éléments attendus : {q[1]}</small>}</label>)}<button className="secondary" onClick={()=>setChecked(true)}><Check size={14}/> Afficher les éléments de correction</button></section>
    <div className="tp-completion"><label><input type="checkbox" checked={done.includes(active)} onChange={e=>setDone(v=>e.target.checked?[...v,active]:v.filter(x=>x!==active))}/> J’ai réalisé ce TP dans RStudio</label><div className="tp-navigation"><button className="secondary" disabled={active===0} onClick={()=>{setActive(v=>v-1);setChecked(false)}}>← Précédent</button><button className="primary" disabled={active===practicals.length-1} onClick={()=>{setActive(v=>v+1);setChecked(false)}}>TP suivant <ArrowRight size={14}/></button></div></div>
   </article>
  </div>
 </>;
}

const learningResources = [
 {id:"r-project",title:"The R Project",category:"Bases de R",type:"Site officiel",level:"Tous niveaux",description:"Découvrir le langage R, son histoire, ses capacités et les ressources du projet.",url:"https://www.r-project.org/",tags:["R","Présentation","Officiel"]},
 {id:"cran",title:"CRAN — Comprehensive R Archive Network",category:"Installation & packages",type:"Référence officielle",level:"Tous niveaux",description:"Télécharger R, rechercher des packages et consulter les archives et ressources officielles.",url:"https://cran.r-project.org/",tags:["Installation","Packages","Téléchargement"]},
 {id:"posit",title:"Posit — RStudio Desktop",category:"Installation & packages",type:"Documentation",level:"Débutant",description:"Retrouver l’environnement RStudio, ses produits et la documentation d’utilisation.",url:"https://posit.co/download/rstudio-desktop/",tags:["RStudio","IDE","Installation"]},
 {id:"manuals",title:"The R Manuals",category:"Documentation",type:"Manuels officiels",level:"Intermédiaire",description:"Manuels du langage R : introduction, installation, import/export et définition du langage.",url:"https://cran.r-project.org/manuals.html",tags:["Référence","Langage R","PDF"]},
 {id:"stats-distributions",title:"Distributions — package stats",category:"Probabilités & statistiques",type:"Référence R",level:"Intermédiaire",description:"Documentation des fonctions de densité, répartition, quantile et génération : d*, p*, q* et r*.",url:"https://stat.ethz.ch/R-manual/R-devel/library/stats/html/Distributions.html",tags:["dnorm","pnorm","qnorm","rnorm"]},
 {id:"r4ds",title:"R for Data Science (2e édition)",category:"Apprendre R",type:"Livre en ligne",level:"Débutant → avancé",description:"Apprendre à importer, transformer, visualiser et communiquer des données avec R.",url:"https://r4ds.hadley.nz/",tags:["Livre","Tidyverse","Data"]},
 {id:"hopr",title:"Hands-On Programming with R",category:"Apprendre R",type:"Livre en ligne",level:"Débutant",description:"Une approche pratique pour apprendre les bases de la programmation avec R.",url:"https://rstudio-education.github.io/hopr/",tags:["Programmation","Exercices","Débutant"]},
 {id:"moderndive",title:"ModernDive — Statistical Inference via Data Science",category:"Probabilités & statistiques",type:"Livre en ligne",level:"Intermédiaire",description:"Relier l’inférence statistique, la simulation et l’analyse de données avec R.",url:"https://moderndive.com/",tags:["Statistique","Simulation","Inférence"]},
 {id:"cheatsheets",title:"Posit Cheatsheets",category:"Documentation",type:"Fiches pratiques",level:"Tous niveaux",description:"Fiches de référence rapides, notamment pour RStudio, ggplot2, dplyr et l’importation de données.",url:"https://rstudio.github.io/cheatsheets/",tags:["Cheatsheets","RStudio","PDF"]},
 {id:"ggplot2",title:"ggplot2 — Documentation",category:"Visualisation",type:"Documentation package",level:"Intermédiaire",description:"Construire des graphiques statistiques en couches à partir de la grammaire des graphiques.",url:"https://ggplot2.tidyverse.org/",tags:["Graphiques","Visualisation","Package"]},
 {id:"r-graph-gallery",title:"The R Graph Gallery",category:"Visualisation",type:"Galerie d’exemples",level:"Tous niveaux",description:"Explorer des exemples de visualisations réalisés avec R et retrouver des idées de graphiques.",url:"https://r-graph-gallery.com/",tags:["Histogramme","Courbes","Exemples"]},
 {id:"monte-carlo",title:"Monte Carlo methods — Statlect",category:"Simulation & Monte-Carlo",type:"Cours en ligne",level:"Intermédiaire",description:"Approfondir les méthodes de Monte-Carlo et leur rôle dans le calcul par simulation.",url:"https://www.statlect.com/asymptotic-theory/Monte-Carlo-method",tags:["Monte-Carlo","Simulation","Estimation"]},
];

function ResourceLibrary(){
 const categories=["Toutes","Bases de R","Installation & packages","Apprendre R","Documentation","Probabilités & statistiques","Visualisation","Simulation & Monte-Carlo"];
 const [query,setQuery]=useState("");
 const [category,setCategory]=useState("Toutes");
 const [saved,setSaved]=useState([]);
 const [savedOnly,setSavedOnly]=useState(false);
 const filtered=useMemo(()=>learningResources.filter(r=>{
  const q=query.trim().toLowerCase();
  const matchesQuery=!q||[r.title,r.description,r.category,r.type,r.level,...r.tags].join(" ").toLowerCase().includes(q);
  return matchesQuery&&(category==="Toutes"||r.category===category)&&(!savedOnly||saved.includes(r.id));
 }),[query,category,savedOnly,saved]);
 const toggleSaved=id=>setSaved(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
 return <>
  <div className="page-intro"><div className="eyebrow">MODULE 08 · LEARNING LIBRARY</div><h1>Ressources & <em>documentation.</em></h1><p>Une bibliothèque sélectionnée pour apprendre R, exploiter RStudio, comprendre les lois de probabilité et approfondir la simulation.</p></div>
  <section className="resource-hero panel"><div><div className="eyebrow">BIBLIOTHÈQUE A35</div><h2>Apprendre. Vérifier. Expérimenter.</h2><p>Commence par les bases, consulte la documentation officielle lorsque tu bloques, puis passe aux ressources spécialisées en statistiques et Monte-Carlo.</p></div><div className="resource-count"><b>{learningResources.length.toString().padStart(2,"0")}</b><span>RESSOURCES SÉLECTIONNÉES</span><small>{saved.length} enregistrée{saved.length===1?"":"s"}</small></div></section>
  <section className="resource-toolbar panel">
   <label className="resource-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher un cours, un package, un sujet…" aria-label="Rechercher une ressource"/><kbd>⌕</kbd></label>
   <button className={`resource-saved-toggle ${savedOnly?"active":""}`} onClick={()=>setSavedOnly(v=>!v)}><Bookmark size={15}/>{savedOnly?"Voir toutes":"Mes favoris"} ({saved.length})</button>
  </section>
  <div className="resource-filters" aria-label="Filtrer par catégorie">{categories.map(c=><button key={c} className={category===c?"active":""} onClick={()=>setCategory(c)}>{c}</button>)}</div>
  <div className="resource-results-head"><span>{filtered.length} ressource{filtered.length===1?"":"s"} affichée{filtered.length===1?"":"s"}</span><span>LIENS EXTERNES · SOURCES DE RÉFÉRENCE</span></div>
  {filtered.length>0?<div className="resource-grid">{filtered.map((r,i)=><article className="resource-card resource-card-v2" key={r.id}>
   <div className="resource-card-top"><span className="resource-index">{String(i+1).padStart(2,"0")}</span><span className="resource-type">{r.type}</span><button className={`resource-bookmark ${saved.includes(r.id)?"saved":""}`} onClick={()=>toggleSaved(r.id)} aria-label={saved.includes(r.id)?"Retirer des favoris":"Ajouter aux favoris"} title={saved.includes(r.id)?"Retirer des favoris":"Ajouter aux favoris"}>{saved.includes(r.id)?<BookmarkCheck size={17}/>:<Bookmark size={17}/>}</button></div>
   <span className="resource-category">{r.category}</span><h3>{r.title}</h3><p>{r.description}</p><div className="resource-tags">{r.tags.map(tag=><span key={tag}>{tag}</span>)}</div><div className="resource-card-bottom"><small>{r.level}</small><a href={r.url} target="_blank" rel="noreferrer">Consulter la ressource <ArrowUpRight size={14}/></a></div>
  </article>)}</div>:<div className="panel resource-empty"><BookMarked size={25}/><h3>Aucun résultat</h3><p>Essaie un autre mot-clé ou réinitialise les filtres.</p><button className="secondary" onClick={()=>{setQuery("");setCategory("Toutes");setSavedOnly(false)}}>Réinitialiser les filtres</button></div>}
  <div className="resource-help-grid"><article className="panel"><div className="eyebrow">CONSEIL DE MÉTHODE</div><h3>Comment utiliser cette bibliothèque ?</h3><ol><li>Commence par une ressource adaptée à ton niveau.</li><li>Reproduis les exemples dans RStudio.</li><li>Modifie les paramètres et observe les résultats.</li><li>Note les fonctions utiles et consulte leur aide avec <code>?nom_fonction</code>.</li></ol></article><article className="panel"><div className="eyebrow">RAPPEL · AIDE INTÉGRÉE</div><h3>La documentation est aussi dans R</h3><p>Quelques commandes utiles à lancer directement dans la console RStudio :</p><pre>{'?rnorm\nhelp("hist")\nhelp.search("simulation")\nexample(rexp)'}</pre></article></div>
  <div className="panel wide resource-about"><div className="eyebrow">À PROPOS DU PROJET</div><h2>A35 PROBA LAB</h2><p>Projet pédagogique réalisé dans le cadre du Master MAIM — Mathématiques Appliquées à l'Intelligence des Machines.</p><div className="team"><div><small>ÉTUDIANTS</small><b>KHARBOUCHE Abdelwakil</b><b>BADI Amine</b></div><div><small>ENCADRANTE</small><b>Dr. AHLLI Hajar</b></div><div><small>SIGNATURE</small><b>Explorer. Expérimenter. Comprendre.</b></div></div></div>
 </>;
}


function QRCodeGenerator(){
  const [url,setUrl]=useState("");
  const [qrData,setQrData]=useState("");
  const [error,setError]=useState("");
  const [copied,setCopied]=useState(false);
  const [busy,setBusy]=useState(false);

  const normalizedUrl=()=>{
    const raw=url.trim();
    if(!raw) throw new Error("Saisissez l’URL publique de votre plateforme.");
    let parsed;
    try { parsed=new URL(raw); } catch { throw new Error("URL invalide. Exemple : https://votre-site.vercel.app"); }
    if(!["http:","https:"].includes(parsed.protocol)) throw new Error("Utilisez une adresse commençant par http:// ou https://.");
    if(parsed.hostname==="localhost" || parsed.hostname==="127.0.0.1") throw new Error("Cette adresse locale ne sera pas accessible aux autres utilisateurs. Collez l’URL publique déployée.");
    return parsed.href;
  };

  useEffect(()=>{
    let active=true;
    setQrData("");
    setError("");
    if(!url.trim()) return ()=>{active=false;};
    let target;
    try { target=new URL(url.trim()); }
    catch { setError("Saisissez une URL complète, par exemple https://votre-site.vercel.app"); return ()=>{active=false;}; }
    if(!["http:","https:"].includes(target.protocol)){setError("Le lien doit commencer par http:// ou https://.");return ()=>{active=false;};}
    if(target.hostname==="localhost" || target.hostname==="127.0.0.1"){setError("URL locale détectée : utilisez l’adresse publique après déploiement.");return ()=>{active=false;};}
    setBusy(true);
    QRCode.toDataURL(target.href,{width:640,margin:3,errorCorrectionLevel:"H",color:{dark:"#171D2B",light:"#FFFFFF"}})
      .then(data=>{if(active)setQrData(data);})
      .catch(()=>{if(active)setError("Impossible de générer le QR-code. Vérifiez l’adresse saisie.");})
      .finally(()=>{if(active)setBusy(false);});
    return ()=>{active=false;};
  },[url]);

  const useCurrentUrl=()=>{
    if(typeof window!=="undefined") setUrl(window.location.href);
  };
  const copyUrl=async()=>{
    try { await navigator.clipboard.writeText(normalizedUrl()); setCopied(true); window.setTimeout(()=>setCopied(false),1600); }
    catch(e){setError(e.message || "Copie impossible dans ce navigateur.");}
  };
  const downloadQr=()=>{
    if(!qrData)return;
    const a=document.createElement("a"); a.href=qrData; a.download="A35-PROBA-LAB-QR-CODE.png"; document.body.appendChild(a); a.click(); a.remove();
  };

  return <>
    <div className="page-intro"><div className="eyebrow">MODULE 09 · ACCESS & SHARING</div><h1>Partager la plateforme par <em>QR-code.</em></h1><p>Générez un QR-code PNG à partir de l’adresse publique d’A35 PROBA LAB. Vos étudiants pourront scanner le code pour accéder directement à la plateforme.</p></div>
    <section className="qr-layout">
      <div className="panel qr-config-panel">
        <div className="eyebrow">CONFIGURATION</div>
        <h2>Adresse de la plateforme</h2>
        <p className="muted">Collez ici le lien final de déploiement (Vercel, Netlify ou votre hébergement).</p>
        <label className="qr-url-label" htmlFor="qr-platform-url">URL publique</label>
        <input id="qr-platform-url" className="qr-url-input" type="url" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://a35-proba-lab.vercel.app" autoComplete="url"/>
        <div className="qr-actions">
          <button className="secondary" onClick={useCurrentUrl}><Globe size={15}/> Utiliser l’adresse actuelle</button>
          <button className="secondary" onClick={()=>{setUrl("");setError("");setQrData("");}}><RefreshCw size={15}/> Réinitialiser</button>
        </div>
        {error&&<div className="qr-error" role="alert">{error}</div>}
        <div className="qr-note"><CircleCheck size={17}/><span><b>Conseil :</b> testez le lien sur un téléphone en navigation privée avant de distribuer le QR-code. Une URL localhost fonctionne uniquement sur votre propre machine.</span></div>
        <div className="qr-specs"><div><b>PNG</b><span>Image haute résolution</span></div><div><b>H</b><span>Correction d’erreur élevée</span></div><div><b>100%</b><span>Génération locale</span></div></div>
      </div>
      <div className="panel qr-preview-panel">
        <div className="qr-preview-heading"><div><div className="eyebrow">APERÇU EN DIRECT</div><h2>Votre QR-code</h2></div><span className={`module-status ${qrData?"ready":"planned"}`}>{qrData?"PRÊT À EXPORTER":"EN ATTENTE"}</span></div>
        <div className="qr-canvas-wrap">
          {qrData?<img src={qrData} alt="QR-code A35 PROBA LAB" className="qr-generated-image"/>:<div className="qr-empty"><QrCode size={58}/><b>Le QR-code apparaîtra ici</b><span>Entrez l’URL publique pour le générer.</span></div>}
        </div>
        {busy&&<p className="qr-generating">Génération du QR-code…</p>}
        {qrData&&<><div className="qr-target" title={url}>{url}</div><div className="qr-export-actions"><button className="primary" onClick={downloadQr}><Download size={16}/> Télécharger PNG</button><button className="secondary" onClick={copyUrl}><Copy size={15}/>{copied?"Lien copié":"Copier le lien"}</button></div></>}
        <p className="qr-caption">A35 PROBA LAB · Explorer. Expérimenter. Comprendre.</p>
      </div>
    </section>
    <section className="panel qr-instructions"><div className="eyebrow">MISE EN PLACE</div><h2>Comment le partager ?</h2><div className="qr-steps"><div><b>01</b><span><strong>Déployer</strong>Publiez le site et récupérez son URL publique.</span></div><div><b>02</b><span><strong>Générer</strong>Collez l’URL ci-dessus et téléchargez le PNG.</span></div><div><b>03</b><span><strong>Diffuser</strong>Ajoutez le QR-code à votre présentation, affiche ou support de TP.</span></div></div></section>
  </>;
}


const probaQuizQuestions = [
 {id:1,topic:"R et RStudio",question:"Quel est le rôle principal de RStudio ?",options:["Un langage de programmation statistique","Un environnement de développement pour travailler avec R","Une base de données de probabilités","Un moteur de recherche de packages"],answer:1,explanation:"RStudio est un environnement de développement (IDE) qui facilite l’écriture et l’exécution des scripts R."},
 {id:2,topic:"Syntaxe R",question:"Quelle instruction crée le vecteur x contenant 2, 4 et 6 ?",options:["x = (2, 4, 6)","x <- c(2, 4, 6)","x <- matrix(2, 4, 6)","vector x: 2, 4, 6"],answer:1,explanation:"La fonction c() combine les valeurs en un vecteur et l’opérateur <- réalise l’affectation."},
 {id:3,topic:"Fonctions d/p/q/r",question:"En R, quelle fonction permet de générer 1 000 observations d’une loi normale ?",options:["dnorm(1000)","pnorm(1000)","qnorm(1000)","rnorm(1000)"],answer:3,explanation:"La famille r* génère des valeurs aléatoires. rnorm(1000) produit 1 000 observations normales."},
 {id:4,topic:"Probabilités",question:"Pour X suivant une loi de Bernoulli de paramètre p, quelle est son espérance ?",options:["p","1 − p","p(1 − p)","p²"],answer:0,explanation:"Une variable de Bernoulli vaut 1 avec probabilité p et 0 avec probabilité 1−p ; son espérance vaut p."},
 {id:5,topic:"Loi binomiale",question:"Si X suit B(n, p), quelle expression donne sa variance ?",options:["np","np(1 − p)","n²p","p(1 − p)"],answer:1,explanation:"La variance d’une loi binomiale B(n,p) est np(1−p)."},
 {id:6,topic:"Statistiques",question:"Dans R, quelle fonction calcule la variance empirique avec le dénominateur n−1 ?",options:["mean(x)","sd(x)","var(x)","summary(x)"],answer:2,explanation:"var(x) calcule la variance empirique avec la correction de Bessel, donc un dénominateur n−1."},
 {id:7,topic:"Simulation",question:"Pourquoi compare-t-on une moyenne empirique à l’espérance théorique ?",options:["Pour vérifier que les deux valeurs sont toujours identiques","Pour étudier l’écart dû à l’échantillonnage et la convergence","Pour remplacer la loi théorique","Pour supprimer l’aléatoire"],answer:1,explanation:"La moyenne empirique varie d’un échantillon à l’autre. La comparaison illustre notamment la convergence vers l’espérance sous les conditions usuelles."},
 {id:8,topic:"Monte-Carlo",question:"Quel est le principe général d’une méthode de Monte-Carlo ?",options:["Remplacer tout calcul par une dérivée","Utiliser des échantillons aléatoires pour approximer une quantité","Éviter toute répétition d’expérience","Calculer uniquement des intégrales exactes"],answer:1,explanation:"Les méthodes de Monte-Carlo exploitent des simulations aléatoires et des moyennes empiriques pour approximer des quantités."},
 {id:9,topic:"Monte-Carlo",question:"À quoi sert l’échantillonnage par importance (importance sampling) ?",options:["À échantillonner selon une loi adaptée et pondérer les contributions","À supprimer le besoin d’une variable aléatoire","À rendre tous les tirages équiprobables","À calculer uniquement une médiane"],answer:0,explanation:"L’importance sampling choisit une loi de proposition adaptée puis corrige les contributions par des poids afin d’estimer la quantité visée."},
 {id:10,topic:"Interprétation",question:"Dans une simulation, que représente le RMSE ?",options:["La moyenne des paramètres d’entrée","La racine de l’erreur quadratique moyenne","Le nombre de répétitions","La variance théorique de la loi"],answer:1,explanation:"Le RMSE est la racine carrée de la moyenne des erreurs au carré ; il combine les effets du biais et de la dispersion."}
];

function KnowledgeQuiz(){
 const [answers,setAnswers]=useState({});
 const [submitted,setSubmitted]=useState(false);
 const [showAll,setShowAll]=useState(false);
 const score=probaQuizQuestions.reduce((sum,q)=>sum+(answers[q.id]===q.answer?1:0),0);
 const answered=Object.keys(answers).length;
 const reset=()=>{setAnswers({});setSubmitted(false);setShowAll(false);};
 return <>
  <div className="page-intro"><div className="eyebrow">MODULE 10 · AUTO-ÉVALUATION</div><h1>Teste tes <em>connaissances.</em></h1><p>Un quiz de révision sur R, les lois de probabilité, les simulations et les méthodes de Monte-Carlo.</p></div>
  <div className="quiz-overview panel">
   <div><div className="eyebrow">A35 · ÉVALUATION DES CONNAISSANCES</div><h2>Quiz général · Master MAIM</h2><p>10 questions · Une seule bonne réponse par question · Correction expliquée</p></div>
   <div className="quiz-progress-wrap"><div className="quiz-progress-label"><span>Progression</span><b>{answered}/10</b></div><div className="quiz-progress"><span style={{width:`${answered*10}%`}}/></div></div>
  </div>
  {submitted&&<div className="quiz-score-panel panel"><div className="quiz-score-icon"><Trophy size={25}/></div><div><div className="eyebrow">RÉSULTAT FINAL</div><h2>{score}/10 — {score>=8?"Excellent travail !":score>=5?"Bon début, continue !":"Continue à t’entraîner !"}</h2><p>{Math.round(score*10)} % de bonnes réponses. Consulte les explications pour consolider les notions.</p></div><button className="secondary" onClick={reset}><RefreshCw size={15}/> Recommencer</button></div>}
  <div className="quiz-question-list">
   {probaQuizQuestions.map((q,i)=>{
    const chosen=answers[q.id]; const correct=chosen===q.answer;
    return <article className={`panel quiz-question ${submitted?(correct?"quiz-correct":"quiz-wrong"):""}`} key={q.id}>
     <div className="quiz-question-head"><span className="quiz-number">QUESTION {String(i+1).padStart(2,"0")}</span><span className="quiz-topic">{q.topic}</span></div>
     <h3>{q.question}</h3>
     <div className="quiz-options">{q.options.map((option,j)=><button key={j} disabled={submitted} onClick={()=>setAnswers(old=>({...old,[q.id]:j}))} className={`quiz-option ${chosen===j?"selected":""} ${submitted&&j===q.answer?"is-answer":""} ${submitted&&chosen===j&&j!==q.answer?"is-incorrect":""}`}><span className="quiz-option-letter">{String.fromCharCode(65+j)}</span><span>{option}</span>{submitted&&j===q.answer&&<Check size={17}/>}</button>)}</div>
     {submitted&&<div className={`quiz-feedback ${correct?"good":"review"}`}><b>{correct?"Bonne réponse":"À revoir"}</b><p>{q.explanation}</p></div>}
    </article>;
   })}
  </div>
  <div className="quiz-submit-row"><span>{submitted?`Score : ${score} / 10`:`${10-answered} question(s) restante(s)`}</span><div>{!submitted?<button className="primary" disabled={answered!==10} onClick={()=>setSubmitted(true)}>Valider mes réponses <ArrowRight size={16}/></button>:<button className="secondary" onClick={reset}><RefreshCw size={15}/> Refaire le quiz</button>}</div></div>
  {!submitted&&answered<10&&<p className="quiz-helper">Réponds aux 10 questions pour afficher ton score et les explications.</p>}
 </>;
}



function WifiDisplayGuide(){
 const [tvMessage,setTvMessage]=useState("Le mode plein écran est prêt pour un affichage TV.");
 const activateTv=async()=>{try{if(!document.fullscreenElement&&document.documentElement.requestFullscreen){await document.documentElement.requestFullscreen();setTvMessage("Affichage plein écran activé. Utilise Échap pour quitter.");}else if(document.fullscreenElement){await document.exitFullscreen();setTvMessage("Affichage normal rétabli.");}}catch{setTvMessage("Le navigateur a bloqué le plein écran. Appuie sur Formule 11 pour l’activer.");}};
 return <><div className="page-intro"><div className="eyebrow">MODULE 10 · PRÉSENTATION ET CONNEXION</div><h1>Connexion Wi-Fi <em>& écran TV.</em></h1><p>Afficher A35 PROBA LAB sur un téléviseur ou vidéoprojecteur sans fil, et permettre aux étudiants d’ouvrir la plateforme sur leurs téléphones.</p></div>
 <section className="panel wifi-hero"><div className="wifi-hero-icon"><Wifi size={30}/></div><div><div className="eyebrow">SALLE DE COURS · MODE SANS FIL</div><h2>Un même réseau, plusieurs écrans.</h2><p>Connecte l’ordinateur et le téléviseur au même réseau Wi-Fi, puis utilise la fonction de projection de Windows ou la fonction de partage d’écran du téléviseur.</p><button className="primary tv-fullscreen-button" onClick={activateTv}><Maximize2 size={16}/> Mode affichage TV</button><small className="tv-mode-message">{tvMessage}</small></div></section>
 <div className="wifi-steps-grid"><article className="panel"><span>01</span><Tv/><h3>Connecter la TV</h3><p>Sur la TV, active Screen Mirroring, Miracast, Wireless Display ou la fonction équivalente du fabricant. Le nom dépend du modèle.</p></article><article className="panel"><span>02</span><Wifi/><h3>Même réseau Wi-Fi</h3><p>Connecte le PC et la TV au même réseau Wi-Fi. Certains réseaux universitaires isolent les appareils : dans ce cas, utilise un réseau autorisé ou un câble HDMI.</p></article><article className="panel"><span>03</span><Maximize2/><h3>Projeter depuis Windows</h3><p>Appuie sur Win + K, sélectionne le téléviseur compatible, puis choisis Dupliquer ou Étendre avec Win + P.</p></article><article className="panel"><span>04</span><QrCode/><h3>Partager aux étudiants</h3><p>Déploie le site sur Vercel et affiche son QR-code. Les étudiants peuvent l’ouvrir depuis leur téléphone via Internet, sans être sur le même Wi-Fi que ton PC.</p></article></div>
 <section className="panel wifi-compat"><div className="eyebrow">COMPATIBILITÉ & DÉPANNAGE</div><h2>Préparer la salle avant le cours</h2><div className="wifi-checklist"><p><b>Miracast / Wireless Display :</b> fonctionne si le PC et le téléviseur le prennent en charge. Le simple fait d’être sur le même Wi-Fi ne garantit pas la compatibilité.</p><p><b>Chromecast / Google Cast :</b> utilise l’option Cast du navigateur Chrome ou l’application compatible, selon la TV ou le dongle.</p><p><b>Apple TV / AirPlay :</b> utilise AirPlay depuis un appareil Apple compatible ; sur Windows, prévoir une solution prise en charge par le matériel.</p><p><b>Solution de secours :</b> HDMI reste la méthode la plus fiable si le réseau de l’établissement bloque la découverte des appareils.</p><p><b>Mode présentation :</b> active le plein écran du navigateur avec Formule 11, puis lance le Mode présentation A35 pour masquer la navigation.</p></div><div className="wifi-warning"><Wifi size={18}/><p><b>Limite technique :</b> un site web ne peut pas activer le Wi-Fi de l’ordinateur, rejoindre un réseau protégé ni forcer une connexion TV. Ces actions restent sous le contrôle de Windows, du téléviseur et de l’utilisateur.</p></div></section>
 <section className="panel wifi-local"><div className="eyebrow">POUR UN TEST LOCAL EN SALLE</div><h2>Ouvrir le site depuis plusieurs appareils</h2><p>Si le site tourne seulement sur ton PC avec Vite, lance-le avec l’option réseau et partage l’adresse locale affichée par Vite. Le PC et les téléphones doivent être sur le même Wi-Fi, et le pare-feu Windows doit autoriser le serveur.</p><pre>npm run dev -- --host 0.0.0.0</pre><p>Pour une présentation réelle, privilégie l’URL publique Vercel : elle évite les problèmes d’adresse locale et de pare-feu.</p></section></>;
}


const dashboardLawDefaults={binomial:{size:10,prob:.3},poisson:{lambda:4},geometric:{prob:.3},negative_binomial:{size:3,prob:.4},hypergeometric:{m:20,n_fail:30,k:10},normal:{mu:0,sigma:1},uniform:{a:0,b:1},exponential:{rate:1},gamma:{shape:2,rate:1},beta:{shape1:2,shape2:5},chisquare:{df:4},student:{df:5},fisher:{df1:5,df2:10},lognormal:{meanlog:0,sdlog:.5},weibull:{shape:1.5,scale:1},cauchy:{location:0,scale:1},logistic:{location:0,scale:1}};
function dLogGamma(z){const c=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.507343278686905,-.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7];if(z<.5)return Math.log(Math.PI)-Math.log(Math.sin(Math.PI*z))-dLogGamma(1-z);z-=1;let x=.9999999999998099;c.forEach((v,i)=>x+=v/(z+i+1));const t=z+c.length-.5;return .5*Math.log(2*Math.PI)+(z+.5)*Math.log(t)-t+Math.log(x)}
function dChoose(n,k){return k<0||k>n?0:Math.exp(dLogGamma(n+1)-dLogGamma(k+1)-dLogGamma(n-k+1))}
function dashboardMass(id,p,k){if(id==='binomial')return dChoose(p.size,k)*p.prob**k*(1-p.prob)**(p.size-k);if(id==='poisson')return Math.exp(-p.lambda+k*Math.log(p.lambda)-dLogGamma(k+1));if(id==='geometric')return (1-p.prob)**k*p.prob;if(id==='negative_binomial')return Math.exp(dLogGamma(k+p.size)-dLogGamma(k+1)-dLogGamma(p.size)+p.size*Math.log(p.prob)+k*Math.log(1-p.prob));if(id==='hypergeometric')return dChoose(p.m,k)*dChoose(p.n_fail,p.k-k)/dChoose(p.m+p.n_fail,p.k);return 0}
function dashboardDensity(id,p,x){const lg=dLogGamma;if(id==='normal'){const z=(x-p.mu)/p.sigma;return Math.exp(-z*z/2)/(p.sigma*Math.sqrt(2*Math.PI))}if(id==='uniform')return x>=p.a&&x<=p.b?1/(p.b-p.a):0;if(id==='exponential')return x>=0?p.rate*Math.exp(-p.rate*x):0;if(id==='gamma')return x>0?Math.exp(p.shape*Math.log(p.rate)+(p.shape-1)*Math.log(x)-p.rate*x-lg(p.shape)):0;if(id==='beta')return x>0&&x<1?Math.exp((p.shape1-1)*Math.log(x)+(p.shape2-1)*Math.log(1-x)+lg(p.shape1+p.shape2)-lg(p.shape1)-lg(p.shape2)):0;if(id==='chisquare')return x>0?Math.exp((p.df/2-1)*Math.log(x)-x/2-(p.df/2)*Math.log(2)-lg(p.df/2)):0;if(id==='student')return Math.exp(lg((p.df+1)/2)-lg(p.df/2))/Math.sqrt(p.df*Math.PI)*(1+x*x/p.df)**(-(p.df+1)/2);if(id==='fisher'){const a=p.df1/2,b=p.df2/2;return x>0?Math.exp(a*Math.log(p.df1/p.df2)+(a-1)*Math.log(x)-(a+b)*Math.log(1+p.df1*x/p.df2)+lg(a+b)-lg(a)-lg(b)):0}if(id==='lognormal')return x>0?Math.exp(-Math.pow(Math.log(x)-p.meanlog,2)/(2*p.sdlog**2))/(x*p.sdlog*Math.sqrt(2*Math.PI)):0;if(id==='weibull')return x>0?p.shape/p.scale*(x/p.scale)**(p.shape-1)*Math.exp(-Math.pow(x/p.scale,p.shape)):0;if(id==='cauchy')return 1/(Math.PI*p.scale*(1+((x-p.location)/p.scale)**2));if(id==='logistic'){const z=Math.exp(-(x-p.location)/p.scale);return z/(p.scale*(1+z)**2)}return 0}
function DistributionDashboard({onOpenLab}){const [law,setLaw]=useState('normal');const p=dashboardLawDefaults[law],meta=distributions.find(d=>d.id===law),discrete=['binomial','poisson','geometric','negative_binomial','hypergeometric'].includes(law);const data=useMemo(()=>{if(discrete){let lo=0,hi=18;if(law==='binomial')hi=Math.min(p.size,30);if(law==='poisson')hi=Math.max(12,Math.ceil(p.lambda+4*Math.sqrt(p.lambda)));if(law==='negative_binomial')hi=Math.max(15,Math.ceil(p.size*(1-p.prob)/p.prob+4*Math.sqrt(p.size*(1-p.prob)/p.prob**2)));if(law==='hypergeometric'){lo=Math.max(0,p.k-p.n_fail);hi=Math.min(p.k,p.m)}return Array.from({length:Math.max(1,Math.min(40,hi-lo+1))},(_,i)=>({x:String(lo+i),density:dashboardMass(law,p,lo+i)}))}let lo=-4,hi=4;if(law==='normal'){lo=p.mu-4*p.sigma;hi=p.mu+4*p.sigma}if(law==='uniform'){lo=p.a-.2*(p.b-p.a);hi=p.b+.2*(p.b-p.a)}if(['exponential','gamma','chisquare','fisher','lognormal','weibull'].includes(law)){lo=0;hi=law==='exponential'?6/p.rate:law==='gamma'?p.shape/p.rate+5*Math.sqrt(p.shape)/p.rate:law==='chisquare'?p.df+5*Math.sqrt(2*p.df):law==='fisher'?5:law==='lognormal'?Math.exp(p.meanlog+3*p.sdlog):p.scale*3}if(law==='beta'){lo=0;hi=1}if(law==='student'){lo=-5;hi=5}if(['cauchy','logistic'].includes(law)){lo=p.location-6*p.scale;hi=p.location+6*p.scale}return Array.from({length:81},(_,i)=>{const x=lo+(hi-lo)*i/80;return{x:Number(x.toFixed(3)),density:dashboardDensity(law,p,x)}})},[law]);let moments=meta.theory;if(law==='normal')moments=`E(X) = ${p.mu} · Var(X) = ${p.sigma**2}`;if(law==='uniform')moments=`E(X) = ${((p.a+p.b)/2).toFixed(2)} · Var(X) = ${((p.b-p.a)**2/12).toFixed(3)}`;if(law==='exponential')moments=`E(X) = ${(1/p.rate).toFixed(2)} · Var(X) = ${(1/p.rate**2).toFixed(2)}`;if(law==='poisson')moments=`E(X) = Var(X) = ${p.lambda}`;if(law==='binomial')moments=`E(X) = ${(p.size*p.prob).toFixed(2)} · Var(X) = ${(p.size*p.prob*(1-p.prob)).toFixed(2)}`;if(law==='cauchy')moments='Espérance et variance non définies';return <section className="panel dashboard-law-explorer"><div className="dashboard-law-heading"><div><div className="eyebrow">EXPLORATEUR DES 17 LOIS</div><h2>Une loi, une forme, une interprétation.</h2><p>La représentation s’adapte à la distribution sélectionnée.</p></div><button className="secondary" onClick={()=>onOpenLab(law)}>Ouvrir le laboratoire <ArrowRight size={15}/></button></div><div className="dashboard-law-controls"><label className="field-label">Distribution étudiée<select value={law} onChange={e=>setLaw(e.target.value)}>{['Lois discrètes','Lois continues'].map(g=><optgroup key={g} label={g}>{distributions.filter(d=>d.group===g).map(d=><option key={d.id} value={d.id}>{d.name} · {d.symbol}</option>)}</optgroup>)}</select></label><div className="dashboard-law-description"><b>{meta.name} · {meta.symbol}</b><span>{meta.desc}</span></div></div><div className="dashboard-law-chart"><ResponsiveContainer width="100%" height="100%">{discrete?<BarChart data={data}><CartesianGrid stroke="#E5EAF0" strokeDasharray="3 3"/><XAxis dataKey="x"/><YAxis/><Tooltip/><Bar dataKey="density" fill="#F47735" name="Probabilité"/></BarChart>:<AreaChart data={data}><CartesianGrid stroke="#E5EAF0" strokeDasharray="3 3"/><XAxis dataKey="x"/><YAxis/><Tooltip/><Area dataKey="density" stroke="#F47735" fill="#F47735" fillOpacity={.16} name="Densité"/></AreaChart>}</ResponsiveContainer></div><div className="dashboard-law-footer"><span>{discrete?'Fonction de masse':'Densité théorique'}</span><b>{moments}</b><code>{meta.r}</code></div></section>}

function App(){
 const [page,setPage]=useState("overview"),[mobile,setMobile]=useState(false);
 useEffect(()=>{window.scrollTo({top:0,left:0,behavior:"instant"});},[page]);
 const [presentationMode,setPresentationMode]=useState(false);
 const [projectorWindow,setProjectorWindow]=useState(null);
 const isProjectorWindow=new URLSearchParams(window.location.search).get("presenter")==="1";
 const [fontScale,setFontScale]=useState(1.15);
 const changeFontScale=(delta)=>setFontScale(v=>Math.max(1,Math.min(1.5,Math.round((v+delta)*100)/100)));
 const [dashTick,setDashTick]=useState(0);
 const presenterIndex=GUIDED_PRESENTATION_ORDER.indexOf(page);
 const sendProjectorState=(nextPage=page)=>{try{const channel=new BroadcastChannel("a35-proba-lab-projector");channel.postMessage({type:"NAVIGATE",page:nextPage,fontScale});channel.close()}catch{}};
 const openProjectorWindow=()=>{
   const url=new URL(window.location.href);url.searchParams.set("presenter","1");
   const win=window.open(url.toString(),"A35_PROBA_LAB_PROJECTOR","popup=yes,width=1440,height=900");
   if(!win){alert("Autorisez les fenêtres pop-up pour ouvrir l'écran projection.");return;}
   setProjectorWindow(win);sendProjectorState(page);
 };
 useEffect(()=>{
   if(!isProjectorWindow)return;
   setPresentationMode(true);
   const channel=new BroadcastChannel("a35-proba-lab-projector");
   channel.onmessage=(event)=>{
     if(event.data?.type==="NAVIGATE" && NAV.some(item=>item[0]===event.data.page)){
       setPage(event.data.page);
       if(Number.isFinite(event.data.fontScale))setFontScale(event.data.fontScale);
       window.scrollTo({top:0,behavior:"instant"});
     }
     if(event.data?.type==="CLOSE")window.close();
   };
   return()=>channel.close();
 },[isProjectorWindow]);
 useEffect(()=>{if(!isProjectorWindow)sendProjectorState(page)},[page,fontScale,isProjectorWindow]);
 const goPresenterStep=(delta)=>{
   const current=presenterIndex<0?0:presenterIndex;
   const next=Math.max(0,Math.min(GUIDED_PRESENTATION_ORDER.length-1,current+delta));
   setPage(GUIDED_PRESENTATION_ORDER[next]);
   window.scrollTo({top:0,behavior:"smooth"});
 };
 const startGuidedPresentation=()=>{
   setPage("presentation");
   setPresentationMode(true);
   if(!document.fullscreenElement && document.documentElement.requestFullscreen){
     document.documentElement.requestFullscreen().catch(()=>{});
   }
 };
 useEffect(()=>{
   if(!presentationMode || isProjectorWindow)return;
   const onKeyDown=(event)=>{
     const target=event.target;
     const typing=target instanceof HTMLElement && (target.isContentEditable || ["INPUT","TEXTAREA","SELECT"].includes(target.tagName));
     if(typing)return;
     if(event.key==="ArrowRight") { event.preventDefault(); goPresenterStep(1); }
     if(event.key.toLowerCase()==="f") { event.preventDefault(); togglePresentation(); }
     if(event.key==="ArrowLeft") { event.preventDefault(); goPresenterStep(-1); }
     if(event.key==="Escape") {
       setPresentationMode(false);
       if(document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(()=>{});
     }
   };
   window.addEventListener("keydown",onKeyDown);
   return ()=>window.removeEventListener("keydown",onKeyDown);
 },[presentationMode,page,isProjectorWindow]);
 const dashSeries=useMemo(()=>Array.from({length:24},(_,i)=>{
   const t=i+dashTick*.7, center=11.5+Math.sin(dashTick*.32)*2;
   const observed=Math.exp(-Math.pow((i-center)/4.2,2)/2)+.08*Math.sin(t*.8)+.035*Math.cos(t*1.7);
   return {step:i+1,observed:Math.max(.015,observed),theory:Math.exp(-Math.pow((i-11.5)/4.2,2)/2)};
 }),[dashTick]);
 useEffect(()=>{const timer=window.setInterval(()=>setDashTick(v=>v+1),2200);return()=>window.clearInterval(timer)},[]);
 const togglePresentation=()=>{
   if(presentationMode){
     setPresentationMode(false);
     if(document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(()=>{});
   }else{
     setPresentationMode(true);
     if(!document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(()=>{});
   }
 };
 const [dist,setDist]=useState("binomial"),[n,setN]=useState(5000),[params,setParams]=useState({mu:0,sigma:1,a:0,b:1,prob:.3,size:10,lambda:4,rate:1,shape:2,shape1:2,shape2:5,df:5,df1:5,df2:10,meanlog:0,sdlog:.5,scale:1,location:0,m:20,n_fail:30,k:10});
 const [result,setResult]=useState(null),[probA,setProbA]=useState(0),[probB,setProbB]=useState(1),[probResult,setProbResult]=useState(null),[probError,setProbError]=useState(""),[piN,setPiN]=useState(20000),[piResult,setPiResult]=useState(null),[copied,setCopied]=useState(false);
 const [sugarN,setSugarN]=useState(10000),[sugarThreshold,setSugarThreshold]=useState(490),[sugarSim,setSugarSim]=useState(null);
 const [batteryN,setBatteryN]=useState(10000),[batteryThreshold,setBatteryThreshold]=useState(1500),[batterySim,setBatterySim]=useState(null);
 const selected=distributions.find(d=>d.id===dist);
 const [apiStatus,setApiStatus]=useState("unknown"),[apiError,setApiError]=useState("");
 // Production never falls back to localhost: the R API is an optional, separately hosted service.
 const configuredApiUrl=import.meta.env.VITE_R_API_URL || (import.meta.env.DEV ? "http://localhost:8000" : "");
 const apiBase=configuredApiUrl.replace(/\/$/,"");
 const run=async()=>{try{
  setApiError("");
  if(!apiBase) throw new Error("API R non configurée. Les simulations du laboratoire nécessitent l’URL publique du backend R (VITE_R_API_URL). Les autres modules restent disponibles.");
  const response=await fetch(`${apiBase}/api/simulate`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({distribution:dist,n:Math.max(100,Math.min(100000,Number(n)||1000)),params})});
  const payload=await response.json();
  if(!response.ok)throw new Error(payload.error||"Erreur du moteur R");
  const scalar = value => Array.isArray(value) && value.length === 1 ? value[0] : value;
  const rows = value => Array.isArray(value) ? value.map(row => Object.fromEntries(Object.entries(row || {}).map(([key,val]) => [key, scalar(val)]))) : [];
  const chartData = rows(payload.data);
  const cdfData = rows(payload.cdf);
  if(!chartData.length || !chartData.every(row => Number.isFinite(Number(row.empirical)) && Number.isFinite(Number(row.theoretical)))) throw new Error("Le moteur R a répondu, mais les séries du graphique sont absentes ou mal formées.");
  if(!cdfData.length || !cdfData.every(row => Number.isFinite(Number(row.cdf)))) throw new Error("La fonction de répartition reçue du moteur R est vide ou invalide.");
  setApiStatus("online");
  setResult({mean:scalar(payload.empirical_mean),variance:scalar(payload.empirical_variance),theoreticalMean:scalar(payload.theoretical_mean),theoreticalVariance:scalar(payload.theoretical_variance),data:chartData,cdf:cdfData,note:typeof payload.note === "string" ? payload.note : "",sample:payload.sample_preview,discrete:Boolean(scalar(payload.discrete))});
 }catch(e){setApiStatus("offline");setApiError(`Moteur R indisponible : ${e.message}. Vérifie l’URL publique et la disponibilité du backend R Plumber pour exécuter les 17 lois.`);setResult(null)}};
 const loadRealExample = (kind) => {
  setResult(null); setApiError(""); setProbResult(null); setProbError("");
  if (kind === "sugar") { setDist("normal"); setN(10000); setParams(prev=>({...prev,mu:500,sigma:8})); setProbA(490); setProbB(505); }
  else if (kind === "battery") { setDist("exponential"); setN(10000); setParams(prev=>({...prev,rate:0.001})); setProbA(500); setProbB(1500); }
 };
 const runCaseSimulation = (kind) => {
  const count = kind === "sugar" ? Math.max(100, Math.min(100000, Number(sugarN)||10000)) : Math.max(100, Math.min(100000, Number(batteryN)||10000));
  const threshold = Number(kind === "sugar" ? sugarThreshold : batteryThreshold);
  const values = new Array(count);
  for(let i=0;i<count;i++){
   if(kind === "sugar") values[i] = 500 + 8 * randn();
   else { let u=Math.max(Number.EPSILON,Math.random()); values[i] = -Math.log(u) * 1000; }
  }
  const observed = values.filter(v => kind === "sugar" ? v < threshold : v > threshold).length / count;
  const theoretical = kind === "sugar" ? 0.5 * (1 + erf((threshold-500)/(8*Math.SQRT2))) : Math.exp(-threshold/1000);
  const min = kind === "sugar" ? 460 : 0, max = kind === "sugar" ? 540 : Math.max(5000, Math.ceil(Math.max(...values)/500)*500);
  const bins=Array.from({length:24},()=>0);
  values.forEach(v=>{const ix=Math.max(0,Math.min(23,Math.floor((v-min)/(max-min)*24)));bins[ix]++});
  const peak=Math.max(...bins);
  const output={count,observed,theoretical,mean:values.reduce((a,b)=>a+b,0)/count,bins:bins.map(v=>v/peak),threshold};
  if(kind === "sugar")setSugarSim(output); else setBatterySim(output);
 };
 const code=useMemo(()=>{if(!selected)return"";const assignments=selected.params.map(([key,label])=>`${key} <- ${params[key]}`).join("\n");return `set.seed(123)\nn <- ${n}\n${assignments}\n${selected.r}\n\nmean(x)\nvar(x)\nsd(x)\nsummary(x)\nhist(x, probability = TRUE, col = "orange", main = "${selected.name}")`;},[selected,params,n]);
 const copy=async(text)=>{try{await navigator.clipboard.writeText(text);setCopied(true);setTimeout(()=>setCopied(false),1500)}catch{alert("Copiez le code manuellement.")}};
 const runPi=()=>{let inside=0;for(let i=0;i<piN;i++){let x=Math.random(),y=Math.random();if(x*x+y*y<=1)inside++}let est=4*inside/piN;setPiResult({inside,estimate:est,error:Math.abs(Math.PI-est)})};
 const pageTitle=({overview:"Tableau de bord",presentation:"Introduction à R",lab:"Lois de probabilité",montecarlo:"Méthodes de Monte-Carlo",learn:"Cours de R",tp:"Travaux pratiques",resources:"Ressources",quiz:"Évaluation",wifi:"Connexion Wi-Fi et télévision"})[page]||NAV.find(x=>x[0]===page)?.[1]||"A35 PROBA LAB";
 return <div className={`app ${presentationMode?"presentation-mode":""}`} style={{"--a35-font-scale":fontScale}}>
  {!presentationMode&&!isProjectorWindow&&<aside className={`sidebar ${mobile?"open":""}`}>
   <div className="brand a35-brand"><img src="/a35-proba-lab-logo.svg" alt="PROBA LAB — By A35"/></div>
   <div className="side-label">ESPACE D’APPRENTISSAGE</div>
   {NAV.map(([id,label,Icon])=><button key={id} className={`navitem ${page===id?"active":""}`} onClick={()=>{setPage(id);setMobile(false)}}><Icon size={17}/><span>{label}</span>{page===id&&<ChevronRight size={15}/>}</button>)}
   <div className="side-bottom"><div className="status-dot"/> <span>Environnement pédagogique interactif</span></div>
  </aside>}
  <main className="main">
   {!presentationMode&&!isProjectorWindow&&<header className="topbar"><button className="mobile-menu" onClick={()=>setMobile(!mobile)}><Menu/></button><div className="breadcrumb">A35 <span>/</span> {pageTitle}</div><div className="topbar-institution-mark" aria-label="Faculté des sciences appliquées de Nador"><img src="/fsan-wordmark-navy.png" alt="Faculté des sciences appliquées de Nador"/></div><div className="top-actions"><span className="lang" aria-label="Langue française"><Globe size={15}/> FR</span><div className="avatar">A35</div><div className="font-size-controls" aria-label="Taille du texte"><button onClick={()=>changeFontScale(-.05)} title="Diminuer le texte">A−</button><span>{Math.round(fontScale*100)}%</span><button onClick={()=>changeFontScale(.05)} title="Agrandir le texte">A+</button></div><button className="presentation-toggle" onClick={openProjectorWindow} title="Ouvrir le site dans une fenêtre projection indépendante"><Tv size={16}/> Écran secondaire</button><button className="presentation-toggle" onClick={togglePresentation} title="Afficher la page en plein écran"><Presentation size={16}/> Mode projection</button></div></header>}
   <div className="content">
    {presentationMode&&<>
      {isProjectorWindow&&<div className="projector-live-label"><span/> A35 PROBA LAB · ÉCRAN DE PRÉSENTATION SYNCHRONISÉ</div>}
      <div className="presentation-tools"><div className="font-size-controls presentation-font-controls" aria-label="Taille du texte"><button onClick={()=>changeFontScale(-.05)} title="Diminuer le texte">A−</button><span>{Math.round(fontScale*100)}%</span><button onClick={()=>changeFontScale(.05)} title="Agrandir le texte">A+</button></div><button className="presentation-exit" onClick={togglePresentation}><Minimize2 size={17}/> Quitter le plein écran <span>Échap</span></button></div>
      <div className="presenter-stepper" role="group" aria-label="Navigation de la présentation">
        <button onClick={()=>goPresenterStep(-1)} disabled={presenterIndex<=0} aria-label="Étape précédente">←</button>
        <span><b>{String(Math.max(0,presenterIndex)+1).padStart(2,"0")}</b> / {String(GUIDED_PRESENTATION_ORDER.length).padStart(2,"0")} · {pageTitle}</span>
        <button onClick={()=>goPresenterStep(1)} disabled={presenterIndex>=GUIDED_PRESENTATION_ORDER.length-1} aria-label="Étape suivante">→</button>
      </div>
    </>}
    {page==="overview"&&<>
      <section className="dashboard-welcome">
       <div className="welcome-copy"><div className="eyebrow"><span/> A35 · MASTER MAIM</div><p className="welcome-kicker">ESPACE D’APPRENTISSAGE</p><h1>Bienvenue dans<br/><em>A35 PROBA LAB.</em></h1><p className="welcome-description">Explore les concepts de R, expérimente les lois de probabilité et construis une intuition solide grâce aux simulations.</p><div className="welcome-actions"><button className="primary" onClick={startGuidedPresentation}><Play size={16}/> Démarrer le parcours</button><button className="secondary" onClick={()=>setPage("lab")}>Ouvrir le laboratoire des probabilités <ArrowUpRight size={15}/></button></div><div className="welcome-meta"><span><CircleCheck size={14}/> Apprentissage pratique</span><span><Sparkles size={14}/> Explorer · Expérimenter · Comprendre</span></div></div>
       <div className="welcome-visual"><div className="visual-topline"><span>PROBABILITÉS / 01</span><span className="visual-live"><i/> ESPACE D’APPRENTISSAGE</span></div><div className="visual-equation">P(A) = <span>n(A)</span><b>/</b>n(Ω)</div><div className="visual-chart dashboard-live-chart">
          <div className="live-chart-heading"><span>ÉVOLUTION DE LA SIMULATION</span><b><i/> ACTUALISATION AUTO</b></div>
          <ResponsiveContainer width="100%" height={190}>
            <ComposedChart data={dashSeries} margin={{top:8,right:8,left:0,bottom:0}}>
              <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 4"/>
              <XAxis dataKey="step" tick={false} axisLine={false} tickLine={false}/>
              <YAxis hide domain={[0,"auto"]}/>
              <Tooltip contentStyle={{background:"#FFFFFF",border:"1px solid #E2E8F0",borderRadius:10,fontSize:12}}/>
              <Area type="monotone" dataKey="observed" stroke="#2563EB" fill="#2563EB" fillOpacity={.12} strokeWidth={2.5} isAnimationActive animationDuration={850} name="Simulation empirique"/>
              <Line type="monotone" dataKey="theory" stroke="#6366Formule 1" strokeWidth={2} dot={false} isAnimationActive animationDuration={850} name="Référence théorique"/>
            </ComposedChart>
          </ResponsiveContainer>
          <div className="chart-axis"><span>Échantillon</span><span>Empirique / théorie</span><span>n = 5 000</span></div>
         </div><div className="visual-bottom"><div><small>FOCUS</small><b>Probabilités et simulation</b></div><div className="visual-symbol">17 lois</div></div></div>
      </section>
      <DistributionDashboard onOpenLab={(law)=>{setDist(law);setPage("lab")}}/>
      <section className="dashboard-present-callout">
        <div><span className="eyebrow">PRÊT POUR LE VIDÉOPROJECTEUR</span><h2>Présenter A35 PROBA LAB en plein écran</h2><p>Masquer la navigation, agrandir les contenus et laisser les graphiques évoluer automatiquement.</p></div>
        <button className="primary" onClick={startGuidedPresentation}><Maximize2 size={17}/> Lancer la présentation</button>
       </section>
       <section className="dashboard-section-head"><div><div className="eyebrow">VOTRE ESPACE DE TRAVAIL</div><h2>Vue d’ensemble</h2><p>Les repères essentiels de ton espace de travail.</p></div><span className="academic-chip"><Target size={14}/> Parcours académique</span></section>
      <section className="dashboard-metrics"><article className="dashboard-metric"><div className="metric-icon orange"><BookOpen size={18}/></div><div><small>PARCOURS STRUCTURÉ</small><b>10 <span>modules</span></b><p>De l’introduction au QR-code</p></div></article><article className="dashboard-metric"><div className="metric-icon gold"><Sigma size={18}/></div><div><small>LABORATOIRE DES PROBABILITÉS</small><b>17 <span>lois</span></b><p>5 discrètes + 12 continues</p></div></article><article className="dashboard-metric"><div className="metric-icon slate"><Activity size={18}/></div><div><small>MONTE-CARLO</small><b>05 <span>méthodes</span></b><p>Estimateurs à comparer</p></div></article><article className="dashboard-metric"><div className="metric-icon soft"><Target size={18}/></div><div><small>OBJECTIF</small><b>Pratique <span>active</span></b><p>Comprendre par l’expérimentation</p></div></article></section>
      <section className="dashboard-modules"><div className="section-head"><div><div className="eyebrow">PARCOURS PÉDAGOGIQUE</div><h2>Le parcours de présentation</h2><p>Un chemin progressif, de l’introduction aux ressources complémentaires.</p></div><span className="module-count">01 — 10</span></div><div className="module-grid">
       {[
        ["01","Tableau de bord","Vue générale et accès rapide","overview",Home,"ready"],
        ["02","Introduction","Présenter le sujet et les objectifs","presentation",GraduationCap,"ready"],
        ["03","QR-code","Partager l’accès à la plateforme","qrcode",QrCode,"ready"],
        ["04","Installation R / RStudio","Préparer l’environnement de travail","installation",Terminal,"ready"],
        ["05","Les bases de R","Apprendre le langage avant les probabilités","learn",Code2,"ready"],
        ["06","Laboratoire des probabilités","Lois, code R et simulations","lab",FlaskConical,"ready"],
        ["07","Méthodes de Monte-Carlo","Méthodes, code R et convergence","montecarlo",Activity,"ready"],
        ["08","Travaux pratiques (TP)","Mettre en pratique les notions","tp",ClipboardList,"ready"],
        ["09","Quiz & évaluation","Vérifier les acquis","quiz",Trophy,"ready"],
        ["10","Ressources","Documentation et liens utiles","resources",BookMarked,"ready"],
       ].map(([num,title,desc,id,Icon,status])=><button className={`module-card ${status==="planned"?"is-planned":""}`} onClick={()=>setPage(id)} key={id}><div className="module-card-top"><span className="module-number">{num}</span><span className={`module-status ${status}`}>{status==="ready"?"DISPONIBLE":"À CONSTRUIRE"}</span></div><div className="module-icon"><Icon size={19}/></div><h3>{title}</h3><p>{desc}</p><span className="module-open">{status==="ready"?"Ouvrir le module":"Voir la prochaine étape"}<ArrowRight size={15}/></span></button>)}
      </div></section>
      <section className="dashboard-bottom-grid"><article className="dashboard-note"><div className="note-icon"><Sparkles size={18}/></div><div><div className="eyebrow">OBJECTIF PÉDAGOGIQUE</div><h3>De la théorie à l’expérience</h3><p>Comprendre une loi, générer un échantillon, calculer les statistiques empiriques puis interpréter les écarts avec la théorie.</p><button className="text-button" onClick={()=>setPage("lab")}>Explorer une simulation <ArrowUpRight size={15}/></button></div></article><article className="dashboard-next"><div className="eyebrow">ÉTAPE SUIVANTE CONSEILLÉE</div><div className="next-row"><div className="next-icon"><BookOpen size={18}/></div><div><small>COMMENCER ICI</small><b>Présentation interactive</b><p>Découvrir les objectifs et le plan du cours.</p></div><button className="icon-action" aria-label="Ouvrir la présentation" onClick={()=>setPage("presentation")}><ArrowRight size={17}/></button></div><div className="next-row"><div className="next-icon gold"><Terminal size={18}/></div><div><small>ENSUITE</small><b>Installer R et RStudio</b><p>Préparer ton environnement de travail.</p></div><button className="icon-action" aria-label="Ouvrir l’installation" onClick={()=>setPage("installation")}><ArrowRight size={17}/></button></div></article></section>
     </>}

    {page==="installation"&&<InstallationGuide copy={copy} copied={copied}/>}
    {page==="learn"&&<LearnR copy={copy} copied={copied} apiBase={apiBase}/> }
    {page==="tp"&&<PracticalWork copy={copy} copied={copied}/>}
    {page==="lab"&&<section className="probability-lesson-intro"><div className="eyebrow">COURS VISUEL · AVANT LES SIMULATIONS</div><h2>Comprendre les lois de probabilité <em>en R.</em></h2><p>Une présentation guidée pour expliquer les fonctions d, p, q et r ainsi que les lois discrètes et continues.</p><InteractivePresentation deck="laws"/><a className="download-link" href="/declaration_lois_R_source.pptx" download><Download size={15}/> Télécharger la présentation originale — Déclaration des lois</a></section>}
    {page==="lab"&&<><div className="page-intro"><div className="eyebrow">MODULE 05 · EXPÉRIMENTATION</div><h1>Laboratoire des <em>probabilités.</em></h1><p>Configure une loi, lance une simulation et compare les résultats empiriques aux valeurs théoriques.</p><div className="r-engine-status"><span className={apiStatus==="online"?"online":"offline"}></span>{apiStatus==="online"?"Moteur R connecté":apiStatus==="offline"?"Moteur R indisponible — vérifier l’API distante":apiBase?"API R configurée · connexion à la première simulation":"Mode hybride · API R distante non configurée"} · 5 lois discrètes + 12 continues</div>{apiError&&<p className="r-api-error">{apiError}</p>}</div><SourceCodePanel title="Lire le code de l’application Shiny" subtitle="On commence par le script fourni : interface, choix des lois, fonctions d/p/r, calculs et serveur. Faites défiler le code et commentez les blocs avant de lancer la simulation." source={probabilityOriginalSource} filename="app(3).R" downloadHref="/app(3).R" copy={copy} copied={copied}/>
 <section className="panel source-explain-panel"><div className="eyebrow">EXPLICATION DU CODE · AVANT LA MANIPULATION</div><h2>Comment lire ce script ?</h2><div className="source-explain-grid"><article><b>01 · Préparer Shiny</b><p><code>library(shiny)</code> charge le package. <code>ui</code> décrit les composants visibles : sélection de loi, paramètres, taille d’échantillon et onglets.</p></article><article><b>02 · Définir les lois</b><p><code>loi_obj</code> regroupe, pour chaque distribution, les fonctions de masse/densité <code>d*</code>, de répartition <code>p*</code> et de génération <code>r*</code>, ainsi que moyenne, variance et support.</p></article><article><b>03 · Calculer et simuler</b><p>Les fonctions R comme <code>dbinom()</code>, <code>pbinom()</code>, <code>rbinom()</code> ou <code>dnorm()</code>, <code>pnorm()</code>, <code>rnorm()</code> calculent les probabilités et génèrent les échantillons selon la loi choisie.</p></article><article><b>04 · Relier interface et calculs</b><p><code>server</code> réagit aux choix de l’utilisateur, calcule les résultats et produit les graphiques. <code>shinyApp(ui, server)</code> lance l’application.</p></article></div><p className="source-teaching-note">Repère pédagogique : les préfixes <code>d</code>, <code>p</code> et <code>r</code> désignent respectivement la densité/masse, la fonction de répartition et la génération aléatoire. Le script original contient aussi les lois géométrique, binomiale négative, hypergéométrique et plusieurs lois continues.</p></section>
 <div className="lab-layout"><div className="panel controls"><div className="control-title"><FlaskConical/><h2>Paramètres de simulation</h2></div><label className="field-label">Distribution<select value={dist} onChange={e=>{setDist(e.target.value);setResult(null);setProbResult(null);setProbError("")}}>{["Lois discrètes","Lois continues"].map(group=><optgroup label={group} key={group}>{distributions.filter(d=>d.group===group).map(d=><option value={d.id} key={d.id}>{d.name} · {d.symbol}</option>)}</optgroup>)}</select></label><div className="dist-description"><b>{selected.symbol}</b><p>{selected.desc}</p><small>{selected.theory}</small></div><label className="field-label">Taille de l'échantillon <strong>{Number(n).toLocaleString("fr-FR")}</strong><input type="range" min="100" max="20000" step="100" value={n} onChange={e=>setN(e.target.value)}/></label>{selected.params.map(([key,label,def,min,max,step])=><label className="field-label" key={key}>{label}<strong>{params[key]}</strong><input type="range" min={min} max={max} step={step} value={params[key]} onChange={e=>setParams({...params,[key]:Number(e.target.value)})}/></label>)}<button className="primary full" onClick={run}><Play size={16}/> Lancer la simulation</button><p className="micro-note">Simulation interactive dans le navigateur pour l'aperçu. Le code R correspondant est fourni ci-dessous pour exécution dans RStudio.</p></div><div className="results">{!result?<div className="empty panel"><div className="empty-icon"><ChartNoAxesCombined/></div><h2>Prêt à expérimenter ?</h2><p>Choisis les paramètres puis lance ta première simulation.</p><button className="secondary" onClick={run}>Lancer avec les paramètres par défaut <ChevronRight size={15}/></button></div>:<><div className="metric-grid"><div className="metric"><small>Moyenne empirique</small><b>{fmt(result.mean)}</b><span>Théorie : {fmt(result.theoreticalMean)}</span></div><div className="metric"><small>Variance empirique</small><b>{fmt(result.variance)}</b><span>Théorie : {fmt(result.theoreticalVariance)}</span></div><div className="metric"><small>Échantillon</small><b>{Number(n).toLocaleString("fr-FR")}</b><span>Variables générées</span></div></div><div className="panel chart-panel"><div className="chart-head"><div><h2>Distribution simulée</h2><p>Fréquence / densité empirique vs théorie</p></div><span className="live-tag">● SIMULATION</span></div><div className="chart"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={result.data}><CartesianGrid stroke="#DDE2E9" strokeDasharray="3 3"/><XAxis dataKey="x" stroke="#9DA5B5" tick={{fontSize:11}}/><YAxis stroke="#9DA5B5" tick={{fontSize:11}}/><Tooltip contentStyle={{background:"#FFFFFF",border:"1px solid #DDE2E9",borderRadius:8}}/><Legend/>{result.discrete?<Bar dataKey="empirical" fill="#F47735" name="Fréquence empirique"/>:<Area dataKey="empirical" fill="#F47735" fillOpacity={.22} stroke="#F47735" name="Densité empirique"/>}<Line dataKey="theoretical" stroke="#A47A24" strokeWidth={2} dot={false} name="Théorie"/></ComposedChart></ResponsiveContainer></div></div>{result.cdf&&<div className="panel chart-panel"><div className="chart-head"><div><h2>Fonction de répartition F(x)</h2><p>Probabilité cumulée théorique · calculée par R</p></div></div><div className="chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={result.cdf}><CartesianGrid stroke="#DDE2E9" strokeDasharray="3 3"/><XAxis dataKey="x" stroke="#9DA5B5"/><YAxis domain={[0,1]} stroke="#9DA5B5"/><Tooltip/><Line dataKey="cdf" stroke="#245FEA" strokeWidth={2.5} dot={false} name="F(x)"/></LineChart></ResponsiveContainer></div></div>}{result.note&&<p className="source-teaching-note">{result.note}</p>}<div className="panel code-panel"><div className="chart-head"><div><h2>Reproduire dans RStudio</h2><p>Le code R de cette expérience</p></div><button className="copy-btn" onClick={()=>copy(code)}>{copied?<Check size={14}/>:<Copy size={14}/>} {copied?"Copié":"Copier"}</button></div><pre>{code}</pre></div></>}</div></div></>}
    {page==="lab"&&<div className="panel probability-calculator"><div className="eyebrow">CALCUL THÉORIQUE</div><h2>Calculer une probabilité</h2><p>Détermine P(a ≤ X ≤ b) à partir de la loi et des paramètres sélectionnés. Pour les lois discrètes, les bornes entières sont incluses.</p><div className="probability-fields"><label className="field-label">Borne inférieure a<input type="number" step="any" value={probA} onChange={e=>setProbA(e.target.value)}/></label><label className="field-label">Borne supérieure b<input type="number" step="any" value={probB} onChange={e=>setProbB(e.target.value)}/></label><button className="primary" onClick={()=>{try{setProbError("");setProbResult(probabilityBetween(dist,params,Number(probA),Number(probB)))}catch(e){setProbResult(null);setProbError(e.message)}}}><Calculator size={15}/> Calculer P(a ≤ X ≤ b)</button></div>{probError&&<p className="prob-error">{probError}</p>}{probResult!==null&&<div className="probability-answer"><span>Probabilité théorique</span><b>{fmt(probResult)}</b><small>{(probResult*100).toFixed(2)} %</small></div>}<div className="probability-note">Pour les lois continues, P(a ≤ X ≤ b) = F(b) − F(a). Pour les lois discrètes, la somme des probabilités ponctuelles est calculée sur les entiers compris dans l’intervalle.</div></div>}
    {page==="presentation"&&<><InteractivePresentation deck="intro"/><a className="download-link" href="/presentation_R_source.pptx" download><Download size={15}/> Télécharger la présentation originale — Introduction à R</a></>}
    {page==="montecarlo"&&<MonteCarloIntegral/>}
    {page==="resources"&&<ResourceLibrary/>}
    {page==="wifi"&&<WifiDisplayGuide/>}
    {page==="qrcode"&&<QRCodeGenerator/>}
    {page==="quiz"&&<KnowledgeQuiz/>}
    {page==="lab"&&<RConsole apiBase={apiBase} copy={copy} copied={copied}/>}
    {page==="lab"&&<section className="panel probability-reference"><div className="eyebrow">RÉFÉRENCE R · FONCTIONS d / p / q / r</div><h2>Les quatre opérations sur une loi</h2><div className="probability-function-grid"><div><code>d*</code><b>Densité / masse</b><span>dnorm(), dbinom(), dpois()</span></div><div><code>p*</code><b>Répartition</b><span>pnorm(), pbinom(), ppois()</span></div><div><code>q*</code><b>Quantile</b><span>qnorm(), qbinom(), qpois()</span></div><div><code>r*</code><b>Génération</b><span>rnorm(), rbinom(), rpois()</span></div></div><div className="download-links-stack"><a className="download-link" href="/app(3).R" download><Download size={15}/> Télécharger le fichier original app(3).R</a></div></section>}
    {page==="lab"&&<div className="case-studies-intro"><div className="eyebrow">APPLICATIONS · DE LA THÉORIE À LA RÉALITÉ</div><h2>Projets pratiques <em>indépendants.</em></h2><p>Chaque projet possède son illustration, ses paramètres, son moteur de simulation et ses résultats. Lance-les séparément pour comparer théorie et expérience.</p></div>}
    {page==="lab"&&<section className="case-projects-stack">
      <article className="case-project-card sugar-project">
       <div className="case-project-visual"><img src="https://www.msmsugar.com/sites/default/files/img-overview-01_0.jpg" alt="Photographie réelle d’une ligne industrielle de conditionnement du sucre" loading="lazy"/><a className="photo-source" href="https://www.msmsugar.com/profile/overview" target="_blank" rel="noreferrer">Photo réelle · MSM Sugar</a><div className="case-project-number">PROJET 01 · LOI NORMALE</div></div>
       <div className="case-project-content"><div className="real-example-tag">QUALITÉ INDUSTRIELLE · CONTRÔLE STATISTIQUE</div><h2>Contrôle du poids des sachets de sucre</h2><p>Une usine conditionne des sachets annoncés à 500 g. On modélise le poids par X ~ N(500, 8²) et on estime la proportion de sachets sous le seuil de conformité.</p>
        <div className="real-example-facts"><span>μ = 500 g</span><span>σ = 8 g</span><span>Seuil initial = 490 g</span></div>
        <div className="case-sim-controls"><label>Nombre de sachets<input type="number" min="100" max="100000" step="100" value={sugarN} onChange={e=>setSugarN(e.target.value)}/></label><label>Seuil de conformité (g)<input type="number" step="0.5" value={sugarThreshold} onChange={e=>setSugarThreshold(e.target.value)}/></label><button className="primary" onClick={()=>runCaseSimulation("sugar")}><Play size={15}/> Lancer la simulation sucre</button></div>
        {sugarSim&&<div className="case-sim-result"><div className="case-result-heading"><b>Résultats — Projet sucre</b><span>{sugarSim.count.toLocaleString("fr-FR")} observations</span></div><div className="case-result-metrics"><div><small>Fréquence simulée</small><strong>{(sugarSim.observed*100).toFixed(2)} %</strong></div><div><small>Probabilité théorique</small><strong>{(sugarSim.theoretical*100).toFixed(2)} %</strong></div><div><small>Moyenne observée</small><strong>{sugarSim.mean.toFixed(2)} g</strong></div></div><div className="case-histogram" aria-label="Histogramme des poids simulés">{sugarSim.bins.map((v,i)=><i key={i} style={{height:`${Math.max(3,v*100)}%`}}/>)}</div><p>La fréquence empirique est comparée à P(X &lt; {sugarSim.threshold} g), calculée sous le modèle normal.</p></div>}
        <section className="example-code-details"><div className="original-code-toolbar"><b><Code2 size={15}/> Code R original fourni · exemple_loi_normale.R</b><span>Script complet · fonctions d, p, q et r · simulation · tests</span><button type="button" onClick={()=>copy(sugarProjectSource)}><Copy size={14}/> Copier le code original</button></div><pre className="original-project-code"><code>{sugarProjectSource}</code></pre></section>
        <button className="secondary" onClick={()=>loadRealExample("sugar")}>Utiliser la loi normale dans Laboratoire des probabilités <ChevronRight size={15}/></button><a className="download-link" href="/exemple_loi_normale.R" download><Download size={14}/> Télécharger le script R</a>
       </div>
      </article>
      <article className="case-project-card battery-project">
       <div className="case-project-visual"><img src="https://www.munters.com/globalassets/digizuite/24634-en-university-of-warwick-2-11-square.webp?v=638628040238400000" alt="Photographie réelle d’un laboratoire de fabrication et de test de batteries" loading="lazy"/><a className="photo-source" href="https://www.munters.com/en-us/knowledge-bank/case-studies/casestudy-5086/" target="_blank" rel="noreferrer">Photo réelle · Munters / University of Warwick</a><div className="case-project-number">PROJET 02 · LOI EXPONENTIELLE</div></div>
       <div className="case-project-content"><div className="real-example-tag">FIABILITÉ · DURÉE DE VIE</div><h2>Étude de la durée de vie des batteries</h2><p>Un fabricant étudie des batteries dont la durée de vie moyenne est de 1 000 heures. La durée est modélisée par une loi exponentielle de taux λ = 0,001 h⁻¹.</p>
        <div className="real-example-facts"><span>E(X) = 1 000 h</span><span>λ = 0,001 h⁻¹</span><span>Seuil initial = 1 500 h</span></div>
        <div className="case-sim-controls"><label>Nombre de batteries<input type="number" min="100" max="100000" step="100" value={batteryN} onChange={e=>setBatteryN(e.target.value)}/></label><label>Durée à dépasser (heures)<input type="number" min="0" step="50" value={batteryThreshold} onChange={e=>setBatteryThreshold(e.target.value)}/></label><button className="primary" onClick={()=>runCaseSimulation("battery")}><Play size={15}/> Lancer la simulation batteries</button></div>
        {batterySim&&<div className="case-sim-result"><div className="case-result-heading"><b>Résultats — Projet batteries</b><span>{batterySim.count.toLocaleString("fr-FR")} observations</span></div><div className="case-result-metrics"><div><small>Fréquence simulée</small><strong>{(batterySim.observed*100).toFixed(2)} %</strong></div><div><small>Probabilité théorique</small><strong>{(batterySim.theoretical*100).toFixed(2)} %</strong></div><div><small>Durée moyenne observée</small><strong>{batterySim.mean.toFixed(0)} h</strong></div></div><div className="case-histogram" aria-label="Histogramme des durées de vie simulées">{batterySim.bins.map((v,i)=><i key={i} style={{height:`${Math.max(3,v*100)}%`}}/>)}</div><p>La fréquence empirique est comparée à P(X &gt; {batterySim.threshold} h) = exp(−λt).</p></div>}
        <section className="example-code-details"><div className="original-code-toolbar"><b><Code2 size={15}/> Code R original fourni · exemple_loi_exponentielle.R</b><span>Script complet · loi exponentielle · absence de mémoire · estimation</span><button type="button" onClick={()=>copy(batteryProjectSource)}><Copy size={14}/> Copier le code original</button></div><pre className="original-project-code"><code>{batteryProjectSource}</code></pre></section>
        <button className="secondary" onClick={()=>loadRealExample("battery")}>Utiliser la loi exponentielle dans Laboratoire des probabilités <ChevronRight size={15}/></button><a className="download-link" href="/exemple_loi_exponentielle.R" download><Download size={14}/> Télécharger le script R</a>
       </div>
      </article>
      <p className="probability-note">Chaque simulation est autonome et conserve ses propres paramètres et résultats. Les scénarios sont des modèles pédagogiques simplifiés, pas des données industrielles réelles.</p>
    </section>}

    <footer><div className="footer-downloads"><a href="/A35_RAPPORT_PEDAGOGIQUE_COMPLET.pdf" target="_blank" rel="noreferrer"><FileText size={14}/> Rapport pédagogique complet (PDF)</a><a href="/A35_COURS_COMPLET_BASES_R.pdf" target="_blank" rel="noreferrer"><BookOpen size={14}/> Cours de probabilités et simulation (PDF)</a></div><div className="footer-brand">A35 <span>PROBA LAB</span></div><p>Explorer. Expérimenter. Comprendre.</p><small>Educational project · Master MAIM · 2026</small></footer>
   </div>
  </main>
 </div>
}
createRoot(document.getElementById("root")).render(<App/>);
