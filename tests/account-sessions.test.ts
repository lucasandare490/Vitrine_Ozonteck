import test from 'node:test';
import assert from 'node:assert/strict';
import {parseAccountSessionsPage} from '../lib/account-sessions.ts';
const row={id:'20000000-0000-0000-0000-000000000001',created_at:'2026-11-30T12:00:00Z',updated_at:null,user_agent:'Safari',is_current:true};
const page={sessions:[row],total:1,limit:10,offset:0};
test('session parser removes unrequested private fields and rejects malformed responses',()=>{
  assert.deepEqual(parseAccountSessionsPage({...page,sessions:[{...row,ip:'private',refresh_token:'private'}]}).sessions[0],row);
  for(const invalid of [null,{}, {...page,total:0},{...page,sessions:[row,row]}, {...page,sessions:[{...row,id:'bad'}]}, {...page,sessions:[{...row,created_at:'bad'}]}, {...page,limit:51}])assert.throws(()=>parseAccountSessionsPage(invalid));
});
