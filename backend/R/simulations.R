# A35 PROBA LAB — 17 distributions, based on public/app(3).R
simulate_distribution <- function(distribution, n, params=list()) {
  n <- as.integer(n)
  if (length(n)!=1 || is.na(n) || n<10 || n>100000) stop("n doit être compris entre 10 et 100 000.")
  p <- function(k, d=NULL) { v <- params[[k]]; if (is.null(v)) d else as.numeric(v) }
  discrete <- distribution %in% c("binomial","poisson","geometric","negative_binomial","hypergeometric")
  note <- NULL
  if (distribution=="binomial") {
    size<-round(p("size",10)); pr<-p("prob",.3); if(size<1||pr<0||pr>1)stop("Paramètres binomiaux invalides.")
    x<-rbinom(n,size,pr); d<-function(z)dbinom(z,size,pr); cdf<-function(z)pbinom(z,size,pr)
    tm<-size*pr; tv<-size*pr*(1-pr); support<-0:size
  } else if (distribution=="poisson") {
    l<-p("lambda",4); if(l<=0)stop("lambda doit être positif.")
    x<-rpois(n,l); d<-function(z)dpois(z,l); cdf<-function(z)ppois(z,l); tm<-l;tv<-l;support<-0:qpois(.9999,l)
  } else if (distribution=="geometric") {
    pr<-p("prob",.3); if(pr<=0||pr>1)stop("Il faut 0 < p ≤ 1.")
    x<-rgeom(n,pr);d<-function(z)dgeom(z,pr);cdf<-function(z)pgeom(z,pr)
    tm<-(1-pr)/pr;tv<-(1-pr)/pr^2;support<-0:max(qgeom(.9999,pr),1)
    note<-"R compte le nombre d'échecs avant le premier succès (0,1,2,...)."
  } else if (distribution=="negative_binomial") {
    r<-p("size",3);pr<-p("prob",.4);if(r<=0||pr<=0||pr>1)stop("Paramètres binomiaux négatifs invalides.")
    x<-rnbinom(n,r,pr);d<-function(z)dnbinom(z,r,pr);cdf<-function(z)pnbinom(z,r,pr)
    tm<-r*(1-pr)/pr;tv<-r*(1-pr)/pr^2;support<-0:max(qnbinom(.9999,r,pr),1)
    note<-"Nombre d'échecs avant l'obtention de r succès."
  } else if (distribution=="hypergeometric") {
    m<-round(p("m",20)); nn<-round(p("n_fail",30)); k<-round(p("k",10))
    if(m<0||nn<0||k<0||k>m+nn)stop("Paramètres hypergéométriques invalides.")
    x<-rhyper(n,m,nn,k);d<-function(z)dhyper(z,m,nn,k);cdf<-function(z)phyper(z,m,nn,k)
    tm<-k*m/(m+nn);tv<-if(m+nn>1)k*(m/(m+nn))*(nn/(m+nn))*((m+nn-k)/(m+nn-1)) else 0
    support<-max(0,k-nn):min(k,m);note<-"Tirages sans remise dans une urne."
  } else if (distribution=="normal") {
    mu<-p("mu",0);s<-p("sigma",1);if(s<=0)stop("sigma doit être positif.")
    x<-rnorm(n,mu,s);d<-function(z)dnorm(z,mu,s);cdf<-function(z)pnorm(z,mu,s)
    tm<-mu;tv<-s^2;xl<-c(mu-4*s,mu+4*s)
  } else if (distribution=="uniform") {
    a<-p("a",0);b<-p("b",1);if(a>=b)stop("Il faut b > a.")
    x<-runif(n,a,b);d<-function(z)dunif(z,a,b);cdf<-function(z)punif(z,a,b)
    tm<-(a+b)/2;tv<-(b-a)^2/12;xl<-c(a-.2*(b-a),b+.2*(b-a))
  } else if (distribution=="exponential") {
    rt<-p("rate",1);if(rt<=0)stop("rate doit être positif.")
    x<-rexp(n,rt);d<-function(z)dexp(z,rt);cdf<-function(z)pexp(z,rt)
    tm<-1/rt;tv<-1/rt^2;xl<-c(0,qexp(.999,rt))
  } else if (distribution=="gamma") {
    sh<-p("shape",2);rt<-p("rate",1);if(sh<=0||rt<=0)stop("shape et rate doivent être positifs.")
    x<-rgamma(n,sh,rt);d<-function(z)dgamma(z,sh,rt);cdf<-function(z)pgamma(z,sh,rt)
    tm<-sh/rt;tv<-sh/rt^2;xl<-c(0,qgamma(.999,sh,rt))
  } else if (distribution=="beta") {
    a<-p("shape1",2);b<-p("shape2",5);if(a<=0||b<=0)stop("alpha et beta doivent être positifs.")
    x<-rbeta(n,a,b);d<-function(z)dbeta(z,a,b);cdf<-function(z)pbeta(z,a,b)
    tm<-a/(a+b);tv<-a*b/((a+b)^2*(a+b+1));xl<-c(0,1)
    note<-"La loi Bêta est définie sur [0,1], utile pour les proportions."
  } else if (distribution=="chisquare") {
    df<-p("df",4);if(df<=0)stop("df doit être positif.")
    x<-rchisq(n,df);d<-function(z)dchisq(z,df);cdf<-function(z)pchisq(z,df)
    tm<-df;tv<-2*df;xl<-c(0,qchisq(.999,df))
  } else if (distribution=="student") {
    df<-p("df",5);if(df<=0)stop("df doit être positif.")
    x<-rt(n,df);d<-function(z)dt(z,df);cdf<-function(z)pt(z,df)
    tm<-if(df>1)0 else NA_real_;tv<-if(df>2)df/(df-2) else if(df>1)Inf else NA_real_
    xl<-c(qt(.005,df),qt(.995,df));note<-"Moyenne définie si df > 1 ; variance finie si df > 2."
  } else if (distribution=="fisher") {
    d1<-p("df1",5);d2<-p("df2",10);if(d1<=0||d2<=0)stop("df1 et df2 doivent être positifs.")
    x<-rf(n,d1,d2);d<-function(z)df(z,d1,d2);cdf<-function(z)pf(z,d1,d2)
    tm<-if(d2>2)d2/(d2-2) else NA_real_
    tv<-if(d2>4)2*d2^2*(d1+d2-2)/(d1*(d2-2)^2*(d2-4)) else NA_real_;xl<-c(0,min(qf(.99,d1,d2),15))
    note<-"Moyenne finie si df2 > 2 ; variance finie si df2 > 4."
  } else if (distribution=="lognormal") {
    ml<-p("meanlog",0);s<-p("sdlog",.5);if(s<=0)stop("sdlog doit être positif.")
    x<-rlnorm(n,ml,s);d<-function(z)dlnorm(z,ml,s);cdf<-function(z)plnorm(z,ml,s)
    tm<-exp(ml+s^2/2);tv<-(exp(s^2)-1)*exp(2*ml+s^2);xl<-c(0,qlnorm(.99,ml,s))
  } else if (distribution=="weibull") {
    sh<-p("shape",1.5);sc<-p("scale",1);if(sh<=0||sc<=0)stop("shape et scale doivent être positifs.")
    x<-rweibull(n,sh,sc);d<-function(z)dweibull(z,sh,sc);cdf<-function(z)pweibull(z,sh,sc)
    tm<-sc*gamma(1+1/sh);tv<-sc^2*(gamma(1+2/sh)-gamma(1+1/sh)^2);xl<-c(0,qweibull(.999,sh,sc))
    note<-"Loi de durée de vie ; shape = 1 correspond à l'exponentielle."
  } else if (distribution=="cauchy") {
    loc<-p("location",0);sc<-p("scale",1);if(sc<=0)stop("scale doit être positif.")
    x<-rcauchy(n,loc,sc);d<-function(z)dcauchy(z,loc,sc);cdf<-function(z)pcauchy(z,loc,sc)
    tm<-NA_real_;tv<-NA_real_;xl<-c(qcauchy(.025,loc,sc),qcauchy(.975,loc,sc))
    note<-"La loi de Cauchy ne possède ni espérance ni variance."
  } else if (distribution=="logistic") {
    loc<-p("location",0);sc<-p("scale",1);if(sc<=0)stop("scale doit être positif.")
    x<-rlogis(n,loc,sc);d<-function(z)dlogis(z,loc,sc);cdf<-function(z)plogis(z,loc,sc)
    tm<-loc;tv<-sc^2*pi^2/3;xl<-c(qlogis(.001,loc,sc),qlogis(.999,loc,sc))
    note<-"La fonction de répartition logistique est la fonction sigmoïde."
  } else stop("Distribution inconnue.")
  if(discrete) {
    grid<-seq(min(support),max(support),by=1)
    dat<-data.frame(x=as.character(grid),empirical=vapply(grid,function(k)mean(x==k),numeric(1)),theoretical=d(grid))
  } else {
    xl[!is.finite(xl)]<-range(x[is.finite(x)])
    grid<-seq(xl[1],xl[2],length.out=60)
    h<-hist(x,breaks=40,plot=FALSE)
    mids<-h$mids; dens<-h$density
    emp<-approx(mids,dens,xout=grid,rule=2)$y
    dat<-data.frame(x=round(grid,5),empirical=emp,theoretical=d(grid))
  }
  cgrid<-if(discrete)seq(min(support),max(support),by=1) else grid
  cdfdata<-data.frame(x=if(discrete)as.character(cgrid) else round(cgrid,5),cdf=cdf(cgrid))
  list(distribution=distribution,n=n,discrete=discrete,
       empirical_mean=mean(x),empirical_variance=var(x),
       theoretical_mean=tm,theoretical_variance=tv,
       data=dat,cdf=cdfdata,note=note,
       sample_preview=round(head(x,20),6))
}
