// Trains the network of level Hard in backgammon by self-play (TD(lambda), 2 threads). Not part of the build.
// gcc -O3 -march=native -ffast-math -o td train_backgammon.c -lm -lpthread
// Used for the published network: ./td 20 a.bin 0.1 && ./td 420 b.bin 0.02 a.bin   (0.1 for longer than a minute goes wrong: it forgets about gammons)
// The weights of b.bin were rounded to 8 bits per column and written as base64 in BGD in t7_bgnet.js: 201 rows of inputs, one column per hidden unit
// TD(lambda) self-play for backgammon. Position after "me" moved, "op" to roll. me[x], op[x] in own numbering, 25 bar, 0 off
#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <pthread.h>
#include <time.h>
#define NI 200
#define HC 56
#define HR 20
#define NO 3
typedef struct{int8_t a[2][26];}B; // a[0]=me a[1]=op
#include <stdint.h>
typedef struct{int H;float w[NI+1][64],v[64+1][NO];}Net;
Net net[2];
typedef struct{int n,ix[90];float x[90];}Feat;
static __thread uint64_t rs;
static inline uint32_t rnd(){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return rs>>32;}
static inline float rf(){return rnd()/4294967296.0f;}
static int back(const int8_t*a){for(int x=25;x>0;x--)if(a[x])return x;return 0;}
static int pip(const int8_t*a){int t=0;for(int x=1;x<26;x++)t+=x*a[x];return t;}
static int contact(const B*b){return back(b->a[0])+back(b->a[1])>25;}
static void feat(const B*b,Feat*f){int n=0;
#define P(i,v) (f->ix[n]=i,f->x[n]=v,n++)
 for(int s=0;s<2;s++){for(int x=1;x<25;x++){int c=b->a[s][x],o=s*96+(x-1)*4;if(c){if(c==1)P(o,1);if(c>=2)P(o+1,1);if(c>=3)P(o+2,1);if(c>3)P(o+3,(c-3)*.5f);}}
  if(b->a[s][25])P(192+s,b->a[s][25]*.5f);if(b->a[s][0])P(194+s,b->a[s][0]/15.f);P(196+s,pip(b->a[s])/100.f);}
 P(198,(pip(b->a[1])-pip(b->a[0]))/50.f);P(200,1);
 f->n=n;}
static inline float sg(float x){return 1/(1+expf(-x));}
static void fwd(const Net*N,const Feat*f,float*h,float*o){int H=N->H;float t[64]={0};for(int i=0;i<f->n;i++){const float*w=N->w[f->ix[i]];float x=f->x[i];for(int j=0;j<H;j++)t[j]+=x*w[j];}
 for(int j=0;j<H;j++)h[j]=sg(t[j]);for(int k=0;k<NO;k++){float s=N->v[H][k];for(int j=0;j<H;j++)s+=h[j]*N->v[j][k];o[k]=sg(s);}}
static int over(const B*b,float*o){if(b->a[0][0]==15){o[0]=1;o[1]=b->a[1][0]==0;o[2]=0;return 1;}return 0;}
static void eval(const B*b,float*o){if(over(b,o))return;Feat f;float h[64];feat(b,&f);fwd(&net[!contact(b)],&f,h,o);if(b->a[1][0])o[1]=0;if(b->a[0][0])o[2]=0;}
static float eq(const float*o){return 2*o[0]-1+o[1]-o[2];}
// move generation
typedef struct{B l[4000];int n,mx;}ML;
static int one(const B*b,int bk,int x,int d,B*r){if(!b->a[0][x])return 0;int t=x-d;if(t>0){if(b->a[1][25-t]>1)return 0;}else{if(bk>6||(t<0&&x!=bk))return 0;t=0;}*r=*b;r->a[0][x]--;r->a[0][t]++;if(t&&r->a[1][25-t]==1){r->a[1][25-t]=0;r->a[1][25]++;}return 1;}
static void add(ML*m,const B*b,int used){if(used<m->mx)return;if(used>m->mx){m->mx=used;m->n=0;}for(int i=0;i<m->n;i++)if(!memcmp(&m->l[i],b,sizeof(B)))return;if(m->n<4000)m->l[m->n++]=*b;}
static void rec(ML*m,const B*b,const int*q,int nq,int u,int from){if(!nq||b->a[0][0]==15){add(m,b,u+(b->a[0][0]==15?nq:0));return;}int bk=back(b->a[0]),any=0;B r;int hi=b->a[0][25]?25:from;for(int x=hi;x>(b->a[0][25]?24:0);x--)if(one(b,bk,x,q[0],&r)){any=1;rec(m,&r,q+1,nq-1,u+1,(nq>1&&q[1]==q[0])?x:24);}if(!any)add(m,b,u);}
static void gen(const B*b,int d1,int d2,ML*m){m->n=0;m->mx=0;if(d1==d2){int q[4]={d1,d1,d1,d1};rec(m,b,q,4,0,24);return;}int q[2]={d1,d2},p[2]={d2,d1};rec(m,b,q,2,0,24);rec(m,b,p,2,0,24);
 if(m->mx==1){int hi=d1>d2?d1:d2;ML*k=m;B keep[60];int n=0,bk=back(b->a[0]);B r;for(int x=25;x>0;x--){if(b->a[0][25]&&x<25)break;if(one(b,bk,x,hi,&r))keep[n++]=r;}if(n){k->n=0;for(int i=0;i<n;i++)add(k,&keep[i],1);}}}
static B start(){B b;memset(&b,0,sizeof b);for(int s=0;s<2;s++){b.a[s][24]=2;b.a[s][13]=5;b.a[s][8]=3;b.a[s][6]=5;}return b;}
static B sw(const B*b){B r;memcpy(r.a[0],b->a[1],26);memcpy(r.a[1],b->a[0],26);return r;}
static float LR=.1,LAM=.6;static volatile long games;static double tend;static double now(){struct timespec t;clock_gettime(CLOCK_MONOTONIC,&t);return t.tv_sec+t.tv_nsec*1e-9;}
static void learn(const B*b,const float*tg,float lr){Feat f;float h[64],o[NO];feat(b,&f);Net*N=&net[!contact(b)];int H=N->H;fwd(N,&f,h,o);float d[NO];for(int k=0;k<NO;k++)d[k]=tg[k]-o[k]; // cross entropy
 if(b->a[1][0])d[1]=0;if(b->a[0][0])d[2]=0;float g[64];for(int j=0;j<H;j++){float s=0;for(int k=0;k<NO;k++)s+=d[k]*N->v[j][k];g[j]=s*h[j]*(1-h[j]);}
 for(int k=0;k<NO;k++){for(int j=0;j<H;j++)N->v[j][k]+=lr*d[k]*h[j];N->v[H][k]+=lr*d[k];}
 for(int i=0;i<f.n;i++){float*w=N->w[f.ix[i]],x=lr*f.x[i];for(int j=0;j<H;j++)w[j]+=x*g[j];}}
static void*work(void*a){rs=88172645463325252ULL^((uint64_t)(long)a*0x9E3779B97F4A7C15ULL)^(uint64_t)time(0);for(int i=0;i<20;i++)rnd();ML*m=malloc(sizeof(ML));B*S=malloc(sizeof(B)*3000);float(*V)[NO]=malloc(sizeof(float)*NO*3000);double t0=now();
 while(now()<tend){B b=start();int n=0;double fr=(now()-t0)/(tend-t0);float lr=LR*(fr<.5?1:fr<.8?.3:.1);
  while(n<2990){int d1=1+rnd()%6,d2=1+rnd()%6;if(!n)while(d1==d2)d2=1+rnd()%6;gen(&b,d1,d2,m);float be=-9,o[NO],bo[NO]={0};int bi=0;for(int i=0;i<m->n;i++){eval(&m->l[i],o);float e=eq(o);if(e>be){be=e;bi=i;memcpy(bo,o,sizeof o);}}
   S[n]=m->l[bi];memcpy(V[n],bo,sizeof bo);n++;if(S[n-1].a[0][0]==15)break;b=sw(&S[n-1]);}
  float G[NO];memcpy(G,V[n-1],sizeof G);for(int i=n-2;i>=0;i--){float T[NO];float x[NO];for(int k=0;k<NO;k++)x[k]=i==n-2?G[k]:(1-LAM)*V[i+1][k]+LAM*G[k];T[0]=1-x[0];T[1]=x[2];T[2]=x[1];memcpy(G,T,sizeof T);learn(&S[i],T,lr);}
  __sync_fetch_and_add(&games,1);}
 return 0;}
// race eval etc
int main(int c,char**v){double sec=atof(v[1]);if(c>3)LR=atof(v[3]);net[0].H=HC;net[1].H=HR;srand(5);if(c>4){FILE*f=fopen(v[4],"rb");if(fread(net,sizeof net,1,f)!=1)return 1;fclose(f);}else for(int k=0;k<2;k++){for(int i=0;i<=NI;i++)for(int j=0;j<net[k].H;j++)net[k].w[i][j]=(rand()/(float)RAND_MAX-.5f)*.2f;for(int j=0;j<=net[k].H;j++)for(int o=0;o<NO;o++)net[k].v[j][o]=(rand()/(float)RAND_MAX-.5f)*.2f;}
 tend=now()+sec;pthread_t t[2];for(long i=0;i<2;i++)pthread_create(&t[i],0,work,(void*)i);double n=now();while(now()<tend){struct timespec z={sec>100?60:5,0};nanosleep(&z,0);B b=start();float o[3];eval(&b,o);printf("%.0fs games %ld start w %.3f g %.3f lg %.3f\n",now()-n,games,o[0],o[1],o[2]);fflush(stdout);}
 for(int i=0;i<2;i++)pthread_join(t[i],0);FILE*f=fopen(v[2],"wb");fwrite(net,sizeof net,1,f);fclose(f);
 f=fopen("w.txt","w");for(int k=0;k<2;k++){fprintf(f,"%d\n",net[k].H);for(int i=0;i<=NI;i++){for(int j=0;j<net[k].H;j++)fprintf(f,"%g ",net[k].w[i][j]);fprintf(f,"\n");}for(int j=0;j<=net[k].H;j++){for(int o=0;o<NO;o++)fprintf(f,"%g ",net[k].v[j][o]);fprintf(f,"\n");}}fclose(f);return 0;}
