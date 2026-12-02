import React, { useEffect, useMemo, useState } from "react";
import { Activity, Play, Copy, Check, Download, RefreshCw, Target, BookOpen, Code2, ArrowRight, Maximize2, Minimize2 } from "lucide-react";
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
  {id:"antithetic",name:"Antithétique",formula:"Y = [f(U) + f(1−U)] / 2",idea:"Associe U et 1−U afin de réduire la variance lorsque les deux contributions sont négativement corrélées."},
  {id:"control",name:"Variable de contrôle",formula:"g(U) = e⁻ᵁ ; E[g(U)] = 1−e⁻¹",idea:"Exploite une variable corrélée dont l'espérance est connue pour corriger l'estimation."},
  {id:"importance",name:"Importance sampling",formula:"q(x) = e⁻ˣ / (1−e⁻¹), x ∈ [0,1]",idea:"Échantillonne selon une densité adaptée à l'intégrande et utilise le poids correspondant."}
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
 const [sourceFullscreen,setSourceFullscreen]=useState(false);
 const [f1Runs,setF1Runs]=useState(10000);
 const [safetyCarProb,setSafetyCarProb]=useState(0.35);
 const [pitLoss,setPitLoss]=useState(12);
 const [tyreGain,setTyreGain]=useState(0.35);
 const [f1Result,setF1Result]=useState(null);
 useEffect(()=>{
  if(!sourceFullscreen)return;
  const onKeyDown=(event)=>{if(event.key==="Escape")setSourceFullscreen(false);};
  window.addEventListener("keydown",onKeyDown);
  return ()=>window.removeEventListener("keydown",onKeyDown);
 },[sourceFullscreen]);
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
 return <div>
  <div className="page-intro"><div className="eyebrow">MODULE 07 · EXPÉRIMENTATION NUMÉRIQUE</div><h1>Monte-Carlo <em>Lab.</em></h1><p>Comparer cinq estimateurs pour approximer une intégrale et étudier leur précision, leur variance et leur convergence.</p></div>
  <section className={`panel source-first-panel mc-original-source source-code-panel ${sourceFullscreen?"source-code-fullscreen":""}`}>
   <div className="source-panel-head"><div><div className="eyebrow">CODE FIRST · SCRIPT ORIGINAL FOURNI</div><h2>Lire le script Monte-Carlo</h2><p>Le code original est présenté avant les expériences. Parcourez-le par blocs et identifiez les cinq estimateurs avant d’observer les résultats.</p></div><div className="source-actions"><button className="copy-btn" onClick={async()=>{try{await navigator.clipboard.writeText(monteCarloOriginalSource);setCopied(true);window.setTimeout(()=>setCopied(false),1500)}catch{setCopied(false)}}}>{copied?<Check size={14}/>:<Copy size={14}/>} {copied?"Copié":"Copier le code"}</button><a className="download-link" href="/monte_carlo_extensions(2).R" download><Download size={15}/> Télécharger le script original</a></div></div>
   <div className="source-file-label"><Code2 size={15}/><b>monte_carlo_extensions(2).R</b><span>{monteCarloOriginalSource.split("\n").length} lignes · R</span><button type="button" className="source-fullscreen-btn" onClick={()=>setSourceFullscreen(v=>!v)} aria-label={sourceFullscreen?"Quitter le plein écran":"Afficher le code en plein écran"}>{sourceFullscreen?<Minimize2 size={16}/>:<Maximize2 size={16}/>}<span>{sourceFullscreen?"Quitter":"Plein écran"}</span></button></div>
   <div className="source-code-scroll" tabIndex="0" aria-label="Code source Monte Carlo"><pre>{monteCarloOriginalSource.replace(/\r/g,"").split("\n").map((line,i)=><span className="source-code-line" key={i}><i>{String(i+1).padStart(3,"0")}</i><code>{renderRLine(line || " ")}</code></span>)}</pre></div>
  </section>
  <section className="panel source-explain-panel"><div className="eyebrow">EXPLICATION · STRUCTURE MATHÉMATIQUE</div><h2>Comprendre les étapes du programme</h2><div className="mc-flow"><div><b>01</b><strong>Génération aléatoire</strong><span>Créer U uniforme ou X exponentielle selon la méthode.</span></div><ArrowRight/><div><b>02</b><strong>Estimateurs</strong><span>Construire les cinq estimateurs de la même intégrale.</span></div><ArrowRight/><div><b>03</b><strong>Répétitions</strong><span>Répéter les expériences pour mesurer biais et variance.</span></div><ArrowRight/><div><b>04</b><strong>Comparaison</strong><span>Comparer RMSE, convergence et précision.</span></div></div><div className="source-explain-grid mc-explain-grid"><article><b>Uniforme</b><p><code>mean(f(U))</code> : moyenne des valeurs de l’intégrande sur des tirages uniformes.</p></article><article><b>Exponentielle</b><p><code>rexp()</code> génère X ; la contribution est nulle si X dépasse 1.</p></article><article><b>Antithétique</b><p>Associe U et 1−U pour exploiter leur dépendance et chercher à réduire la variance.</p></article><article><b>Variable de contrôle</b><p>Utilise <code>exp(-U)</code> dont l’espérance est connue, avec un coefficient de correction.</p></article><article><b>Importance sampling</b><p>Change la densité d’échantillonnage et applique le poids correspondant.</p></article></div><p className="source-teaching-note">Après cette lecture, lancez les simulations : même budget d’échantillonnage pour comparer les estimateurs, puis étude du RMSE en fonction de n.</p></section>
  <section className="panel source-explain-panel mc-real-world-examples">
   <div className="eyebrow">APPLICATIONS CONCRÈTES · COMPRENDRE AVANT DE SIMULER</div>
   <h2>Monte-Carlo dans des situations réelles</h2>
   <p className="mc-examples-intro">La méthode Monte-Carlo consiste à répéter un grand nombre de scénarios aléatoires pour estimer une probabilité, une moyenne ou un risque. On ne prédit pas exactement le futur : on mesure plusieurs futurs possibles à partir d'hypothèses explicites.</p>

   <article className="mc-teaching-example">
    <div className="mc-example-heading"><span>01</span><div><h3>Prévision météorologique par Monte-Carlo</h3><small>Incertitude · scénarios de température · probabilité de pluie</small></div></div>
    <p><b>L'idée :</b> une prévision météo n'est pas une certitude. La température prévue demain peut varier autour d'une valeur centrale. Au lieu de donner un seul résultat, on génère des milliers de journées possibles.</p>
    <div className="source-explain-grid">
     <article><b>Étape 1 — Définir les hypothèses</b><p>Supposons une température prévue de 22 °C avec une incertitude de 2 °C. On modélise les températures possibles par une loi normale N(22, 2²). Pour la pluie, on suppose ici une probabilité illustrative de 30 %.</p></article>
     <article><b>Étape 2 — Simuler</b><p>R génère 10 000 températures et 10 000 événements pluie/non-pluie. Chaque ligne représente un scénario météorologique possible pour demain.</p></article>
     <article><b>Étape 3 — Résumer</b><p>On calcule la température moyenne simulée, un intervalle central à 95 % et la fréquence des scénarios pluvieux.</p></article>
     <article><b>Étape 4 — Interpréter</b><p>Si 2 980 scénarios sur 10 000 contiennent de la pluie, l'estimation Monte-Carlo est 29,8 %. Ce n'est pas une prévision officielle : les paramètres sont fictifs et servent à apprendre la méthode.</p></article>
    </div>
    <div className="formula mc-teaching-formula">T ~ N(22, 2²) ; P(pluie) = 0,30 ; P̂(pluie) = nombre de scénarios pluvieux / 10 000</div>
    <button className="copy-btn" onClick={()=>navigator.clipboard.writeText(`# PRÉVISION MÉTÉOROLOGIQUE — DÉMONSTRATION MONTE-CARLO\nset.seed(123)\nn <- 10000\ntemperature <- rnorm(n, mean = 22, sd = 2)\npluie <- rbinom(n, size = 1, prob = 0.30)\ncat(\"Température moyenne simulée :\", mean(temperature), \"°C\\\\n\")\ncat(\"Intervalle central 95 % :\", quantile(temperature, c(0.025, 0.975)), \"°C\\\\n\")\ncat(\"Probabilité simulée de pluie :\", mean(pluie) * 100, \"%\\\\n\")\nhist(temperature, breaks = 30, col = \"skyblue\", main = \"Températures possibles demain\", xlab = \"Température (°C)\")`)}><Copy size={14}/> Copier le code R météo</button>
   </article>

   <article className="mc-teaching-example">
    <div className="mc-example-heading"><span>02</span><div><h3>Formula 1 — stratégie Pit Stop</h3><small>Optimisation · décision sous incertitude</small></div></div>
    <p><b>L'idée :</b> une équipe doit choisir entre rester en piste ou rentrer aux stands. Le temps perdu dépend de la Safety Car, du trafic et du gain apporté par les pneus neufs. On simule des milliers de scénarios et on compte la fréquence où chaque décision est meilleure.</p>
    <p><b>À comprendre :</b> une probabilité élevée de scénario favorable ne garantit pas la victoire dans une course réelle. Le résultat dépend des hypothèses du modèle, qui ne remplace pas les données télémétriques d'une écurie.</p>
   </article>

   <article className="mc-teaching-example">
    <div className="mc-example-heading"><span>03</span><div><h3>Intégration Monte-Carlo</h3><small>Estimation numérique · convergence · variance</small></div></div>
    <p><b>L'idée :</b> on veut calculer une intégrale difficile. On tire des points au hasard dans [0,1], on évalue la fonction en ces points, puis on prend la moyenne. Plus le nombre de tirages augmente, plus l'estimation tend généralement à se stabiliser.</p>
    <div className="formula mc-teaching-formula">∫₀¹ f(x) dx = E[f(U)] avec U ~ Uniforme(0,1)</div>
    <p>Dans le laboratoire, cinq estimateurs sont comparés : uniforme, exponentiel, antithétique, variable de contrôle et importance sampling. Le RMSE mesure l'erreur globale moyenne par rapport à la référence numérique.</p>
   </article>

   <article className="mc-teaching-example">
    <div className="mc-example-heading"><span>04</span><div><h3>Random Walk — marche aléatoire</h3><small>Processus stochastique · trajectoires possibles</small></div></div>
    <p><b>L'idée :</b> une personne commence à la position 0. À chaque étape, elle avance d'une unité ou recule d'une unité avec la même probabilité. Une trajectoire est imprévisible, mais des milliers de trajectoires révèlent le comportement global du processus.</p>
    <div className="formula mc-teaching-formula">S₀ = 0 ; Sₙ = X₁ + ··· + Xₙ ; P(Xᵢ=+1)=P(Xᵢ=−1)=1/2</div>
    <button className="copy-btn" onClick={()=>navigator.clipboard.writeText(`# MARCHE ALÉATOIRE — RANDOM WALK\nset.seed(123)\nn_steps <- 200\nn_walks <- 1000\nsteps <- matrix(sample(c(-1, 1), n_steps*n_walks, replace=TRUE), nrow=n_steps)\npositions <- apply(steps, 2, cumsum)\nmatplot(positions[, 1:20], type=\"l\", lty=1, col=adjustcolor(\"steelblue\", 0.5),\n        xlab=\"Étape\", ylab=\"Position\", main=\"20 trajectoires de marche aléatoire\")\ncat(\"Position moyenne finale :\", mean(positions[n_steps, ]), \"\\\\n\")\ncat(\"Variance des positions finales :\", var(positions[n_steps, ]), \"\\\\n\")`)}><Copy size={14}/> Copier le code R Random Walk</button>
   </article>

   <article className="mc-teaching-example">
    <div className="mc-example-heading"><span>05</span><div><h3>Epidemic Simulation — modèle SIR</h3><small>Épidémiologie · propagation d'une infection</small></div></div>
    <p><b>L'idée :</b> la population est divisée en Susceptibles (S), Infectés (I) et Rétablis (R). Chaque jour, des infections et des guérisons se produisent au hasard. On répète le processus pour observer le pic de l'épidémie et le nombre total de personnes touchées.</p>
    <div className="formula mc-teaching-formula">S(t) + I(t) + R(t) = N ; R₀ ≈ β / γ</div>
    <p>Le modèle présenté est une simplification pédagogique : il suppose une population homogène et ne modélise pas les déplacements ou les contacts individuels.</p>
   </article>

   <article className="mc-teaching-example">
    <div className="mc-example-heading"><span>06</span><div><h3>Birthday Paradox — paradoxe des anniversaires</h3><small>Probabilité de collision · intuition contre calcul</small></div></div>
    <p><b>L'idée :</b> dans un groupe de 23 personnes, la probabilité qu'au moins deux partagent un anniversaire dépasse déjà 50 %, en supposant 365 jours équiprobables. La simulation crée des groupes aléatoires et compte ceux où une date se répète.</p>
    <div className="formula mc-teaching-formula">P(collision) = 1 − P(tous les anniversaires différents)</div>
   </article>

   <article className="mc-teaching-example">
    <div className="mc-example-heading"><span>07</span><div><h3>Casino — roulette européenne</h3><small>Espérance · risque · loi des grands nombres</small></div></div>
    <p><b>L'idée :</b> une roulette européenne possède 37 cases : 18 rouges, 18 noires et un zéro. Un pari simple sur rouge gagne 1 unité si rouge sort et perd 1 unité sinon. On simule des joueurs et on observe leur capital final.</p>
    <div className="formula mc-teaching-formula">E(X) = (18/37)(+1) + (19/37)(−1) = −1/37</div>
    <button className="copy-btn" onClick={()=>navigator.clipboard.writeText(`# ROULETTE EUROPÉENNE — MONTE-CARLO\nset.seed(123)\nn_players <- 1000; n_spins <- 100; capital_initial <- 100\n# 1 = rouge (gain +1), -1 = noir ou zéro (perte -1)\nresultats <- matrix(sample(c(1, -1), n_players*n_spins, replace=TRUE,\n                           prob=c(18/37, 19/37)), nrow=n_players)\ncapital_final <- capital_initial + rowSums(resultats)\ncat(\"Capital final moyen :\", mean(capital_final), \"\\\\n\")\ncat(\"Proportion de joueurs gagnants :\", mean(capital_final > capital_initial), \"\\\\n\")\ncat(\"Espérance théorique par mise :\", -1/37, \"\\\\n\")\nhist(capital_final, col=\"darkseagreen\", main=\"Capital final des joueurs\", xlab=\"Capital\")`)}><Copy size={14}/> Copier le code R Casino</button>
   </article>

   <article className="mc-teaching-example">
    <div className="mc-example-heading"><span>08</span><div><h3>Airport — files d'attente M/M/c</h3><small>Processus de Poisson · temps d'attente · capacité</small></div></div>
    <p><b>L'idée :</b> les passagers arrivent de façon aléatoire à l'aéroport et sont servis par plusieurs guichets. On simule les heures d'arrivée et les durées de service, puis on calcule le temps d'attente de chacun.</p>
    <p><b>Interprétation :</b> λ représente le taux d'arrivée, μ le taux de service d'un guichet et c le nombre de guichets. La file est stable lorsque λ &lt; cμ. On compare plusieurs valeurs de c pour voir l'effet de l'ajout de guichets.</p>
    <div className="formula mc-teaching-formula">ρ = λ / (cμ) ; stabilité : ρ &lt; 1</div>
    <button className="copy-btn" onClick={()=>navigator.clipboard.writeText(`# AÉROPORT — FILE M/M/c\nset.seed(123)\nlambda <- 20; mu <- 12; c <- 2; n <- 5000\nif (lambda >= c*mu) stop(\"File instable : lambda doit être inférieur à c*mu\")\narrivees <- cumsum(rexp(n, rate=lambda))\nservices <- rexp(n, rate=mu)\nguichets_libres <- rep(0, c)\nattente <- numeric(n)\nfor (i in seq_len(n)) {\n  j <- which.min(guichets_libres)\n  debut_service <- max(arrivees[i], guichets_libres[j])\n  attente[i] <- debut_service - arrivees[i]\n  guichets_libres[j] <- debut_service + services[i]\n}\ncat(\"Taux d'occupation :\", lambda/(c*mu), \"\\\\n\")\ncat(\"Attente moyenne :\", mean(attente), \"minutes\\\\n\")\ncat(\"Probabilité d'attendre :\", mean(attente > 0), \"\\\\n\")\nhist(attente, breaks=35, col=\"steelblue\", main=\"Temps d'attente à l'aéroport\", xlab=\"Minutes\")`)}><Copy size={14}/> Copier le code R Airport</button>
   </article>
   <div className="source-teaching-note"><b>Conseil pour le cours :</b> pour chaque exemple, demande aux étudiants de formuler une hypothèse, modifier un seul paramètre, exécuter le script R, puis expliquer pourquoi les résultats changent. Les exemples météo, F1 et SIR sont des modèles pédagogiques simplifiés, pas des prévisions opérationnelles.</div>
  </section>
  <section className="panel mc-problem">
   <div className="eyebrow">PROBLÈME À ESTIMER</div><h2>Une intégrale, cinq stratégies d'échantillonnage</h2>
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

  <section className="panel f1-case-study">
   <div className="eyebrow">APPLICATION RÉELLE · MOTORSPORT & OPTIMISATION</div>
   <h2>Monte-Carlo en Formula 1 : Abu Dhabi 2021</h2>
   <p className="f1-lead">La stratégie de course dépend d'événements incertains : apparition d'une Safety Car, durée d'un arrêt, performance restante des pneus et nombre de tours à parcourir. La recherche en stratégie F1 utilise des méthodes de planification et d'échantillonnage Monte-Carlo pour explorer ces scénarios et comparer des décisions de Pit Stop.</p>
   <div className="f1-context-grid">
    <article><b>Événement réel</b><span>Abu Dhabi Grand Prix · 12 décembre 2021</span></article>
    <article><b>Incertitude clé</b><span>Safety Car, état des pneus et fenêtre d'arrêt</span></article>
    <article><b>Question stratégique</b><span>S'arrêter maintenant ou rester en piste ?</span></article>
   </div>
   <div className="f1-research-note"><BookOpen size={18}/><p><b>Fondement scientifique.</b> Des travaux de recherche présentés en 2021 sur la planification de stratégies F1 étudient l'identification de stratégies de course, notamment les décisions de Pit Stop, avec des approches de simulation et d'échantillonnage Monte-Carlo. Abu Dhabi 2021 sert ici de cas d'étude historique ; cette démonstration n'affirme pas que l'une des équipes a utilisé exactement notre modèle pendant cette course.</p></div>
   <div className="eyebrow f1-sim-label">LABORATOIRE INTERACTIF · MODÈLE PÉDAGOGIQUE</div>
   <h3>Comparer deux décisions sous incertitude</h3>
   <p>Le simulateur génère des courses hypothétiques. Il compare un arrêt pendant une neutralisation (si elle survient) à une stratégie de maintien en piste. Les valeurs sont des hypothèses modifiables pour apprendre la méthode, pas des télémétries officielles de 2021.</p>
   <div className="f1-controls">
    <label className="field-label">Nombre de scénarios <strong>{f1Runs.toLocaleString("fr-FR")}</strong><input type="range" min="1000" max="50000" step="1000" value={f1Runs} onChange={e=>setF1Runs(+e.target.value)}/></label>
    <label className="field-label">Probabilité d'une Safety Car <strong>{(safetyCarProb*100).toFixed(0)} %</strong><input type="range" min="0.05" max="0.8" step="0.05" value={safetyCarProb} onChange={e=>setSafetyCarProb(+e.target.value)}/></label>
    <label className="field-label">Temps d'arrêt sous Safety Car <strong>{pitLoss.toFixed(0)} s</strong><input type="range" min="8" max="25" step="1" value={pitLoss} onChange={e=>setPitLoss(+e.target.value)}/></label>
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
    <div className="f1-result-cards"><article><small>Scénarios favorables à l'arrêt</small><b>{(100*f1Result.pitWins/f1Result.runs).toFixed(1)} %</b></article><article><small>Scénarios favorables au maintien</small><b>{(100*f1Result.stayWins/f1Result.runs).toFixed(1)} %</b></article><article><small>Écart moyen estimé (arrêt − maintien)</small><b>{f1Result.meanDelta.toFixed(2)} s</b></article></div>
    <p>Médiane de l'écart simulé : <b>{f1Result.median.toFixed(2)} s</b>. Un écart négatif favorise l'arrêt ; un écart positif favorise le maintien en piste. Ces proportions dépendent entièrement des hypothèses choisies.</p>
   </div>}
   <div className="f1-method"><b>La logique Monte-Carlo</b><span>1. Tirer aléatoirement l'apparition ou non d'une Safety Car.</span><span>2. Générer le nombre de tours et les gains/pertes de temps.</span><span>3. Calculer l'écart entre les deux décisions.</span><span>4. Répéter des milliers de fois et estimer la fréquence des scénarios favorables.</span></div>
   <div className="f1-sources"><b>Référence de recherche</b><a href="https://scholar.google.com/scholar?q=Online+Planning+for+F1+Race+Strategy+Identification" target="_blank" rel="noreferrer">Rechercher l'étude « Online Planning for F1 Race Strategy Identification » (2021)</a><a href="https://www.formula1.com/en/results/2021/races/1102/abu-dhabi/race-result" target="_blank" rel="noreferrer">Formula 1 — Abu Dhabi Grand Prix 2021, résultats officiels</a></div>
  </section>

  <section className="panel mc-learning-note"><BookOpen size={18}/><div><b>À retenir</b><p>Comparer les estimateurs sur plusieurs répétitions est essentiel : une estimation isolée ne suffit pas pour conclure qu'une méthode est meilleure. Le RMSE permet d'évaluer ensemble biais et variabilité pour une configuration donnée.</p><a className="download-link" href="/monte_carlo_extensions(2).R" download><Download size={15}/> Télécharger le fichier source original pour RStudio</a></div></section>
 </div>;
}
