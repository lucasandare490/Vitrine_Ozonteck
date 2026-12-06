import test from 'node:test';
import assert from 'node:assert/strict';
import { createStoreUpdateBus } from '../lib/store-update-bus.ts';

function harness() {
  let visible = true, next = 0;
  const timers = new Map<number, () => void>(), events = new Map<string, () => void>();
  const channels: { callbacks: ((signal: {new:{topic:unknown}})=>void)[]; status?: (value:string)=>void }[] = [];
  let auth: (event:string, session:{user:{id:string}}|null)=>void = () => {};
  let removals = 0, unsubscribes = 0;
  const client = {
    channel() { const channel = { callbacks: [] as ((signal:{new:{topic:unknown}})=>void)[], status: undefined as undefined|((value:string)=>void), on(_type:string,_filter:unknown, callback:(signal:{new:{topic:unknown}})=>void) { this.callbacks.push(callback); return this; }, subscribe(callback:(value:string)=>void) {this.status=callback;return this;} };channels.push(channel);return channel; },
    removeChannel() {removals++;},
    auth: { onAuthStateChange(callback:typeof auth) {auth=callback;return{data:{subscription:{unsubscribe(){unsubscribes++;}}}};} },
  };
  const subscribe=createStoreUpdateBus(client,{
    visible:()=>visible, later:callback=>{const id=++next;timers.set(id,callback);return id;},cancel:id=>{timers.delete(id);},
    listen:(event,callback)=>{events.set(event,callback);return()=>{events.delete(event);};},
  });
  return {subscribe,channels,events,auth:(id:string|null,event='SIGNED_IN')=>auth(event,id?{user:{id}}:null),hide:()=>{visible=false;},show:()=>{visible=true;events.get('visibilitychange')?.();},
    flush(){const current=[...timers.values()];timers.clear();current.forEach(callback=>callback());},
    emit(topic:unknown,index=channels.length-1){channels[index].callbacks[0]({new:{topic}});},get removals(){return removals;},get unsubscribes(){return unsubscribes;}};
}
test('one shared connection routes only relevant invalidations and coalesces bursts',()=>{
  const m=harness();let support=0,orders=0;
  const a=m.subscribe(['support'],()=>{support++;}),b=m.subscribe(['orders'],()=>{orders++;});
  assert.equal(m.channels.length,1);m.emit('support');m.emit('support');m.emit('notifications');m.flush();
  assert.equal(support,1);assert.equal(orders,0);a();assert.equal(m.removals,0);b();assert.equal(m.removals,1);assert.equal(m.unsubscribes,1);assert.equal(m.events.size,0);
});
test('hidden tabs defer work and returning to visibility catches up',()=>{
  const m=harness();let reads=0;const stop=m.subscribe(['orders'],()=>{reads++;});
  m.hide();m.emit('orders');m.flush();assert.equal(reads,0);m.show();m.flush();assert.equal(reads,1);stop();
});
test('new subscription and network recovery refresh authoritative data',()=>{
  const m=harness();let reads=0;const stop=m.subscribe(['pricing'],()=>{reads++;});
  m.channels[0].status?.('SUBSCRIBED');m.flush();assert.equal(reads,1);
  m.events.get('online')?.();m.flush();assert.equal(reads,2);stop();
});
test('identity change discards old-channel events and reconnects outside auth callback',()=>{
  const m=harness();let reads=0;const stop=m.subscribe(['support'],()=>{reads++;});
  m.auth('account-b');assert.equal(m.channels.length,1);m.emit('support',0);m.flush();assert.equal(m.channels.length,2);m.flush();
  assert.equal(reads,1);m.emit('support',0);m.flush();assert.equal(reads,1);m.emit('support');m.flush();assert.equal(reads,2);stop();
});
test('an anonymous initial session keeps its channel and later sign-in and sign-out each reconnect', () => {
  const m = harness();
  let reads = 0;
  const stop = m.subscribe(['pricing'], () => { reads++; });
  m.auth(null, 'INITIAL_SESSION');
  m.flush();
  assert.equal(m.channels.length, 1);
  m.channels[0].status?.('SUBSCRIBED');
  m.flush();
  assert.equal(reads, 1);
  for (const id of ['customer', null]) {
    m.auth(id);
    m.flush();
    m.flush();
  }
  assert.equal(m.channels.length, 3);
  assert.equal(reads, 3);
  stop();
});
test('unmount removes pending refreshes and queued auth reconnects',()=>{
  const m=harness();let reads=0;const stop=m.subscribe(['orders'],()=>{reads++;});
  m.emit('orders');m.auth('account-b');stop();m.flush();assert.equal(reads,0);assert.equal(m.channels.length,1);
});
test('screen errors and malformed topics do not block unrelated consumers',()=>{
  const m=harness();let reads=0;const a=m.subscribe(['orders'],()=>{throw Error('offline');}),b=m.subscribe(['orders'],()=>{reads++;});
  m.emit({secret:'must never be propagated'});m.flush();assert.equal(reads,0);m.emit('orders');m.flush();assert.equal(reads,1);a();b();
});
