import assert from 'node:assert/strict';
import test from 'node:test';
import {createComponentHarness,elements,flushAsync} from './component-test-harness.mjs';
import {loadContactModule} from '../tests/helpers/contact-email-harness.mjs';
const parser=await loadContactModule('lib/account-sessions.ts');
const device=await loadContactModule('lib/account-device.ts');
const text=tree=>typeof tree==='string'?tree:Array.isArray(tree)?tree.map(text).join(' '):tree&&typeof tree==='object'?text(tree.props?.children):'';
const current={id:'20000000-0000-0000-0000-000000000001',is_current:true,created_at:'2026-11-30T12:00:00Z',updated_at:null,user_agent:'Mozilla/5.0 (Windows NT 10.0) Chrome/120.0'};
const other={...current,id:'20000000-0000-0000-0000-000000000002',is_current:false,user_agent:'Mozilla/5.0 (iPhone) Version/17.0 Safari/605.1.15'};
async function mount(){
  const requests=[],subscribers=new Set();let fail=false;
  const client={auth:{onAuthStateChange(callback){subscribers.add(callback);return{data:{subscription:{unsubscribe(){subscribers.delete(callback);}}}};}},rpc(name,args){return new Promise(done=>requests.push({name,args,done}));}};
  const h=createComponentHarness('components/AccountSessions.tsx',{supabase:client,imports:{'@/lib/account-sessions':parser,'@/lib/account-device':device}});
  const render=()=>h.render();render();h.flushTimeouts();await flushAsync();
  const settle=(index,rows=[current,other],total=rows.length)=>requests[index].done({data:fail?null:{sessions:rows,total,limit:10,offset:requests[index].args.p_offset},error:fail?Error('unavailable'):null});
  return{h,render,requests,settle,fail:()=>{fail=true;},emit:()=>subscribers.forEach(fn=>fn())};
}
test('sessions list shows the current browser but only offers revocation for another real session',async()=>{
  const m=await mount();m.settle(0);await flushAsync();const tree=m.render();
  assert.match(text(tree),/sessão atual/);assert.equal(elements(tree,'button').filter(n=>text(n)==='Encerrar esta sessão').length,1);
  const open=elements(tree,'button').find(n=>text(n)==='Encerrar esta sessão');open.props.onClick();
  assert.equal(m.requests.length,1,'Opening confirmation never revokes');
  const confirm=elements(m.render(),'button').find(n=>text(n)==='Confirmar encerramento desta sessão');confirm.props.onClick();confirm.props.onClick();
  assert.equal(m.requests.length,2,'Repeated click shares an action lock');assert.equal(m.requests[1].args.p_session_id,other.id);
  m.requests[1].done({data:true,error:null});await flushAsync();m.settle(2,[current]);await flushAsync();
  assert.match(text(m.render()),/Sessão encerrada/);assert.equal(elements(m.render(),'li').length,1);m.h.unmount();
});
test('sessions lookup failure is visible and cannot be presented as an empty success',async()=>{
  const m=await mount();m.fail();m.settle(0);await flushAsync();const tree=m.render();
  assert.equal(elements(tree,'li').length,0);assert.ok(elements(tree).some(n=>n.props?.role==='alert'));assert.doesNotMatch(text(tree),/0 sessões registradas/);m.h.unmount();
});
test('an auth change invalidates a previous account response before a new request starts',async()=>{
  const m=await mount();m.emit();m.settle(0);await flushAsync();assert.equal(elements(m.render(),'li').length,0);
  m.h.flushTimeouts();await flushAsync();m.settle(1,[current]);await flushAsync();assert.equal(elements(m.render(),'li').length,1);m.h.unmount();
});
test('unmounted session lookup cannot update state or start another request',async()=>{
  const m=await mount();m.h.unmount();m.settle(0);await flushAsync();assert.equal(m.h.updatesAfterUnmount,0);assert.equal(m.requests.length,1);
});
