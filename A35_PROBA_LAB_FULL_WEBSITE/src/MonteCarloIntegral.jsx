import React, { useEffect, useMemo, useState } from "react";
import { Activity, Play, Copy, Check, Download, RefreshCw, Target, BookOpen, Code2, ArrowRight, Sparkles } from "lucide-react";
import monteCarloOriginalSource from "./assets/monte_carlo_extensions(2).R?raw";
function renderRLine(line){
 const pattern=/(#.*|"(?:[^"\\]|\\.)*"|\b(?:function|if|else|TRUE|FALSE|NULL|NA|return|for|while|in)\b|\b[A-Za-z.][\w.]*\s*(?=\())/g;
 const parts=[];let last=0,match;while((match=pattern.exec(line))!==null){if(match.index>last)parts.push(<span key={last}>{line.slice(last,match.index)}</span>);const token=match[0];const cls=token.startsWith("#")?"r-comment":token.startsWith('"')?"r-string":/^(function|if|else|TRUE|FALSE|NULL|NA|return|for|while|in)$/.test(token)?"r-keyword":"r-function";parts.push(<span className={cls} key={match.index}>{token}</span>);last=pattern.lastIndex;}if(last<line.length)parts.push(<span key={last}>{line.slice(last)}</span>);return parts.length?parts:line;
}

import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend
} from "recharts";

const C = 1 - Math.exp(-1);
const f = x => Math.cos(x*x*x) * Math.exp(-x);
function simpsonReference() {
  const n = 200000, h = 1/n;
  let sum = f(0) + f(1);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(i*h);
  return sum*h/3;
}
const I_REF = simpsonReference();
const METHODS = [
  {id:"uniform",name:"Uniforme",formula:"U ~ U(0,1) ; Y = f(U)",idea:"Estimateur de base : la moyenne des valeurs de f sur un échantillon uniforme."},
  {id:"exponential",name:"Exponentielle",formula:"X ~ Exp(1) ; Y = cos(X³) · 1{X≤1}",idea:"Utilise une exponentielle de taux 1 et annule la contribution lorsque X dépasse 1."},
  {id:"antithetic",name:"Antithétique",formula:"Y = [f(U) + f(1-U)] / 2",idea:"Associe U et 1-U afin de réduire la variance lorsque les deux contributions sont négativement corrélées."},
  {id:"control",name:"Variable de contrôle",formula:"g(U) = e⁻ᵁ ; E[g(U)] = 1-e⁻¹",idea:"Exploite une variable corrélée dont l'espérance est connue pour corriger l'estimation."},
  {id:"importance",name:"Importance sampling",formula:"q(x) = e⁻ˣ / (1-e⁻¹), x ∈ [0,1]",idea:"Échantillonne selon une densité adaptée à l'intégrande et utilise le poids correspondant."}
];
const mean = xs => xs.reduce((a,b)=>a+b,0)/xs.length;
const variance = xs => {
  if (xs.length < 2) return 0;
  const m=mean(xs);
  return xs.reduce((s,x)=>s+(x-m)*(x-m),0)/(xs.length-1);
};
function oneEstimate(method,n) {
  const ys = new Array(n);
  if (method==="uniform") {
    for(let i=0;i<n;i++){const u=Math.random();ys[i]=f(u);}
  } else if (method==="exponential") {
    for(let i=0;i<n;i++){const x=-Math.log(Math.max(Number.MIN_VALUE,Math.random()));ys[i]=x<=1?Math.cos(x*x*x):0;}
  } else if (method==="antithetic") {
    for(let i=0;i<n;i++){const u=Math.random();ys[i]=(f(u)+f(1-u))/2;}
  } else if (method==="control") {
    const fs=new Array(n),gs=new Array(n);
    for(let i=0;i<n;i++){const u=Math.random();fs[i]=f(u);gs[i]=Math.exp(-u);}
    const mg=mean(gs), mf=mean(fs), vg=variance(gs);
    let cov=0;
    for(let i=0;i<n;i++)cov+=(fs[i]-mf)*(gs[i]-mg);
    const beta=vg>0?cov/((n-1)*vg):0;
    return mf-beta*(mg-C);
  } else {
    for(let i=0;i<n;i++){const u=Math.random();const x=-Math.log(1-u*C);ys[i]=C*Math.cos(x*x*x);}
  }
  return mean(ys);
}
function buildRScript(n,reps) {
 return `# A35 PROBA LAB — Phase 07 : Monte-Carlo
# Integrale I = integral_0^1 cos(x^3) exp(-x) dx
set.seed(123)

f <- function(x) cos(x^3) * exp(-x)
I_ref <- integrate(f, lower = 0, upper = 1)$value
cat("Valeur de reference :", I_ref, "\\n")

C <- 1 - exp(-1)

estimate_uniform <- function(n) {
  U <- runif(n)
  mean(f(U))
}
estimate_exponential <- function(n) {
  X <- rexp(n, rate = 1)
  mean(cos(X^3) * as.numeric(X <= 1))
}
estimate_antithetic <- function(n) {
  U <- runif(n)
  mean((f(U) + f(1-U))/2)
}
estimate_control <- function(n) {
  U <- runif(n)
  Y <- f(U)
  G <- exp(-U)
  beta <- cov(Y, G) / var(G)
  mean(Y) - beta * (mean(G) - C)
}
estimate_importance <- function(n) {
  U <- runif(n)
  X <- -log(1 - U*C)
  mean(C * cos(X^3))
}

methods <- list(
  Uniforme = estimate_uniform,
  Exponentielle = estimate_exponential,
  Antithetique = estimate_antithetic,
  Variable_controle = estimate_control,
  Importance = estimate_importance
)

# A. Une estimation par methode, avec le meme budget n
n <- ${n}
estimations <- sapply(methods, function(fun) fun(n))
comparaison <- data.frame(
  methode = names(estimations),
  estimation = as.numeric(estimations),
  erreur_absolue = abs(as.numeric(estimations) - I_ref)
)
print(comparaison)

# B. Repetitions independantes : biais, variance et RMSE
M <- ${reps}
resultats <- sapply(methods, function(fun) replicate(M, fun(n)))
resume <- data.frame(
  methode = colnames(resultats),
  moyenne = colMeans(resultats),
  biais = colMeans(resultats) - I_ref,
  variance = apply(resultats, 2, var),
  RMSE = sqrt(colMeans((sweep(resultats, 2, I_ref, "-"))^2))
)
print(resume)
boxplot(as.data.frame(resultats),
        main = "Comparaison des estimateurs Monte-Carlo",
        ylab = "Estimation de l'integrale")

# C. Courbes de convergence : RMSE en fonction de n
tailles <- c(100, 250, 500, 1000, 2000, 5000)
M_conv <- 200
rmse <- sapply(methods, function(fun) {
  sapply(tailles, function(nn) {
    valeurs <- replicate(M_conv, fun(nn))
    sqrt(mean((valeurs - I_ref)^2))
  })
})
matplot(tailles, rmse, type = "b", log = "xy", lty = 1,
        xlab = "Taille de l'echantillon n", ylab = "RMSE",
        main = "Convergence des estimateurs")
legend("topright", legend = colnames(rmse),
       col = seq_len(ncol(rmse)), lty = 1, pch = 1, cex = 0.7)

# Lecture : un RMSE plus faible indique une meilleure precision
# pour le budget et le nombre de repetitions choisis.
`;
}
export default function MonteCarloIntegral(){
 const [n,setN]=useState(10000);
 const [reps,setReps]=useState(250);
 const [result,setResult]=useState(null);
 const [convergence,setConvergence]=useState(null);
 const [busy,setBusy]=useState(false);
 const [copied,setCopied]=useState(false);
 const [f1Runs,setF1Runs]=useState(10000);
 const [safetyCarProb,setSafetyCarProb]=useState(0.35);
 const [pitLoss,setPitLoss]=useState(12);
 const [tyreGain,setTyreGain]=useState(0.35);
 const [f1Result,setF1Result]=useState(null);
 const [f1Step,setF1Step]=useState(0);
 const [weatherRuns,setWeatherRuns]=useState(20000);
 const [weatherTemp,setWeatherTemp]=useState(22);
 const [weatherSd,setWeatherSd]=useState(3);
 const [rainChance,setRainChance]=useState(35);
 const [weatherResult,setWeatherResult]=useState(null);
 const [casinoPlayers,setCasinoPlayers]=useState(1000);
 const [casinoSpins,setCasinoSpins]=useState(100);
 const [casinoCapital,setCasinoCapital]=useState(100);
 const [casinoResult,setCasinoResult]=useState(null);
 const [airportLambda,setAirportLambda]=useState(18);
 const [airportMu,setAirportMu]=useState(12);
 const [airportServers,setAirportServers]=useState(2);
 const [airportN,setAirportN]=useState(3000);
 const [airportResult,setAirportResult]=useState(null);
 const [extraCopied,setExtraCopied]=useState("");
 const [walkSteps,setWalkSteps]=useState(100);
 const [walkPaths,setWalkPaths]=useState(12);
 const [walkResult,setWalkResult]=useState(null);
 const [walkCopied,setWalkCopied]=useState(false);
 const [learningStep,setLearningStep]=useState(0);
 const learningSteps=[{title:"1. Définir le modèle",detail:"Choisir une variable aléatoire et préciser ses paramètres.",formula:"X ~ Loi(θ)"},{title:"2. Générer un échantillon",detail:"Effectuer un grand nombre de tirages indépendants.",formula:"X₁, X₂, …, Xₙ"},{title:"3. Calculer la quantité",detail:"Transformer chaque tirage en une valeur utile : indicateur, gain ou mesure.",formula:"Yᵢ = g(Xᵢ)"},{title:"4. Estimer et interpréter",detail:"Utiliser la moyenne ou une fréquence pour approcher la quantité recherchée.",formula:"θ̂ = (1/n) Σ Yᵢ"}];
 const f1Stages=[
  {lap:"TOUR 53",title:"Nicholas Latifi — voiture de sécurité",detail:"Un incident déclenche la neutralisation et change les conditions stratégiques."},
  {lap:"VOITURE DE SÉCURITÉ",title:"Red Bull choisit un arrêt aux stands",detail:"Verstappen passe aux pneus Soft neufs pendant la neutralisation."},
  {lap:"VOITURE DE SÉCURITÉ",title:"Hamilton reste en piste",detail:"Les deux pilotes abordent le redémarrage avec des stratégies et des pneus différents."},
  {lap:"TOURS 57 → 58",title:"redémarrage et dernier tour",detail:"La course reprend ; Verstappen dépasse Hamilton dans le dernier tour."}
 ];
 useEffect(()=>{const timer=window.setInterval(()=>setF1Step(v=>(v+1)%4),3200);return()=>window.clearInterval(timer)},[]);
 useEffect(()=>{const timer=window.setInterval(()=>setLearningStep(v=>(v+1)%learningSteps.length),3600);return()=>window.clearInterval(timer)},[]);
 const code=useMemo(()=>buildRScript(n,reps),[n,reps]);
 const run=()=>{
   setBusy(true);
   // Yield one frame so the interface can show the running state.
   window.setTimeout(()=>{
     const rows=METHODS.map(method=>{
       const estimates=Array.from({length:reps},()=>oneEstimate(method.id,n));
       const m=mean(estimates);
       return {method:method.name,estimate:m,bias:m-I_REF,variance:variance(estimates),rmse:Math.sqrt(mean(estimates.map(x=>(x-I_REF)**2)))};
     });
     setResult(rows);
     setBusy(false);
   },30);
 };
 const runConvergence=()=>{
   setBusy(true);
   window.setTimeout(()=>{
     const sizes=[100,250,500,1000,2000,5000];
     const rows=sizes.map(size=>{
       const row={n:size};
       METHODS.forEach(method=>{
         const estimates=Array.from({length:100},()=>oneEstimate(method.id,size));
         row[method.name]=Math.sqrt(mean(estimates.map(x=>(x-I_REF)**2)));
       });
       return row;
     });
     setConvergence(rows);
     setBusy(false);
   },30);
 };
 const copy=async()=>{
   try{await navigator.clipboard.writeText(code);setCopied(true);window.setTimeout(()=>setCopied(false),1500);}
   catch{setCopied(false);}
 };
 const projectCode = `# A35 PROBA LAB — Prévision météorologique par Monte-Carlo
set.seed(2026)
N <- ${weatherRuns}                 # nombre de scénarios simulés
T_moy <- ${weatherTemp}             # température moyenne prévue (°C)
sigma_T <- ${weatherSd}             # incertitude sur la température (°C)
p_pluie <- ${rainChance}/100        # probabilité de pluie

# Simuler N scénarios météorologiques possibles
temperature <- rnorm(N, mean = T_moy, sd = sigma_T)
pluie <- rbinom(N, size = 1, prob = p_pluie)
# Quantité de pluie : nulle sans pluie, gamma si pluie
quantite <- ifelse(pluie == 1, rgamma(N, shape = 2, scale = 3), 0)

# Résumé probabiliste de la prévision
cat("Température moyenne simulée :", round(mean(temperature), 1), "°C\n")
cat("Intervalle central 90 % :", round(quantile(temperature, .05), 1), "à",
    round(quantile(temperature, .95), 1), "°C\n")
cat("Probabilité empirique de pluie :", round(100*mean(pluie), 1), "%\n")
cat("Pluie moyenne simulée :", round(mean(quantite), 1), "mm\n")
cat("Risque de forte pluie (> 5 mm) :", round(100*mean(quantite > 5), 1), "%\n")

par(mfrow = c(1, 2))
hist(temperature, breaks = 35, col = "grey85",
     main = "Distribution des températures", xlab = "Température (°C)")
barplot(c(100*mean(pluie == 0), 100*mean(pluie == 1)),
        names.arg = c("Pas de pluie", "Pluie"), col = c("#D6B66C", "#4F6D8A"),
        ylab = "Fréquence (%)", main = "Scénarios de précipitations")
par(mfrow = c(1, 1))

# Important : les paramètres d'entrée doivent provenir d'une prévision
# ou de données météorologiques locales. Ceci est une démonstration pédagogique.`;
 const runProjectRisk=()=>{
   const temps=[], rains=[], amounts=[];
   for(let i=0;i<weatherRuns;i++){
     const u1=Math.max(1e-12,Math.random()),u2=Math.random();
     const z=Math.sqrt(-2*Math.log(u1))*Math.cos(2*Math.PI*u2);
     temps.push(weatherTemp+weatherSd*z);
     const wet=Math.random()<rainChance/100;
     rains.push(wet?1:0);
     if(wet){let g=0;for(let k=0;k<2;k++)g+=-Math.log(Math.max(1e-12,Math.random()))*3;amounts.push(g)}else amounts.push(0);
   }
   temps.sort((a,b)=>a-b);
   const avg=arr=>arr.reduce((a,b)=>a+b,0)/arr.length;
   setWeatherResult({mean:avg(temps),low:temps[Math.floor(.05*(temps.length-1))],high:temps[Math.floor(.95*(temps.length-1))],rain:100*avg(rains),rainMean:avg(amounts),heavy:100*amounts.filter(x=>x>5).length/amounts.length});
 };
 const casinoCode = `# A35 PROBA LAB — Casino : roulette européenne
set.seed(2026)
n_joueurs <- ${casinoPlayers}
n_parties <- ${casinoSpins}
capital_initial <- ${casinoCapital}
mise <- 1
# 18 cases rouges sur 37 ; le zéro et le noir font perdre le pari rouge.
resultats <- matrix(sample(c(1, -1), n_joueurs*n_parties, replace=TRUE,
                           prob=c(18/37, 19/37)), nrow=n_joueurs)
capital_final <- capital_initial + rowSums(resultats)*mise
cat("Capital final moyen :", mean(capital_final), "\\n")
cat("Probabilité de finir gagnant :", mean(capital_final > capital_initial), "\\n")
cat("Espérance théorique par mise :", -mise/37, "\\n")
hist(capital_final, breaks=35, col="#F47735",
     main="Capital final — roulette européenne", xlab="Capital")
abline(v=capital_initial, col="navy", lwd=2, lty=2)`;
 const airportCode = `# A35 PROBA LAB — Aéroport : file d'attente M/M/c
set.seed(2026)
lambda <- ${airportLambda}  # arrivées de passagers par minute
mu <- ${airportMu}           # capacité de service par guichet et par minute
c <- ${airportServers}       # nombre de guichets
N <- ${airportN}             # nombre de passagers simulés
if (lambda >= c*mu) stop("File instable : lambda doit être inférieur à c*mu")
arrivees <- cumsum(rexp(N, rate=lambda))
durees_service <- rexp(N, rate=mu)
guichets_libres <- rep(0, c)
attente <- numeric(N)
for (i in seq_len(N)) {
  j <- which.min(guichets_libres)
  debut_service <- max(arrivees[i], guichets_libres[j])
  attente[i] <- debut_service - arrivees[i]
  guichets_libres[j] <- debut_service + durees_service[i]
}
cat("Taux d'occupation rho :", lambda/(c*mu), "\\n")
cat("Attente moyenne (minutes) :", mean(attente), "\\n")
cat("Probabilité d'attendre :", mean(attente > 0), "\\n")
hist(attente, breaks=40, col="#F47735",
     main="Temps d'attente à l'aéroport", xlab="Minutes")`;
 const f1Code = `# A35 PROBA LAB — Formula 1 : décision Pit Stop sous incertitude
set.seed(2026)
N <- ${f1Runs}
p_safety_car <- ${safetyCarProb}
perte_pit_sc <- ${pitLoss}       # secondes
benefice_pneu_tour <- ${tyreGain} # secondes par tour restant

safety_car <- rbinom(N, size=1, prob=p_safety_car)
tours_restants <- sample(3:10, N, replace=TRUE)
perte_pit_verte <- runif(N, min=22, max=27)
perte_pit_neutralisee <- runif(N, min=perte_pit_sc, max=perte_pit_sc+3)
perte_arret <- ifelse(safety_car==1, perte_pit_neutralisee, perte_pit_verte)
gain_pneus <- benefice_pneu_tour * tours_restants * runif(N, 0.7, 1.3)
trafic <- runif(N, -2.5, 2.5)
ecart <- perte_arret - gain_pneus + trafic

cat("Probabilité simulée que le Pit Stop soit avantageux :",
    round(100*mean(ecart < 0), 2), "%\\n")
cat("Écart moyen (arrêt - maintien) :", round(mean(ecart), 2), "secondes\\n")
cat("Médiane de l'écart :", round(median(ecart), 2), "secondes\\n")
quantile(ecart, c(.05, .5, .95))
hist(ecart, breaks=40, col="#F47735",
     main="Formula 1 — écart de temps simulé",
     xlab="Secondes (négatif = arrêt avantageux)")
# Modèle pédagogique : les paramètres ne sont pas des télémétries officielles.`;
 const copyExtra = async (text,key) => { try { await navigator.clipboard.writeText(text); setExtraCopied(key); window.setTimeout(()=>setExtraCopied(""),1600); } catch { setExtraCopied(""); } };
 const runCasino = () => {
   const finals=[]; let wins=0;
   for(let i=0;i<casinoPlayers;i++){
     let capital=casinoCapital;
     for(let j=0;j<casinoSpins;j++) capital += Math.random()<18/37 ? 1 : -1;
     finals.push(capital); if(capital>casinoCapital) wins++;
   }
   const avg=finals.reduce((a,b)=>a+b,0)/finals.length;
   setCasinoResult({mean:avg,profit:100*wins/casinoPlayers,ruin:100*finals.filter(x=>x<=0).length/casinoPlayers,finals:finals.slice(0,300)});
 };
 const runAirport = () => {
   if(airportLambda >= airportServers*airportMu){setAirportResult({error:"File instable : λ doit être inférieur à c × μ. Augmentez le nombre de guichets ou la capacité de service."});return;}
   const arrivals=[]; let t=0; for(let i=0;i<airportN;i++){t += -Math.log(Math.max(1e-12,Math.random()))/airportLambda;arrivals.push(t);}
   const free=Array(airportServers).fill(0), waits=[];
   for(let i=0;i<airportN;i++){let j=0;for(let k=1;k<free.length;k++)if(free[k]<free[j])j=k;const start=Math.max(arrivals[i],free[j]);waits.push(start-arrivals[i]);free[j]=start-Math.log(Math.max(1e-12,Math.random()))/airportMu;}
   const avg=waits.reduce((a,b)=>a+b,0)/waits.length;
   setAirportResult({mean:avg,median:[...waits].sort((a,b)=>a-b)[Math.floor(waits.length/2)],prob:100*waits.filter(x=>x>0).length/waits.length,rho:airportLambda/(airportServers*airportMu),waits:waits.slice(0,500)});
 };
 const walkCode = `# A35 PROBA LAB — Monte-Carlo, Exercice 2 : marche aléatoire symétrique
# S_0 = 0 ; X_i indépendantes avec P(X_i=1)=P(X_i=-1)=1/2
set.seed(2026)
n <- ${walkSteps}       # nombre de pas par trajectoire
M <- ${walkPaths}       # nombre de trajectoires simulées

# Une trajectoire : S_n = X_1 + ... + X_n
simuler_marche <- function(n) {
  pas <- sample(c(-1, 1), size = n, replace = TRUE, prob = c(0.5, 0.5))
  c(0, cumsum(pas))
}

# Simuler M trajectoires indépendantes
trajectoires <- replicate(M, simuler_marche(n))

# Afficher les trajectoires
matplot(0:n, trajectoires, type = "l", lty = 1,
        col = grDevices::adjustcolor("#F47735", alpha.f = 0.55),
        xlab = "Nombre de pas n", ylab = "Position S_n",
        main = "Marche aléatoire symétrique sur Z")
abline(h = 0, col = "grey40", lty = 2)

# Distribution empirique de S_n et comparaison avec E(S_n)=0, Var(S_n)=n
positions_finales <- trajectoires[n + 1, ]
cat("Moyenne empirique de S_n :", mean(positions_finales), "\\n")
cat("Variance empirique de S_n :", var(positions_finales), "\\n")
cat("Espérance théorique : 0\\nVariance théorique :", n, "\\n")
hist(positions_finales, breaks = "FD", col = "grey85", border = "white",
     main = "Positions finales après n pas", xlab = "S_n")

# Vérification sur M trajectoires : E[S_n]=0 et Var(S_n)=n
`;
 const runWalk=()=>{
   const paths=[]; const finals=[];
   for(let j=0;j<walkPaths;j++){
     let x=0; const row=[{step:0,position:0}];
     for(let i=1;i<=walkSteps;i++){x += Math.random()<0.5 ? -1 : 1; row.push({step:i,position:x});}
     paths.push(row); finals.push(x);
   }
   const trajectory=Array.from({length:walkSteps+1},(_,i)=>{const o={step:i};paths.forEach((p,j)=>o[`P${j+1}`]=p[i].position);return o;});
   const min=Math.min(...finals),max=Math.max(...finals),bins=Math.min(21,Math.max(5,Math.ceil(Math.sqrt(walkPaths))));
   const width=Math.max(1,(max-min+1)/bins); const hist=Array.from({length:bins},(_,i)=>({interval:`${Math.round(min+i*width)} à ${Math.round(min+(i+1)*width-1)}`,count:0}));
   finals.forEach(v=>{const k=Math.min(bins-1,Math.max(0,Math.floor((v-min)/width)));hist[k].count++;});
   const avg=finals.reduce((a,b)=>a+b,0)/finals.length;
   const variance=finals.reduce((a,b)=>a+(b-avg)**2,0)/(finals.length-1||1);
   setWalkResult({trajectory,hist,avg,variance,finals});
 };
 const copyWalkCode=async()=>{try{await navigator.clipboard.writeText(walkCode);setWalkCopied(true);window.setTimeout(()=>setWalkCopied(false),1500)}catch{setWalkCopied(false)}};
 const copyProjectCode=async()=>{try{await navigator.clipboard.writeText(projectCode)}catch{}};
 return <div>
  <div className="page-intro"><div className="eyebrow">MODULE 07 · EXPÉRIMENTATION NUMÉRIQUE</div><h1>Méthodes de <em>Monte-Carlo.</em></h1><p>Trois expériences Monte-Carlo : comparer cinq estimateurs d’intégrale, simuler une marche aléatoire et construire une prévision météorologique probabiliste.</p></div>
  <section className="mc-learning-anim panel"><div className="eyebrow">COMPRENDRE MONTE-CARLO · EN 4 ÉTAPES</div><div className="mc-learning-track">{learningSteps.map((step,i)=><button key={i} className={i===learningStep?"active":""} onClick={()=>setLearningStep(i)}><span>{String(i+1).padStart(2,"0")}</span>{step.title.replace(/^\d\. /,"")}</button>)}</div><div className="mc-learning-current" key={learningStep}><div><b>{learningSteps[learningStep].title}</b><p>{learningSteps[learningStep].detail}</p></div><code>{learningSteps[learningStep].formula}</code></div><div className="mc-learning-progress"><i style={{width:`${(learningStep+1)*25}%`}}/></div><small>Animation automatique · Sélectionne une étape pour avancer à ton rythme</small></section>
  <section className="panel source-first-panel mc-original-source source-code-panel">
   <div className="source-panel-head"><div><div className="eyebrow">CODE SOURCE · SCRIPT ORIGINAL FOURNI</div><h2>Lire le script de Monte-Carlo</h2><p>Le code original est présenté avant les expériences. Parcourez-le par blocs et identifiez les cinq estimateurs avant d’observer les résultats.</p></div><div className="source-actions"><button className="copy-btn" onClick={async()=>{try{await navigator.clipboard.writeText(monteCarloOriginalSource);setCopied(true);window.setTimeout(()=>setCopied(false),1500)}catch{setCopied(false)}}}>{copied?<Check size={14}/>:<Copy size={14}/>} {copied?"Copié":"Copier le code"}</button><a className="download-link" href="/monte_carlo_extensions(2).R" download><Download size={15}/> Télécharger le script original</a></div></div>
   <div className="source-file-label"><Code2 size={15}/><b>monte_carlo_extensions(2).R</b><span>{monteCarloOriginalSource.split("\n").length} lignes · R</span></div>
   <div className="source-code-scroll" tabIndex="0" aria-label="Code source Monte Carlo"><pre>{monteCarloOriginalSource.replace(/\r/g,"").split("\n").map((line,i)=><span className="source-code-line" key={i}><i>{String(i+1).padStart(3,"0")}</i><code>{renderRLine(line || " ")}</code></span>)}</pre></div>
  </section>
  <section className="panel source-explain-panel"><div className="eyebrow">EXPLICATION · STRUCTURE MATHÉMATIQUE</div><h2>Comprendre les étapes du programme</h2><div className="mc-flow"><div><b>01</b><strong>Génération aléatoire</strong><span>Créer U uniforme ou X exponentielle selon la méthode.</span></div><ArrowRight/><div><b>02</b><strong>Estimateurs</strong><span>Construire les cinq estimateurs de la même intégrale.</span></div><ArrowRight/><div><b>03</b><strong>Répétitions</strong><span>Répéter les expériences pour mesurer biais et variance.</span></div><ArrowRight/><div><b>04</b><strong>Comparaison</strong><span>Comparer RMSE, convergence et précision.</span></div></div><div className="source-explain-grid mc-explain-grid"><article><b>Uniforme</b><p><code>mean(f(U))</code> : moyenne des valeurs de l’intégrande sur des tirages uniformes.</p></article><article><b>Exponentielle</b><p><code>rexp()</code> génère X ; la contribution est nulle si X dépasse 1.</p></article><article><b>Antithétique</b><p>Associe U et 1-U pour exploiter leur dépendance et chercher à réduire la variance.</p></article><article><b>Variable de contrôle</b><p>Utilise <code>exp(-U)</code> dont l’espérance est connue, avec un coefficient de correction.</p></article><article><b>Importance sampling</b><p>Change la densité d’échantillonnage et applique le poids correspondant.</p></article></div><p className="source-teaching-note">Après cette lecture, lancez les simulations : même budget d’échantillonnage pour comparer les estimateurs, puis étude du RMSE en fonction de n.</p></section>
  <section className="panel mc-problem mc-photo-case">
   <img className="mc-example-photo mc-integral-illustration" src="/monte-carlo-integral-strategies.svg" alt="Illustration scientifique de l’intégrale, de la courbe et des cinq stratégies d’échantillonnage"/><div className="mc-photo-caption">La courbe représente f(x) = cos(x³)e⁻ˣ sur [0,1] ; la zone colorée est l’intégrale recherchée. Les cinq stratégies utilisent des tirages différents pour estimer cette même aire.</div><div className="eyebrow">PROBLÈME À ESTIMER</div><h2>Une intégrale, cinq stratégies d'échantillonnage</h2>
   <div className="mc-equation">I = ∫₀¹ cos(x³)e⁻ˣ dx</div>
   <div className="mc-reference"><span>Référence numérique par Simpson</span><b>{I_REF.toFixed(10)}</b></div>
   <p>La valeur de référence sert uniquement à évaluer le biais et le RMSE des simulations. Les estimateurs visent tous la même intégrale.</p>
  </section>
  <div className="mc-grid mc-phase7-grid">
   <section className="panel">
    <div className="panel-icon"><Activity/></div><h2>Paramètres expérimentaux</h2>
    <label className="field-label">Taille n par estimation <strong>{n.toLocaleString("fr-FR")}</strong><input type="range" min="250" max="10000" step="250" value={n} onChange={e=>setN(+e.target.value)}/></label>
    <label className="field-label">Répétitions indépendantes M <strong>{reps}</strong><input type="range" min="50" max="500" step="50" value={reps} onChange={e=>setReps(+e.target.value)}/></label>
    <button className="primary full" disabled={busy} onClick={run}><Play size={16}/>{busy?"Calcul en cours…":"Lancer la comparaison"}</button>
    <button className="secondary full" disabled={busy} onClick={runConvergence}><RefreshCw size={15}/>Étudier la convergence</button>
    <p className="micro-note">Chaque méthode est répétée M fois avec le même budget n. Les statistiques décrivent la distribution des estimations obtenues.</p>
   </section>
   <section className="panel mc-methods-panel"><div className="eyebrow">LES CINQ MÉTHODES</div><h2>Modèles et principes</h2>
    {METHODS.map((m,i)=><article className="mc-method" key={m.id}><span>{String(i+1).padStart(2,"0")}</span><div><b>{m.name}</b><code>{m.formula}</code><p>{m.idea}</p></div></article>)}
   </section>
  </div>
  {result&&<section className="panel wide mc-result-panel">
   <div className="chart-head"><div><div className="eyebrow">RÉSULTATS · M RÉPÉTITIONS</div><h2>Précision des estimateurs</h2><p>RMSE plus faible = meilleure précision empirique pour cette configuration.</p></div></div>
   <div className="mc-result-cards">{result.map(r=><article key={r.method}><small>{r.method}</small><b>{r.rmse.toExponential(3)}</b><span>RMSE</span></article>)}</div>
   <div className="chart mc-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={result}><CartesianGrid stroke="#E4E7EC" strokeDasharray="3 3"/><XAxis dataKey="method" stroke="#7C8798" tick={{fontSize:10}}/><YAxis stroke="#7C8798" tick={{fontSize:10}}/><Tooltip contentStyle={{background:"#FFFFFF",border:"1px solid #DDE2E9",borderRadius:8}}/><Bar dataKey="rmse" fill="#F47735" name="RMSE"/></BarChart></ResponsiveContainer></div>
   <div className="mc-table-wrap"><table className="mc-table"><thead><tr>{["Méthode","Moyenne des estimations","Biais empirique","Variance","RMSE"].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{result.map(r=><tr key={r.method}><th>{r.method}</th><td>{r.estimate.toFixed(9)}</td><td>{r.bias.toExponential(3)}</td><td>{r.variance.toExponential(3)}</td><td>{r.rmse.toExponential(3)}</td></tr>)}</tbody></table></div>
   <div className="mc-interpretation"><Target size={17}/><p><b>Comment interpréter ?</b> Le biais mesure l'écart entre la moyenne des estimations et la référence. La variance mesure leur dispersion. Le RMSE combine les deux : RMSE² = biais² + variance empirique (à la convention d'estimation près).</p></div>
  </section>}
  {convergence&&<section className="panel wide mc-result-panel"><div className="eyebrow">CONVERGENCE · 100 RÉPÉTITIONS PAR TAILLE</div><h2>RMSE en fonction de la taille d'échantillon</h2><p>La représentation utilise une échelle logarithmique sur les deux axes afin de comparer les vitesses de décroissance.</p><div className="chart mc-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={convergence}><CartesianGrid stroke="#E4E7EC" strokeDasharray="3 3"/><XAxis dataKey="n" type="number" scale="log" domain={["dataMin","dataMax"]} tick={{fontSize:10}}/><YAxis scale="log" domain={["auto","auto"]} tick={{fontSize:10}}/><Tooltip/><Legend/>{METHODS.map((m,i)=><Line key={m.id} type="monotone" dataKey={m.name} stroke={["#F47735","#A47A24","#64748B","#B66B3D","#6E8C71"][i]} dot={{r:3}} strokeWidth={2}/>)}</LineChart></ResponsiveContainer></div></section>}

  <section className="panel mc-walk-exercise mc-photo-case">
   <div className="mc-walk-math-visual" role="img" aria-label="Schéma mathématique d'une marche aléatoire sur les entiers : positions successives et incréments plus un ou moins un"><svg viewBox="0 0 960 300" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="walkGrid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#DCE5EF" strokeWidth="1"/></pattern><marker id="walkArrow" markerWidth="8" markerHeight="8" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="none" stroke="#F47735" strokeWidth="1.2"/></marker></defs><rect width="960" height="300" rx="16" fill="#F7FAFD"/><rect width="960" height="300" rx="16" fill="url(#walkGrid)"/><text x="34" y="36" fill="#173653" fontSize="17" fontWeight="700">Marche aléatoire symétrique sur ℤ</text><text x="34" y="60" fill="#68798A" fontSize="12">S₀ = 0 · Xᵢ ∈ {"-1, +1"} · P(Xᵢ = +1) = P(Xᵢ = -1) = 1/2</text><line x1="55" y1="205" x2="905" y2="205" stroke="#A9B8C8" strokeWidth="2"/><g fill="#64748B" fontSize="11" textAnchor="middle"><text x="120" y="228">-3</text><text x="240" y="228">-2</text><text x="360" y="228">-1</text><text x="480" y="228">0</text><text x="600" y="228">+1</text><text x="720" y="228">+2</text><text x="840" y="228">+3</text></g><g stroke="#CBD5E1" strokeWidth="1"><path d="M120 195v20M240 195v20M360 195v20M480 195v20M600 195v20M720 195v20M840 195v20"/></g><path d="M480 185 L600 145 L480 105 L360 65 L480 25" fill="none" stroke="#F47735" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/><g fill="#FFFFFF" stroke="#F47735" strokeWidth="3"><circle cx="480" cy="185" r="7"/><circle cx="600" cy="145" r="7"/><circle cx="480" cy="105" r="7"/><circle cx="360" cy="65" r="7"/><circle cx="480" cy="25" r="7"/></g><g fill="#173653" fontSize="12" fontWeight="600"><text x="495" y="181">S₀=0</text><text x="615" y="141">S₁=1</text><text x="495" y="101">S₂=0</text><text x="375" y="61">S₃=-1</text><text x="495" y="22">S₄=0</text></g><path d="M480 185 Q540 165 600 145" fill="none" stroke="#F47735" strokeWidth="1.5" strokeDasharray="4 4" markerEnd="url(#walkArrow)"/><text x="34" y="270" fill="#173653" fontSize="13" fontWeight="600">Un pas à chaque instant : +1 ou -1</text><text x="925" y="270" textAnchor="end" fill="#68798A" fontSize="12">Trajectoire illustrative, non issue d'une mesure réelle</text></svg></div><div className="mc-photo-caption">Représentation mathématique : une trajectoire discrète sur les entiers, construite à partir d'incréments indépendants de valeur -1 ou +1.</div><div className="eyebrow">EXERCICE 02 · PROCESSUS STOCHASTIQUE</div>
   <h2>Simulation Monte-Carlo d’une marche aléatoire</h2>
   <p>On considère une marche aléatoire symétrique sur ℤ, qui part de S₀ = 0. À chaque étape, le marcheur avance d’un pas (+1) ou recule d’un pas (-1), avec probabilités égales et indépendamment des étapes précédentes.</p>
   <div className="mc-equation">Sₙ = X₁ + ··· + Xₙ, &nbsp; P(Xᵢ=1)=P(Xᵢ=-1)=1/2</div>
   <div className="mc-walk-theory"><article><b>E(Sₙ)=0</b><span>La marche est centrée : aucun sens n’est privilégié.</span></article><article><b>Var(Sₙ)=n</b><span>La dispersion augmente avec le nombre de pas.</span></article><article><b>E(Sₙ²)=n</b><span>Conséquence directe de l’indépendance des incréments.</span></article></div>
   <div className="mc-grid mc-walk-grid"><div className="panel"><div className="panel-icon"><Activity/></div><h3>Paramètres de l’expérience</h3>
    <label className="field-label">Nombre de pas par trajectoire <strong>{walkSteps}</strong><input type="range" min="20" max="500" step="10" value={walkSteps} onChange={e=>setWalkSteps(+e.target.value)}/></label>
    <label className="field-label">Nombre de trajectoires M <strong>{walkPaths}</strong><input type="range" min="3" max="40" step="1" value={walkPaths} onChange={e=>setWalkPaths(+e.target.value)}/></label>
    <button className="primary full" onClick={runWalk}><Play size={15}/> Simuler la marche aléatoire</button>
    <p className="micro-note">Chaque clic génère de nouvelles trajectoires indépendantes. La simulation est distincte de l’exercice d’intégration ci-dessus.</p>
   </div><div className="panel"><div className="eyebrow">INTERPRÉTATION</div><h3>Que faut-il observer ?</h3><ul className="mc-walk-list"><li>Chaque trajectoire est une succession de pas ±1.</li><li>Les positions finales fluctuent autour de zéro.</li><li>La variance empirique se rapproche de n lorsque M augmente.</li><li>Une seule trajectoire ne suffit pas à vérifier la loi théorique.</li></ul></div></div>
   {walkResult&&<div className="panel wide mc-result-panel"><div className="eyebrow">RÉSULTATS DE LA SIMULATION</div><h3>Trajectoires simulées et positions finales</h3><div className="mc-result-cards"><article><small>Moyenne empirique Sₙ</small><b>{walkResult.avg.toFixed(3)}</b><span>Théorie : 0</span></article><article><small>Variance empirique Sₙ</small><b>{walkResult.variance.toFixed(3)}</b><span>Théorie : {walkSteps}</span></article><article><small>Trajectoires</small><b>{walkPaths}</b><span>{walkSteps} pas chacune</span></article></div><div className="chart mc-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={walkResult.trajectory}><CartesianGrid stroke="#E4E7EC" strokeDasharray="3 3"/><XAxis dataKey="step" label={{value:"Étape",position:"insideBottom",offset:-4}}/><YAxis label={{value:"Position Sₙ",angle:-90,position:"insideLeft"}}/><Tooltip/><Legend/>{Array.from({length:walkPaths},(_,i)=><Line key={i} type="linear" dataKey={`P${i+1}`} dot={false} stroke={["#F47735","#A47A24","#64748B","#B66B3D","#6E8C71"][i%5]} strokeWidth={1.5} isAnimationActive={true}/>)}</LineChart></ResponsiveContainer></div><div className="chart mc-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={walkResult.hist}><CartesianGrid stroke="#E4E7EC" strokeDasharray="3 3"/><XAxis dataKey="interval" tick={{fontSize:10}}/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="count" fill="#F47735" name="Nombre de trajectoires"/></BarChart></ResponsiveContainer></div><p className="source-teaching-note">La moyenne et la variance observées changent d’une simulation à l’autre. Avec davantage de trajectoires, les statistiques empiriques deviennent généralement plus stables, sans être exactement égales aux valeurs théoriques.</p></div>}
   <section className="example-code-details"><div className="original-code-toolbar"><b><Code2 size={15}/> Code R — Exercice 02 : marche aléatoire</b><button type="button" onClick={copyWalkCode}>{walkCopied?<Check size={14}/>:<Copy size={14}/>} {walkCopied?"Copié":"Copier le code"}</button><a className="download-link" href="/monte_carlo_marche_aleatoire.R" download><Download size={14}/> Télécharger le script</a></div><pre className="original-project-code"><code>{walkCode}</code></pre></section>
  </section>
  <section className="panel f1-case-study mc-photo-case">
   <img className="mc-example-photo" src="https://en.emirates7.com/image.php?c=3585144&size=&token=33dd39e4331376556e3eb2024500fdb3" alt="Circuit automobile Yas Marina à Abou Dhabi"/><div className="mc-photo-caption">Circuit Yas Marina, Abou Dhabi — photographie illustrative du contexte de course automobile.</div><div className="eyebrow">APPLICATION RÉELLE · SPORT AUTOMOBILE ET OPTIMISATION</div>
   <h2>Monte-Carlo en Formule 1 : Abu Dhabi 2021</h2>
   <div className="f1-race-animation" aria-live="polite">
    <div className="f1-track-visual"><div className="f1-track-line"/><span className="f1-car f1-car-redbull">RB</span><span className="f1-car f1-car-mercedes">HAM</span><span className="f1-safety-marker">SC</span></div>
    <div className="f1-animation-copy"><span className="eyebrow">RECONSTITUTION PÉDAGOGIQUE · {f1Stages[f1Step].lap}</span><b>{f1Stages[f1Step].title}</b><p>{f1Stages[f1Step].detail}</p><div className="f1-animation-dots">{f1Stages.map((stage,i)=><button key={stage.lap+i} className={i===f1Step?"active":""} onClick={()=>setF1Step(i)} aria-label={`Afficher étape ${i+1}`}/>)}</div></div>
   </div>
   <p className="f1-lead">La stratégie de course dépend d'événements incertains : apparition d'une voiture de sécurité, durée d'un arrêt, performance restante des pneus et nombre de tours à parcourir. La recherche en stratégie Formule 1 utilise des méthodes de planification et d'échantillonnage Monte-Carlo pour explorer ces scénarios et comparer des décisions de arrêt aux stands.</p>
   <div className="f1-context-grid">
    <article><b>Événement réel</b><span>Grand Prix d’Abou Dhabi · 12 décembre 2021</span></article>
    <article><b>Incertitude clé</b><span>voiture de sécurité, état des pneus et fenêtre d'arrêt</span></article>
    <article><b>Question stratégique</b><span>S'arrêter maintenant ou rester en piste ?</span></article>
   </div>
   <div className="f1-research-note"><BookOpen size={18}/><p><b>Fondement scientifique.</b> Des travaux de recherche présentés en 2021 sur la planification de stratégies Formule 1 étudient l'identification de stratégies de course, notamment les décisions de arrêt aux stands, avec des approches de simulation et d'échantillonnage Monte-Carlo. Abu Dhabi 2021 sert ici de cas d'étude historique ; cette démonstration n'affirme pas que l'une des équipes a utilisé exactement notre modèle pendant cette course.</p></div>
   <div className="eyebrow f1-sim-label">SIMULATEUR INTERACTIF · MODÈLE PÉDAGOGIQUE</div>
   <h3>Comparer deux décisions sous incertitude</h3>
   <p>Le simulateur génère des courses hypothétiques. Il compare un arrêt pendant une neutralisation (si elle survient) à une stratégie de maintien en piste. Les valeurs sont des hypothèses modifiables pour apprendre la méthode, pas des télémétries officielles de 2021.</p>
   <div className="f1-controls">
    <label className="field-label">Nombre de scénarios <strong>{f1Runs.toLocaleString("fr-FR")}</strong><input type="range" min="1000" max="50000" step="1000" value={f1Runs} onChange={e=>setF1Runs(+e.target.value)}/></label>
    <label className="field-label">Probabilité d'une voiture de sécurité <strong>{(safetyCarProb*100).toFixed(0)} %</strong><input type="range" min="0.05" max="0.8" step="0.05" value={safetyCarProb} onChange={e=>setSafetyCarProb(+e.target.value)}/></label>
    <label className="field-label">Temps d'arrêt sous voiture de sécurité <strong>{pitLoss.toFixed(0)} s</strong><input type="range" min="8" max="25" step="1" value={pitLoss} onChange={e=>setPitLoss(+e.target.value)}/></label>
    <label className="field-label">Gain moyen des pneus frais par tour <strong>{tyreGain.toFixed(2)} s</strong><input type="range" min="0.05" max="0.8" step="0.05" value={tyreGain} onChange={e=>setTyreGain(+e.target.value)}/></label>
   </div>
   <button className="primary" onClick={()=>{
    let pitWins=0,stayWins=0; const bins=[];
    for(let i=0;i<f1Runs;i++){
      const sc=Math.random()<safetyCarProb;
      const laps=3+Math.floor(Math.random()*8);
      const pitGreenLoss=22+Math.random()*5;
      const pitNeutralLoss=pitLoss+Math.random()*3;
      const tyreBenefit=tyreGain*laps*(0.7+Math.random()*0.6);
      const randomTraffic=(Math.random()-0.5)*5;
      const pitDelta=(sc?pitNeutralLoss:pitGreenLoss)-tyreBenefit+randomTraffic;
      if(pitDelta<0)pitWins++;else stayWins++;
      bins.push(pitDelta);
    }
    const meanDelta=bins.reduce((a,b)=>a+b,0)/bins.length;
    const sorted=bins.sort((a,b)=>a-b);
    setF1Result({pitWins,stayWins,meanDelta,median:sorted[Math.floor(sorted.length/2)],runs:f1Runs});
   }}><Play size={16}/> Simuler {f1Runs.toLocaleString("fr-FR")} scénarios</button>
   {f1Result&&<div className="f1-results">
    <div className="f1-result-cards"><article><small>Scénarios favorables à l'arrêt</small><b>{(100*f1Result.pitWins/f1Result.runs).toFixed(1)} %</b></article><article><small>Scénarios favorables au maintien</small><b>{(100*f1Result.stayWins/f1Result.runs).toFixed(1)} %</b></article><article><small>Écart moyen estimé (arrêt - maintien)</small><b>{f1Result.meanDelta.toFixed(2)} s</b></article></div>
    <p>Médiane de l'écart simulé : <b>{f1Result.median.toFixed(2)} s</b>. Un écart négatif favorise l'arrêt ; un écart positif favorise le maintien en piste. Ces proportions dépendent entièrement des hypothèses choisies.</p>
   </div>}
   <div className="f1-method"><b>La logique Monte-Carlo</b><span>1. Tirer aléatoirement l'apparition ou non d'une voiture de sécurité.</span><span>2. Générer le nombre de tours et les gains/pertes de temps.</span><span>3. Calculer l'écart entre les deux décisions.</span><span>4. Répéter des milliers de fois et estimer la fréquence des scénarios favorables.</span></div>
   <div className="example-code-head"><b><Code2 size={16}/> Code R autonome — Formula 1</b><div className="source-actions"><button className="copy-btn" onClick={()=>copyExtra(f1Code,"f1")}>{extraCopied==="f1"?<Check size={14}/>:<Copy size={14}/>} {extraCopied==="f1"?"Copié":"Copier le code"}</button><a className="download-link" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(f1Code)} download="formula1_pit_stop_proba_lab.R"><Download size={14}/> Télécharger .R</a></div></div><pre className="project-risk-code"><code>{f1Code}</code></pre>
   <div className="source-teaching-note"><b>Défi étudiant :</b> faites varier la probabilité de Safety Car entre 10 %, 35 % et 60 %. Dans quels scénarios le Pit Stop devient-il plus intéressant ?</div>
   <div className="f1-sources"><b>Référence de recherche</b><a href="https://scholar.google.com/scholar?q=Online+Planning+for+Formule 1+Race+Strategy+Identification" target="_blank" rel="noreferrer">Rechercher l'étude « Online Planning for Formule 1 Race Strategy Identification » (2021)</a><a href="https://www.formula1.com/en/results/2021/races/1102/abu-dhabi/race-result" target="_blank" rel="noreferrer">Formule 1 — Grand Prix d’Abou Dhabi 2021, résultats officiels</a></div>
  </section>

  <section className="panel project-risk-case mc-photo-case">
   <img className="mc-example-photo" src="https://static.wixstatic.com/media/262de9_324a3698c83448af86a12c4a7ed0082b~mv2.webp/v1/fill/w_1600,h_900,al_c,q_85/262de9_324a3698c83448af86a12c4a7ed0082b~mv2.webp" alt="Nuages d’orage et pluie au-dessus d’un paysage"/><div className="mc-photo-caption">Photographie illustrative : nuages orageux et précipitations.</div><div className="eyebrow">APPLICATION MÉTÉOROLOGIQUE · MODÉLISATION DE L’INCERTITUDE</div>
   <h2>Prévision météorologique par Monte-Carlo</h2>
   <p className="project-risk-lead">La météo est incertaine : une température prévue n’est pas une valeur certaine et la pluie peut survenir ou non. On génère des milliers de scénarios possibles à partir d’une température moyenne, d’une incertitude et d’une probabilité de précipitation. On obtient ainsi une prévision probabiliste plutôt qu’une seule valeur.</p>
   <div className="source-explain-grid mc-explain-grid weather-explain-grid">
    <article><b>Qu'est-ce qu'on prévoit ?</b><p>On ne cherche pas à deviner une température exacte. On construit un ensemble de valeurs possibles autour d'une prévision moyenne.</p></article>
    <article><b>Pourquoi une loi normale ?</b><p>On suppose ici que l'erreur de température suit approximativement une loi normale N(μ, σ²). μ est la prévision centrale et σ mesure l'incertitude.</p></article>
    <article><b>Comment modéliser la pluie ?</b><p>La variable pluie vaut 1 si la pluie survient et 0 sinon. C'est une loi de Bernoulli de paramètre p. La quantité de pluie est ensuite simulée conditionnellement à la pluie.</p></article>
    <article><b>Que signifient les résultats ?</b><p>L'intervalle 5 %–95 % contient 90 % des températures simulées. La fréquence de pluie estime P(pluie), et non une certitude météorologique.</p></article>
   </div>
   <div className="mc-equation">T ~ N(μ, σ²) &nbsp; ; &nbsp; R ~ Bernoulli(p) &nbsp; ; &nbsp; P(pluie) ≈ (1/N) Σ 1(Rᵢ=1)</div>
   <p className="source-teaching-note"><b>Exemple :</b> si μ = 22 °C, σ = 3 °C et p = 0,35, chaque scénario génère une température possible et décide si la pluie survient. Après 20 000 scénarios, on résume la distribution au lieu de présenter une seule valeur. Ce modèle est pédagogique : il ne lit pas de données météo réelles.</p>
   <div className="project-risk-steps">
    <article><b>01 · Paramétrer</b><span>Entrer la température moyenne prévue, son incertitude et la probabilité de pluie.</span></article>
    <article><b>02 · Simuler</b><span>Tirer des températures selon une loi normale et l’occurrence de pluie selon une loi de Bernoulli.</span></article>
    <article><b>03 · Répéter</b><span>Créer des milliers de scénarios météorologiques indépendants.</span></article>
    <article><b>04 · Prévoir</b><span>Estimer un intervalle de température, la probabilité de pluie et le risque de fortes précipitations.</span></article>
   </div>
   <div className="project-risk-controls">
    <label className="field-label">Nombre de scénarios <strong>{weatherRuns.toLocaleString("fr-FR")}</strong><input type="range" min="1000" max="50000" step="1000" value={weatherRuns} onChange={e=>setWeatherRuns(+e.target.value)}/></label>
    <label className="field-label">Température moyenne <strong>{weatherTemp} °C</strong><input type="range" min="-5" max="40" step="1" value={weatherTemp} onChange={e=>setWeatherTemp(+e.target.value)}/></label>
    <label className="field-label">Incertitude (écart-type) <strong>{weatherSd} °C</strong><input type="range" min="1" max="8" step="0.5" value={weatherSd} onChange={e=>setWeatherSd(+e.target.value)}/></label>
    <label className="field-label">Probabilité initiale de pluie <strong>{rainChance} %</strong><input type="range" min="0" max="100" step="5" value={rainChance} onChange={e=>setRainChance(+e.target.value)}/></label>
    <button className="primary" onClick={runProjectRisk}><Play size={16}/> Générer les scénarios météorologiques</button>
   </div>
   {weatherResult&&<div className="project-risk-results">
    <article><small>Température moyenne simulée</small><b>{weatherResult.mean.toFixed(1)} °C</b></article>
    <article><small>Intervalle central à 90 %</small><b>{weatherResult.low.toFixed(1)} à {weatherResult.high.toFixed(1)} °C</b></article>
    <article><small>Probabilité empirique de pluie</small><b>{weatherResult.rain.toFixed(1)} %</b></article>
    <article><small>Précipitations moyennes</small><b>{weatherResult.rainMean.toFixed(1)} mm</b></article>
    <article><small>Risque de pluie supérieure à 5 mm</small><b>{weatherResult.heavy.toFixed(1)} %</b></article>
   </div>}
   <div className="example-code-head"><b><Code2 size={16}/> Script R complet — visible et copiable</b><div className="source-actions"><a className="download-link" href="/monte_carlo_prevision_meteo.R" download><Download size={14}/> Télécharger .R</a><button className="copy-btn" onClick={copyProjectCode}><Copy size={14}/> Copier le code</button></div></div>
   <pre className="project-risk-code"><code>{projectCode}</code></pre>
   <p className="probability-note">Démonstration pédagogique : les paramètres doivent être calibrés avec des observations et des prévisions météorologiques locales. Ce modèle simplifié ne remplace pas un service météorologique opérationnel et ne tient pas compte des dépendances spatiales ou temporelles.</p>
  </section>
  <section className="panel mc-extra-case mc-photo-case">
   <div className="eyebrow">NOUVELLE APPLICATION · PROBABILITÉS ET ESPÉRANCE</div><h2>Casino — Roulette européenne</h2>
   <p>Une roulette européenne comporte 37 cases : 18 rouges, 18 noires et un zéro vert. On mise une unité sur rouge : le gain net vaut +1 si rouge sort, et −1 sinon. La question est : que devient le capital après de nombreuses parties ?</p>
   <div className="mc-equation">E(X) = (18/37)(+1) + (19/37)(−1) = −1/37</div>
   <div className="source-explain-grid mc-explain-grid"><article><b>Variable aléatoire X</b><p>Gain net d'une mise sur rouge lors d'un tour.</p></article><article><b>Espérance négative</b><p>En moyenne, le joueur perd 1/37 d'unité par mise, à long terme.</p></article><article><b>Fluctuations</b><p>Un joueur peut gagner sur une courte série ; cela ne change pas l'espérance.</p></article></div>
   <div className="project-risk-controls">
    <label className="field-label">Nombre de joueurs <strong>{casinoPlayers}</strong><input type="range" min="100" max="5000" step="100" value={casinoPlayers} onChange={e=>setCasinoPlayers(+e.target.value)}/></label>
    <label className="field-label">Parties par joueur <strong>{casinoSpins}</strong><input type="range" min="10" max="500" step="10" value={casinoSpins} onChange={e=>setCasinoSpins(+e.target.value)}/></label>
    <label className="field-label">Capital initial <strong>{casinoCapital}</strong><input type="range" min="20" max="500" step="10" value={casinoCapital} onChange={e=>setCasinoCapital(+e.target.value)}/></label>
    <button className="primary" onClick={runCasino}><Play size={16}/> Simuler les joueurs</button>
   </div>
   {casinoResult&&<div className="project-risk-results"><article><small>Capital final moyen</small><b>{casinoResult.mean.toFixed(2)}</b></article><article><small>Joueurs bénéficiaires</small><b>{casinoResult.profit.toFixed(1)} %</b></article><article><small>Capital épuisé</small><b>{casinoResult.ruin.toFixed(1)} %</b></article></div>}
   <div className="example-code-head"><b><Code2 size={16}/> Code R autonome — Casino</b><div className="source-actions"><button className="copy-btn" onClick={()=>copyExtra(casinoCode,"casino")}>{extraCopied==="casino"?<Check size={14}/>:<Copy size={14}/>} {extraCopied==="casino"?"Copié":"Copier le code"}</button><a className="download-link" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(casinoCode)} download="casino_roulette_proba_lab.R"><Download size={14}/> Télécharger .R</a></div></div><pre className="project-risk-code"><code>{casinoCode}</code></pre>
   <div className="source-teaching-note"><b>Défi étudiant :</b> comparez 10, 100 et 500 parties. La proportion de joueurs gagnants doit-elle forcément être nulle ? Expliquez la différence entre espérance et résultat individuel.</div>
  </section>
  <section className="panel mc-extra-case mc-photo-case">
   <div className="eyebrow">NOUVELLE APPLICATION · PROCESSUS DE POISSON ET FILES D'ATTENTE</div><h2>Aéroport — Simulation d'une file M/M/c</h2>
   <p>Des passagers arrivent à l'aéroport à des instants aléatoires et attendent qu'un guichet soit libre. On suppose que les arrivées suivent un processus de Poisson de taux λ et que les durées de service suivent une loi exponentielle de taux μ par guichet.</p>
   <div className="mc-equation">ρ = λ / (cμ) &nbsp; ; &nbsp; stabilité : ρ &lt; 1</div>
   <div className="source-explain-grid mc-explain-grid"><article><b>λ — Arrivées</b><p>Nombre moyen de passagers arrivant par minute.</p></article><article><b>μ — Service</b><p>Nombre moyen de passagers servis par minute par guichet.</p></article><article><b>c — Guichets</b><p>Nombre de serveurs travaillant en parallèle.</p></article><article><b>Temps d'attente</b><p>Différence entre l'instant de début du service et l'instant d'arrivée.</p></article></div>
   <div className="project-risk-controls">
    <label className="field-label">Taux d'arrivée λ <strong>{airportLambda} passagers/min</strong><input type="range" min="2" max="35" step="1" value={airportLambda} onChange={e=>setAirportLambda(+e.target.value)}/></label>
    <label className="field-label">Taux de service μ <strong>{airportMu} passagers/min/guichet</strong><input type="range" min="3" max="25" step="1" value={airportMu} onChange={e=>setAirportMu(+e.target.value)}/></label>
    <label className="field-label">Nombre de guichets c <strong>{airportServers}</strong><input type="range" min="1" max="6" step="1" value={airportServers} onChange={e=>setAirportServers(+e.target.value)}/></label>
    <label className="field-label">Nombre de passagers <strong>{airportN.toLocaleString("fr-FR")}</strong><input type="range" min="500" max="10000" step="500" value={airportN} onChange={e=>setAirportN(+e.target.value)}/></label>
    <button className="primary" onClick={runAirport}><Play size={16}/> Simuler la file d'attente</button>
   </div>
   {airportResult&& (airportResult.error?<p className="prob-error">{airportResult.error}</p>:<div className="project-risk-results"><article><small>Occupation ρ</small><b>{(100*airportResult.rho).toFixed(1)} %</b></article><article><small>Attente moyenne</small><b>{airportResult.mean.toFixed(3)} min</b></article><article><small>Attente médiane</small><b>{airportResult.median.toFixed(3)} min</b></article><article><small>Passagers ayant attendu</small><b>{airportResult.prob.toFixed(1)} %</b></article></div>)}
   <div className="example-code-head"><b><Code2 size={16}/> Code R autonome — Airport M/M/c</b><div className="source-actions"><button className="copy-btn" onClick={()=>copyExtra(airportCode,"airport")}>{extraCopied==="airport"?<Check size={14}/>:<Copy size={14}/>} {extraCopied==="airport"?"Copié":"Copier le code"}</button><a className="download-link" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(airportCode)} download="airport_queue_mm_c_proba_lab.R"><Download size={14}/> Télécharger .R</a></div></div><pre className="project-risk-code"><code>{airportCode}</code></pre>
   <div className="source-teaching-note"><b>Défi étudiant :</b> gardez λ et μ fixes, puis comparez 1, 2, 3 et 4 guichets. Observez comment l'occupation et l'attente changent. Pourquoi une file avec ρ ≥ 1 n'est-elle pas stable ?</div>
  </section>
  <section className="panel mc-learning-note"><Sparkles size={18}/><div><b>Nouvelle activité — Challenge Monte-Carlo</b><p>Choisissez une expérience, formulez une hypothèse avant de lancer la simulation, changez un seul paramètre, puis comparez le résultat à votre hypothèse. Notez le seed et les paramètres pour rendre l'expérience reproductible.</p><p className="micro-note">Règle scientifique : distinguer toujours les hypothèses du modèle, les valeurs simulées et les données réelles.</p></div></section>
  <section className="panel mc-learning-note"><BookOpen size={18}/><div><b>À retenir</b><p>Comparer les estimateurs sur plusieurs répétitions est essentiel : une estimation isolée ne suffit pas pour conclure qu'une méthode est meilleure. Le RMSE permet d'évaluer ensemble biais et variabilité pour une configuration donnée.</p><a className="download-link" href="/monte_carlo_extensions(2).R" download><Download size={15}/> Télécharger le fichier source original pour RStudio</a></div></section>
 </div>;
}
