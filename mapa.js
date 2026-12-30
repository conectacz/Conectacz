// Mapa de zoneamento: ruas do OpenStreetMap + zonas do KMZ + localização do aparelho.
(()=>{
const el=i=>document.getElementById(i);
let map,camada,eu,raio,atual=null,vigia=null;
const estilo=f=>({color:"#4b1d7a",weight:.6,opacity:.7,fillColor:f.properties.c,fillOpacity:!atual?.45:atual===f.properties.z?.65:.08});
// ponto dentro do anel (regra do raio)
function dentro(x,y,r){let d=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[c,e]=r[j];if((b>y)!==(e>y)&&x<(c-a)*(y-b)/(e-b)+a)d=!d}return d}
// onde houver sobreposição, vale a menor zona
function zonasEm(ll){return ZONAS_GEO.features.filter(f=>f.geometry.coordinates.some(p=>dentro(ll.lng,ll.lat,p[0])&&!p.slice(1).some(h=>dentro(ll.lng,ll.lat,h)))).reverse()}
function iniciar(){
 if(map){map.invalidateSize();return}
 map=L.map("tela",{maxZoom:19});
 L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(map);
 camada=L.geoJSON(ZONAS_GEO,{style:estilo}).addTo(map);
 cidade();
 map.on("click",e=>mostrar(e.latlng));
 const sat=()=>{const c=map.getCenter();el("sat").href="https://www.google.com/maps/@?api=1&map_action=map&center="+c.lat.toFixed(6)+","+c.lng.toFixed(6)+"&zoom="+Math.min(19,map.getZoom())+"&basemap=satellite"};
 map.on("moveend",sat);sat();
}
function cidade(){const u=ZONAS_GEO.features.filter(f=>/^(ZCS|ZUM|ZR)/.test(f.properties.z));map.fitBounds(L.geoJSON(u).getBounds(),{padding:[0,0]});map.zoomIn(1,{animate:false})}
function mostrar(ll,prefixo){
 const z=zonasEm(ll);
 if(!z.length){mapaCZ.destacar(null);el("info").textContent=(prefixo||"")+"Este ponto está fora das zonas mapeadas.";return}
 zona(z[0].properties.z);
 if(z.length>1)el("info").insertAdjacentHTML("beforeend","<p class='st'>Neste ponto o mapa também marca: "+z.slice(1).map(f=>f.properties.z).join(", ")+". Confirme na SEPLAN.</p>");
 if(prefixo)el("info").insertAdjacentHTML("afterbegin","<div>"+prefixo+"</div>");
}
function parar(){if(vigia!==null)navigator.geolocation.clearWatch(vigia);vigia=null}
function localizar(){
 const g=el("gps");
 if(!navigator.geolocation){g.textContent="Este aparelho não informa a localização.";return}
 parar();g.textContent="Procurando sua localização...";let primeira=true;
 vigia=navigator.geolocation.watchPosition(p=>{
  const ll=L.latLng(p.coords.latitude,p.coords.longitude),m=Math.round(p.coords.accuracy);
  if(!eu){raio=L.circle(ll,{radius:m,weight:1,color:"#1565d8",fillOpacity:.1,interactive:false}).addTo(map);eu=L.circleMarker(ll,{radius:8,color:"#fff",weight:3,fillColor:"#1565d8",fillOpacity:1,interactive:false}).addTo(map)}
  else{eu.setLatLng(ll);raio.setLatLng(ll).setRadius(m)}
  g.textContent="Localização com margem de cerca de "+m+" m.";
  if(primeira){primeira=false;map.setView(ll,17);mostrar(ll,"Você está aqui.");
   // avisa quando a margem de erro alcança outra zona
   const dy=m/111320,dx=dy/Math.cos(ll.lat*Math.PI/180),nome=q=>zonasEm(q).map(f=>f.properties.z).join();
   const aqui=nome(ll);if([0,1,2,3,4,5,6,7].some(i=>nome(L.latLng(ll.lat+dy*Math.sin(i*Math.PI/4),ll.lng+dx*Math.cos(i*Math.PI/4)))!==aqui))g.textContent+=" Atenção: você está perto de um limite entre zonas."}
 },e=>{parar();g.textContent=e.code===1?"A localização não foi autorizada. Libere nos ajustes do celular ou toque no mapa.":"Não foi possível obter a localização. Tente a céu aberto ou toque no mapa."},{enableHighAccuracy:true,timeout:20000,maximumAge:5000});
}
window.mapaCZ={destacar(z){atual=z;camada&&camada.setStyle(estilo)}};
el("local").onclick=localizar;el("cidade").onclick=()=>{mapaCZ.destacar(null);el("info").textContent="";cidade()};
const rota=()=>{if(location.hash==="#mapa")setTimeout(iniciar,60);else parar()};
addEventListener("hashchange",rota);rota();
})();
