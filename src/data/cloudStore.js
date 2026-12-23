import { supabase, assertSupabaseConfigured } from '../supabase.js';

const COLLECTIONS = [
  'students','applications','payments','notifications','calendar','pendingUsers',
  'feedback','suggestions','results','assignments','assignmentSubmissions',
  'chats','resources','pendingSchools','schools','websites'
];
const DB_KEY = 'edulink-offline-cache-v1';

function openCache() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_KEY, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('snapshots')) db.createObjectStore('snapshots');
      if (!db.objectStoreNames.contains('queue')) db.createObjectStore('queue', { keyPath: 'key' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function cacheGet(key) {
  try { const db = await openCache(); return await new Promise((resolve,reject)=>{const r=db.transaction('snapshots').objectStore('snapshots').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);}); } catch { return null; }
}
async function cachePut(key,value) {
  try { const db=await openCache(); await new Promise((resolve,reject)=>{const tx=db.transaction('snapshots','readwrite');tx.objectStore('snapshots').put(value,key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);}); } catch(e) { console.warn('Offline cache unavailable',e); }
}
function emptyData() {
  return {students:[],applications:[],payments:[],notifications:[],calendar:[],pendingUsers:[],feedback:[],suggestions:[],results:[],assignments:[],assignmentSubmissions:[],chats:[],resources:[],pendingSchools:[],schools:[],websites:{}};
}

export async function loadPlatformData() {
  assertSupabaseConfigured();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Your session has expired. Sign in again.');
  const { data, error } = await supabase.from('edulink_records').select('collection,id,school_id,payload').in('collection', ['schools','pendingSchools']);
  if (error) throw error;
  const result = emptyData();
  for (const row of data || []) {
    if (Array.isArray(result[row.collection])) result[row.collection].push({ ...(row.payload || {}), id: row.id, schoolId: row.school_id });
  }
  return result;
}

export async function savePlatformData(nextData) {
  assertSupabaseConfigured();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Your session has expired. Sign in again.');
  if (!navigator.onLine) throw new Error('Platform administration changes require an internet connection. Reconnect before saving.');
  const rows = [];
  for (const collection of ['schools','pendingSchools']) {
    for (const item of (Array.isArray(nextData?.[collection]) ? nextData[collection] : [])) {
      const id = String(item?.id || '');
      const schoolId = String(item?.schoolId || item?.id || '');
      if (!id || !schoolId) continue;
      rows.push({ school_id: schoolId, collection, id, payload: item, updated_by: user.id });
    }
  }
  const { data: existing, error: existingError } = await supabase.from('edulink_records').select('school_id,collection,id').in('collection', ['schools','pendingSchools']);
  if (existingError) throw existingError;
  for (let i = 0; i < rows.length; i += 100) {
    const { error } = await supabase.from('edulink_records').upsert(rows.slice(i, i + 100), { onConflict: 'school_id,collection,id' });
    if (error) throw error;
  }
  const keep = new Set(rows.map(row => `${row.school_id}|${row.collection}|${row.id}`));
  for (const row of (existing || [])) {
    if (keep.has(`${row.school_id}|${row.collection}|${row.id}`)) continue;
    const { error } = await supabase.from('edulink_records').delete().eq('school_id', row.school_id).eq('collection', row.collection).eq('id', row.id);
    if (error) throw error;
  }
  return { saved: rows.length };
}
export async function loadSchoolData(schoolId) {
  assertSupabaseConfigured();
  const cacheKey = `school:${schoolId}`;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Your session has expired. Sign in again.');
  const cached = await cacheGet(cacheKey);
  if (!navigator.onLine) {
    if (cached) return cached;
    throw new Error('This device has no offline school data yet. Connect to the internet and sign in once to download authorised records.');
  }
  const { data, error } = await supabase.from('edulink_records').select('collection,id,payload').eq('school_id',schoolId);
  if (error) throw error;
  const result = emptyData();
  for (const row of data || []) {
    if (row.collection === 'websites') result.websites[row.id] = row.payload;
    else if (Array.isArray(result[row.collection])) result[row.collection].push({...row.payload,id:row.id,schoolId});
  }
  await cachePut(cacheKey,result);
  return result;
}
export async function saveSchoolData(schoolId, nextData) {
  assertSupabaseConfigured();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Your session has expired. Sign in again.');
  const cacheKey=`school:${schoolId}`;
  await cachePut(cacheKey,nextData);
  if (!navigator.onLine) {
    await queueSnapshot(schoolId, nextData, user.id);
    return { offline:true, queued:true };
  }
  const rows=[];
  for (const collection of COLLECTIONS) {
    const value=nextData?.[collection];
    if (collection==='websites') {
      for (const [id,payload] of Object.entries(value || {})) rows.push({school_id:schoolId,collection,id,payload,updated_by:user.id});
    } else if (Array.isArray(value)) {
      for (const item of value) {
        if (!item?.id) continue;
        if (item.schoolId && item.schoolId!==schoolId) continue;
        rows.push({school_id:schoolId,collection,id:String(item.id),payload:item,updated_by:user.id});
      }
    }
  }
  const {data: memberships, error: membershipError}=await supabase.from('school_memberships').select('role').eq('user_id',user.id).eq('school_id',schoolId).eq('is_active',true);
  if(membershipError) throw membershipError;
  const role=memberships?.[0]?.role;
  const writable={system_admin:['notifications','pendingUsers','pendingSchools','schools'],website_admin:['websites'],principal:['students','applications','payments','notifications','calendar','pendingUsers','feedback','suggestions','results','assignments','assignmentSubmissions','chats','resources','pendingSchools','schools','websites'],deputy_principal:['students','applications','payments','notifications','calendar','pendingUsers','feedback','suggestions','results','assignments','assignmentSubmissions','chats','resources','pendingSchools','schools','websites'],secretary:['applications','pendingUsers','notifications','calendar','students'],teacher:['students','assignments','assignmentSubmissions','chats','resources'],accountant:['payments'],parent:['applications','feedback'],student:['assignmentSubmissions','chats']};
  const permitted=rows.filter(row=>(writable[role]||[]).includes(row.collection));
  // Upsert is idempotent. Database RLS remains the enforcement boundary.
  for (let i=0;i<permitted.length;i+=100) {
    const {error}=await supabase.from('edulink_records').upsert(permitted.slice(i,i+100),{onConflict:'school_id,collection,id'});
    if (error) throw error;
  }
  await cachePut(cacheKey,nextData);
  await clearQueuedSnapshot(schoolId);
  return {offline:false};
}
export async function clearSchoolCache(schoolId) {
  try { const db=await openCache(); await new Promise((resolve,reject)=>{const tx=db.transaction('snapshots','readwrite');tx.objectStore('snapshots').delete(`school:${schoolId}`);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);}); } catch {}
}

async function queueSnapshot(schoolId, snapshot, userId) {
  const db=await openCache();
  await new Promise((resolve,reject)=>{
    const tx=db.transaction('queue','readwrite');
    tx.objectStore('queue').put({key:`${userId}:${schoolId}`,schoolId,userId,snapshot,attempts:0,updatedAt:Date.now()});
    tx.oncomplete=resolve; tx.onerror=()=>reject(tx.error);
  });
}
async function clearQueuedSnapshot(schoolId) {
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return;
  try {
    const db=await openCache();
    await new Promise((resolve,reject)=>{
      const tx=db.transaction('queue','readwrite');
      tx.objectStore('queue').delete(`${user.id}:${schoolId}`);
      tx.oncomplete=resolve; tx.onerror=()=>reject(tx.error);
    });
  } catch {}
}
export async function flushOfflineQueue() {
  if(!navigator.onLine)return {synced:0};
  const db=await openCache();
  const items=await new Promise((resolve,reject)=>{
    const r=db.transaction('queue').objectStore('queue').getAll();
    r.onsuccess=()=>resolve(r.result||[]); r.onerror=()=>reject(r.error);
  });
  let synced=0;
  for(const item of items) {
    try {
      const {data:{user}}=await supabase.auth.getUser();
      if(!user || user.id!==item.userId) continue;
      await saveSchoolData(item.schoolId,item.snapshot);
      synced++;
    } catch(error) {
      const tx=db.transaction('queue','readwrite');
      tx.objectStore('queue').put({...item,attempts:(item.attempts||0)+1,lastError:error.message});
    }
  }
  return {synced};
}
if(typeof window!=='undefined') window.addEventListener('online',()=>{flushOfflineQueue().catch(e=>console.warn('EduLink sync retry failed',e));});
