// LOCAL DEVELOPMENT ONLY. Never ship an embedded API key in a published app.
// Android emulator: http://10.0.2.2:5000 ; physical phone: http://YOUR_PC_LAN_IP:5000
const BASE_URL='http://10.0.2.2:5000';
const DEV_API_KEY='PASTE_THE_API_KEY_FROM_BACKEND_ENV';
async function request(path,options={}){
 const response=await fetch(`${BASE_URL}${path}`,{
  ...options,
  headers:{'Content-Type':'application/json','x-api-key':DEV_API_KEY,...options.headers}
 });
 if(!response.ok){let message=`Request failed (${response.status})`;try{message=(await response.json()).error||message}catch{}throw new Error(message)}
 return response.status===204?null:response.json();
}
export const getNotes=()=>request('/api/notes?limit=200');
export const getNotesByPhone=phone=>request(`/api/notes?phone=${encodeURIComponent(phone)}`);
export const createNote=note=>request('/api/notes',{method:'POST',body:JSON.stringify(note)});
export const updateNote=(id,fields)=>request(`/api/notes/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify(fields)});
export const deleteNote=id=>request(`/api/notes/${encodeURIComponent(id)}`,{method:'DELETE'});
