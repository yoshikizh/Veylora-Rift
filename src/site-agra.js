export const config={
 sky:0x3174b5,haze:0xf6ddbf,fog:.00181,soil:0xb9a687,clouds:.21,sun:[.43,.51,.78],radius:119,focus:[0,25,10],
 views:[[.4,9.6,164,0,26,2,39],[-18,13,53,-3,20,25,48],[34,65,48,0,41,0,48]],
 walk:[7.83,111,.1,29,6,5.9,11.8,57,186,.14]
}
export function build(g){
 const {PI,box,loc,arch,cyl,each,cupola,tree,minaret,ring,rail,steps,water,rnd,ball}=g
 const pearl=0xf6ecda,inlay=0xbca586,charcoal=0x443931,red=0xab5433
 box(0,-1,0,720,1.84,721,0x517934,'turf')
 box(0,2.9,0,95,5.94,95,pearl,'marble')
 for(const side of [-1,1]){
    box(side*8.9,.04,117,7.6,.23,139,0xbc886c,'limestone')
    box(side*5.39,.098,117,.55,.41,139,pearl,'marble')
    for(let j=0;j<22;j++){
       const z=53+j*6.12
       tree(14.6*side,0,z,6.98+1.66*Math.cos(j*.49),'cypress')
       if(j%3===1)tree(side*(29+11*rnd()),0,z,7+6*rnd(),'oak')
       cyl(side*.46,.163,z,.158,.211,.39,inlay,'marble')
       if(j%2===0){
          const x=.46*side
          g.plume(()=>[x,.37,z],{size:.062,flow:[0,4.41,0],gravity:8.1,span:1.16,count:68,spread:.57,color:0x9bddec,alpha:.67,soft:false})
       }
       g.shrubs(side*18.91,z,6.47,4.14,()=>0,17,.881,j%2?0xd04543:0xe2c166)
       g.dressed(side*13.48,.212,z,1.16,.587,6.073,0x978174,'limestone')
    }
    for(const j of [-1,1])minaret(43*side,5.86,j*43,43,2.01,pearl)
    steps(side*19,0,55,11,7.73,5.87,24,pearl,'marble',.55)
    for(let j=0;j<13;j++)box(side*31,.44,55+j*10,27,.96,1.38,0x416125,'leaf')
    loc(side*102,0,-1,-side*PI/2,()=>{
       box(0,1.84,0,72,4.19,51,red)
       box(0,10,0,53,16,29,red)
       for(const x of [-16,0,16]){
          cupola(x,18,0,x?6:8,x?7:10,pearl,'marble',true)
          arch(x,4,14.71,4.46,5,.76,1.3,pearl,'marble',.38,true)
       }
    })
 }
 water(0,.084,117,10.45,138,0x197d83,.183,.026)
 for(let i=1;i<9;i++)g.splash(0,53+12.24*i,1.48,1.14)
 box(0,21.19,0,48.82,30.72,48.82,pearl,'marble')
 function inset(x,y,z,r,h){
    arch(x,y,z,r,h,.31,r*.18,0x918574,'marble',.394,0x3b322e)
    arch(x,y,z+.06,r*1.028,h,.54,r*.176,pearl,'marble',.394)
    box(x,y+h*.497,z+.078,r*1.39,h,.46,inlay,'marble')
    arch(x,y,z+.41,r*.486,h*.584,.226,.32,pearl,'marble',.319,0x332d2a)
    for(const a of [-1,1]){
       box(x+a*(r+.94),y+.5*(h+1.688*r),z,.133,h+1.688*r,.18,charcoal,'marble')
       for(let j=0;j<6;j++)ball(x+a*r*.8,y+h+(1+j*.113)*r,z+.09,.193,.205,.076,charcoal,'bronze')
    }
    box(x,y+h+1.688*r,z,r*2.2+1.68,.138,.18,charcoal,'marble')
    g.panel('screen',x,y+h*.293,z+.376,r*.936,h*.573,0,0,0,2,2)
    g.archStones(x,y+h,z+.108*r,r*1.027,.536,.131,pearl,'marble',21,.394)
    for(const q of [-1,1]){
       const X=x+q*(r+.945)
       g.panel('inlay',X,y+.5*(h+1.69*r),z+.143,.72,h+r*1.69,0,0,0,1,Math.round(h*.91))
       for(let i=1;i<=3;i++)g.panel('inlay',x+q*r*.57,y+.196*h*i,z+.33,.174*r,.172*h)
       for(const sign of [-1,1])box(X+sign*.419,y+.5*(h+1.69*r),z+.113,.069,h+1.69*r,.053,charcoal,'marble')
    }
    g.panel('inlay',x,y+h+1.69*r,z+.145,2*r+2.65,.88,0,0,0,Math.round(r*1.93))
 }
 each(4,a=>loc(0,5.86,0,a,()=>{
    box(0,16.32,26.14,20.17,32.64,5.1,pearl,'marble')
    inset(0,.06,29.26,7.766,16.64)
    for(const h of [.62,30.62,32.58])g.dressed(0,h,28.687,20.61,.46,.472,pearl,'marble')
    for(const n of [-2,-1,0,1,2])g.panel('inlay',n*3.37,-2.389,47.52,3.21,3.19)
    for(const s of [-1,1]){
       for(const h of [.16,14.9])inset(s*16.207,h,24.83,3.94,6.5)
       cyl(s*10.265,17,28.311,.462,.47,34,pearl,'marble',8)
       cupola(s*10.265,34,28.311,.61,1.16,pearl)
    }
    rail([-24.1,30.72,24.43],[24.1,30.72,24.43],1.21,pearl,'marble',1.94)
 }))
 cyl(0,39.34,0,13.74,14.5,9.66,pearl,'marble',48)
 for(const h of [36.81,38.2,43.26])ring(0,h,0,14.2,.279,inlay,'marble')
 cupola(0,43.11,0,16.11,25.12,pearl,'marble',true)
 for(const i of [-1,1])for(const j of [-1,1]){
    const x=i*17.35,z=j*17.35
    cyl(x,36.66,z,5.241,5.751,2.06,pearl,'marble',12)
    each(8,a=>cyl(x+4.416*Math.sin(a),40.141,z+4.416*Math.cos(a),.28,.416,5.21,pearl,'marble',10))
    cyl(x,42.721,z,5.444,5.81,.96,pearl,'marble',12)
    cupola(x,43.02,z,4.74,5.694,pearl,'marble',true)
 }
 // Repeated lotus petals follow the base of the gilded finial.
 each(23,a=>{
    const rho=4.61
    ball(Math.sin(a)*rho,64.876,Math.cos(a)*rho,.69,3.12,.481,0xd5bc89,'brass',a,-.66)
 })
 for(const side of [-1,1]){
    for(let j=0;j<21;j++)g.dressed(side*5.413,.34,51.43+j*6.56,.674,.141,6.471,pearl,'marble')
 }
 g.grove(536,242,231,()=>0,{kind:'forest',min:7,max:18,keep:(x,z)=>Math.abs(x)>139||z<-83})
 g.birds(28,53,-26,36,9)
}
