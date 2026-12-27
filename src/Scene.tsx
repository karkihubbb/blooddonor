import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {useEffect,useMemo,useRef,type RefObject} from 'react'
import * as T from 'three'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const path=new T.CatmullRomCurve3([V(2.6,0,0),V(0,-.6,-6),V(-3,.4,-13),V(1,1.2,-20),V(3,-.5,-27),V(0,0,-34)])
function cellGeo(){const a:T.Vector2[]=[],b:T.Vector2[]=[];for(let i=0;i<=14;i++){const r=i/14,z=.5*Math.sqrt(1-r*r)*(.207+2*r*r-1.12*r**4);a.push(new T.Vector2(r,-z));b.unshift(new T.Vector2(r,z))}return new T.LatheGeometry([...a,...b],28)}
const dropGeo=()=>new T.LatheGeometry(Array.from({length:49},(_,i)=>{const t=Math.PI*(1-i/48);return new T.Vector2(Math.sin(t)*Math.sin(t/2)**1.6,Math.cos(t))}),72)
function blood(roughness:number){const m=new T.MeshPhysicalMaterial({color:'#85081a',roughness,clearcoat:1,clearcoatRoughness:.12,emissive:'#1a0003'});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.6,.03,.05)*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.4);')};return m}
function World({p,still,n}:{p:RefObject<number>,still:boolean,n:number}){
 const {gl,scene,size}=useThree()
 useEffect(()=>{const g=new T.PMREMGenerator(gl),rt=g.fromScene(new RoomEnvironment(),.04);scene.environment=rt.texture;scene.environmentIntensity=.4;return()=>{rt.dispose();g.dispose()}},[gl,scene])
 const cells=useRef<T.InstancedMesh>(null!),drop=useRef<T.Mesh>(null!),q=useRef(0)
 const geo=useMemo(()=>[cellGeo(),dropGeo()],[]),mat=useMemo(()=>[blood(.35),blood(.08)],[])
 const seeds=useMemo(()=>Array.from({length:n},(_,i)=>({u:Math.random(),a:i*2.399,r:1+Math.random()*2.4,s:.1+Math.random()*.2,v:.006+Math.random()*.012})),[n])
 const o=useMemo(()=>new T.Object3D(),[]),end=useMemo(()=>path.getPointAt(.97),[]),tmp=useMemo(()=>V(0,0,0),[])
 useFrame(({clock,camera},dt)=>{const t=still?0:clock.elapsedTime;q.current+=(p.current-q.current)*Math.min(1,dt*3);const k=q.current,at=Math.min(.84,k*.9),gather=T.MathUtils.smoothstep(k,.82,1),small=size.width<800
  path.getPointAt(at,camera.position);camera.position.z+=7;camera.position.x-=2.6*Math.max(0,1-k*6)
  camera.lookAt(path.getPointAt(Math.min(1,at+.12),tmp).multiplyScalar(T.MathUtils.smoothstep(k,0,.15)))
  drop.current.position.set(small?.45:2.6,(small?1.25:0)+Math.sin(t*.7)*.08,0);drop.current.scale.setScalar((small?.65:1.7)*(1+Math.sin(t*1.8)*.012));drop.current.rotation.y=t*.15
  seeds.forEach((c,i)=>{path.getPointAt((c.u+t*c.v)%1,o.position);o.position.x+=Math.cos(c.a)*c.r;o.position.y+=Math.sin(c.a)*c.r
   const w=i/n*Math.PI*2+t*.1;o.position.lerp(tmp.set(end.x+Math.cos(w)*(2.4+(i%5)*.12),end.y+Math.sin(w)*(2.4+(i%5)*.12),end.z),gather)
   o.rotation.set(c.a+t*.3,c.a*2,t*.2);o.scale.setScalar(c.s);o.updateMatrix();cells.current.setMatrixAt(i,o.matrix)})
  cells.current.instanceMatrix.needsUpdate=true})
 return <><mesh ref={drop} geometry={geo[1]} material={mat[1]}/><instancedMesh ref={cells} args={[geo[0],mat[0],n]} frustumCulled={false}/></>}
export default function Scene(props:{p:RefObject<number>,still:boolean,paused:boolean}){
 return <Canvas dpr={[1,1.5]} camera={{fov:42,position:[0,0,7]}} frameloop={props.paused?'never':props.still?'demand':'always'}>
  <color attach="background" args={['#170306']}/><fog attach="fog" args={['#170306',7,22]}/>
  <directionalLight position={[-4,5,6]} intensity={2.2} color="#ffe9df"/><pointLight position={[5,-2,2]} intensity={30} color="#ff2038"/>
  <World p={props.p} still={props.still} n={typeof window!=='undefined'&&window.innerWidth<800?110:260}/></Canvas>}
