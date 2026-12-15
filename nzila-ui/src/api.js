const BASE_URL=(process.env.EXPO_PUBLIC_API_URL||process.env.EXPO_PUBLIC_API_BASE_URL||'http://10.0.2.2:5000').replace(/\/+$/,'');
const API_KEY=process.env.EXPO_PUBLIC_API_KEY;

async function request(path,options={}){
 if(!API_KEY)throw new Error('The APK is missing EXPO_PUBLIC_API_KEY. Add it to the EAS preview environment and rebuild.');
 let response;
 try{
  response=await fetch(`${BASE_URL}${path}`,{
   ...options,
   headers:{'Content-Type':'application/json','x-api-key':API_KEY,...options.headers}
  });
 }catch{
  throw new Error(`Cannot reach ${BASE_URL}. Check the backend is running and the URL is correct for this device.`);
 }
 if(!response.ok){
  let message=`Request failed (${response.status})`;
  try{message=(await response.json()).error||message}catch{}
  throw new Error(message);
 }
 return response.status===204?null:response.json();
}

export const getNotes=()=>request('/api/notes?limit=200');
export const createNote=note=>request('/api/notes',{method:'POST',body:JSON.stringify(note)});