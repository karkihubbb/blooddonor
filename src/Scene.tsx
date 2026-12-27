import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {useEffect,useMemo,useRef,type RefObject} from 'react'
import * as T from 'three'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'

const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const path=new T.CatmullRomCurve3([
 V(0,0,0),V(-1.2,.3,-5),V(-3,.7,-11),V(-1.1,-.2,-17),
 V(2.2,.5,-23),V(1.2,-.4,-29),V(0,0,-36)
])
function cellGeo(){
 const a:T.Vector2[]=[],b:T.Vector2[]=[]
 for(let i=0;i<=18;i++){
  const r=i/18,z=.48*Math.sqrt(1-r*r)*(.2+2*r*r-1.12*r**4)
  a.push(new T.Vector2(r,-z));b.unshift(new T.Vector2(r,z))
 }
 return new T.LatheGeometry([...a,...b],40)
}
function dropGeo(){
 return new T.LatheGeometry(Array.from({length:64},(_,i)=>{
  const t=Math.PI*(1-i/63)
  return new T.Vector2(Math.sin(t)*Math.sin(t/2)**1.6,Math.cos(t))
 }),96)
}
function blood(){
 const m=new T.MeshPhysicalMaterial({color:'#b52a40',roughness:.34,metalness:.02,clearcoat:.65,clearcoatRoughness:.18,emissive:'#26070d',emissiveIntensity:.18})
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(.32,.012,.025) * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.8);')
 }
 return m
}
function World({p,still,n}:{p:RefObject<number>,still:boolean,n:number}){
 const {gl,scene,size}=useThree()
 useEffect(()=>{
  const generator=new T.PMREMGenerator(gl)
  const environment=generator.fromScene(new RoomEnvironment(),.04)
  scene.environment=environment.texture
  scene.environmentIntensity=.55
  return()=>{environment.dispose();generator.dispose()}
 },[gl,scene])
 const cells=useRef<T.InstancedMesh>(null!)
 const drop=useRef<T.Group>(null!)
 const ripples=useRef<T.Group>(null!)
 const progress=useRef(0)
 const geometry=useMemo(()=>[cellGeo(),dropGeo()],[])
 const material=useMemo(()=>[blood(),new T.MeshPhysicalMaterial({color:'#c23a50',roughness:.22,metalness:.02,clearcoat:.7,emissive:'#26070d',emissiveIntensity:.12})],[])
 const seeds=useMemo(()=>Array.from({length:n},(_,i)=>({
  u:(i*.61803398875)%1,angle:i*2.3999632297,
  radius:1.35+((i*17)%100)/100*2.15,
  scale:.075+((i*13)%100)/100*.17,
  speed:.003+((i*7)%100)/100*.009,
  phase:(i*11)%100/100*Math.PI*2
 })),[n])
 const dummy=useMemo(()=>new T.Object3D(),[])
 const target=useMemo(()=>V(0,0,0),[])
 const cameraTarget=useMemo(()=>V(0,0,0),[])
 const cameraGoal=useMemo(()=>V(0,0,0),[])
 const end=useMemo(()=>path.getPointAt(.97),[])
 const rings=useMemo(()=>[0,1,2].map(i=>new T.TorusGeometry(1+i*.55,.008,8,100)),[])
 useFrame(({clock,camera},delta)=>{
  const time=still?0:clock.elapsedTime
  progress.current+=(p.current-progress.current)*Math.min(1,delta*2.2)
  const k=T.MathUtils.clamp(progress.current,0,1)
  const small=size.width<800
  const at=.015+k*.91
  const route=path.getPointAt(at,target)
  cameraGoal.copy(route).add(V(small?.1:0,small?1.2:1.15,small?7.8:7.2))
  camera.position.lerp(cameraGoal,1-Math.exp(-delta*2.2))
  const ahead=path.getPointAt(Math.min(.999,at+.1),cameraTarget)
  cameraTarget.lerp(ahead,1-Math.exp(-delta*2.4))
  camera.lookAt(cameraTarget)
  if(drop.current){
   const intro=1-T.MathUtils.smoothstep(k,.08,.28)
   drop.current.position.set(small?1.1:2.45,small?1.25:.15,-1.1)
   drop.current.scale.setScalar((small?.62:1.42)*(1+Math.sin(time*1.5)*.012)*intro)
   drop.current.rotation.set(.08, time*.11, -.08)
  }
  if(ripples.current){
   ripples.current.position.set(small?1.1:2.45,small?.05:-.95,-1.1)
   ripples.current.rotation.x=-Math.PI/2
   ripples.current.children.forEach((child,i)=>{
    const pulse=(time*.18+i/3)%1
    child.scale.setScalar(.28+pulse*1.65)
    const mat=(child as T.Mesh).material as T.MeshBasicMaterial
    mat.opacity=(1-pulse)*.24
   })
  }
  for(let i=0;i<n;i++){
   const c=seeds[i]
   const u=(c.u+time*c.speed+k*.035)%1
   const point=path.getPointAt(u,dummy.position)
   const swirl=c.angle+time*.16+c.phase
   dummy.position.set(point.x+Math.cos(swirl)*c.radius,point.y+Math.sin(swirl)*c.radius*.72,point.z)
   const gather=T.MathUtils.smoothstep(k,.72,1)
   dummy.position.lerp(target.set(end.x+Math.cos(swirl)*(1.2+(i%4)*.16),end.y+Math.sin(swirl)*(1.2+(i%4)*.16),end.z),gather*.72)
   dummy.rotation.set(swirl*.3,time*.22+c.angle,swirl)
   const scale=c.scale*(.9+.1*Math.sin(time*1.4+c.phase))
   dummy.scale.set(scale,scale*.8,scale)
   dummy.updateMatrix()
   cells.current.setMatrixAt(i,dummy.matrix)
  }
  cells.current.instanceMatrix.needsUpdate=true
 })
 return <>
  <group ref={drop}>
   <mesh geometry={geometry[1]} material={material[1]}/>
   <mesh geometry={geometry[1]} scale={1.025} material={new T.MeshPhysicalMaterial({color:'#d77b87',roughness:.3,transparent:true,opacity:.08,side:T.BackSide})}/>
  </group>
  <group ref={ripples}>
   {rings.map((g,i)=><mesh key={i} geometry={g}><meshBasicMaterial color="#c66b78" transparent opacity={.2} depthWrite={false}/></mesh>)}
  </group>
  <instancedMesh ref={cells} args={[geometry[0],material[0],n]} frustumCulled={false}/>
  <mesh geometry={new T.TubeGeometry(path,180,.018,8,false)}>
   <meshBasicMaterial color="#a51f35" transparent opacity={.3}/>
  </mesh>
 </>
}
export default function Scene(props:{p:RefObject<number>,still:boolean,paused:boolean}){
 return <Canvas gl={{alpha:true,antialias:true}} dpr={[1,1.6]} camera={{fov:43,position:[0,1,7]}} frameloop={props.paused?'never':props.still?'demand':'always'}>
  <color attach="background" args={['#100207']}/>
  <fog attach="fog" args={['#100207',8,30]}/>
  <ambientLight intensity={.5} color="#ffd5d1"/>
  <directionalLight position={[-4,5,6]} intensity={2.4} color="#fff0e9"/>
  <pointLight position={[5,1,2]} intensity={34} color="#ff2949" distance={18}/>
  <pointLight position={[-5,-3,-10]} intensity={15} color="#a10b2a" distance={22}/>
  <World p={props.p} still={props.still} n={typeof window!=='undefined'&&window.innerWidth<800?90:230}/>
 </Canvas>
}
