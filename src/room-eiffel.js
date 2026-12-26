// https://www.toureiffel.paris/en/explore/second-floor
export const config={indoor:true,openAir:true,radius:54,focus:[0,6,0],sun:[-.8,.31,-.64],fog:.00099,haze:0xe0d6d1,
 bounds:[-19.38,19.38,-19.38,19.38],
 views:[[0,1.63,-18.69,-54,-99,-323,70],[18.87,1.63,6,305,-96,144,72],[8.42,1.63,14.52,0,8,0,78]]}

export function build(g){
 const {PI,box,ball,line,cyl,beam,loc,rnd}=g
 const {floor,block}=g.room
 const iron=0x76503b,edge=0x996f50
 floor(40,40,0x555651)
 block(0,0,19.8)
 box(0,-1,0,40.6,1.594,40.6,iron,'steel')
 for(let i=0;i<4;i++)loc(0,0,0,i*PI/2,()=>{
    g.railings(0,0,-19.862,39.72,1.165,0,iron)
    for(let j=-76;j<=76;j++)line([j*.258,.05,-19.86],[j*.258,1.124,-19.86],.018,iron,'steel')
    box(0,1.131,-19.823,39.75,.16,.111,edge,'steel')
    box(0,2.91,-9.57,19.11,5.919,.373,0x4d5658,'glass')
    for(const x of [-9.61,-4.788,0,4.788,9.61]){
       box(x,2.772,-9.991,.331,5.572,.341,iron,'steel')
       for(let j=0;j<12;j++)ball(x,.38+j*.422,-10.183,.051,.051,.032,edge,'steel')
    }
    for(let j=0;j<7;j++){
       const w=19.68-j*1.71,y=j*9.8+5
       box(0,y,-w/2,w+.543,.717,.498,iron,'steel')
       for(const s of [-1,1]){
          beam([s*w/2,y,-w/2],[s*(w-1.71)/2,y+9.8,-(w-1.71)/2],.782,.637,iron,'steel')
          beam([s*w/2,y,-w/2],[-s*(w-1.71)/2,y+9.8,-(w-1.71)/2],.303,.362,edge,'steel')
          beam([s*w/2,y,-w/2],[0,y+9.8,-(w-1.71)/2],.157,.202,iron,'steel')
       }
    }
    for(const x of [-6.14,6.14]){
       cyl(x,.663,-18,.081,.168,1.326,iron,'steel')
       for(const s of [-1,1])line([x+.086*s,1.47,-17.75],[x+.086*s,1.367,-18.28],.113,0x909287,'steel',12)
    }
 })
 for(const x of [-6.14,6.14])for(const z of [-18,18]){
    block(x,z,.51,.581);block(z,x,.581,.51)
 }
 // The Seine, Pont d'Iéna, Trocadéro and Champ-de-Mars set the sight lines.
 floor(3900,3270,0xb3a68c,'flagstone',0,0,-115)
 g.water(0,-112.7,-345,3030,151,0x356675,.23)
 for(const x of [-665,0,630]){
    box(x,-104,-346,28,6,187,0xb2a489,'limestone')
    for(let i=-2;i<=2;i++)box(x,-110,-346+i*34,29,9,6,0x977b62,'oldstone')
 }
 for(const s of [-1,1]){
    box(138*s,-91,-644,258,48,48,0xc2b098,'frontage',s*.43)
    for(let i=0;i<44;i++){
       const z=118+i*16
       for(const j of [1,1.59])g.tree(s*72*j,-115,z,12+rnd()*9,'oak')
    }
 }
 box(0,-113,441,147,4.64,758,0x5c803b,'turf')
 for(let j=-17;j<=17;j++)for(let i=-12;i<=12;i++){
    const x=75*j,z=79*i
    if(Math.abs(z+345)<117||Math.abs(x)<161||Math.abs(z+661)<134&&Math.abs(x)<314)continue
    const h=12+rnd()*23
    box(x,-115+h/2,z,53,h,58,0xd8c6a8,'frontage')
    box(x,-114+h,z,55,4,59,0x746d68,'shingle')
 }
}
