import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import ts from 'typescript';
import { PGlite } from '@electric-sql/pglite';

export const owner = '10000000-0000-0000-0000-000000000001';
export const other = '10000000-0000-0000-0000-000000000002';
export const ticket = '10000000-0000-0000-0000-000000000003';
export const order = '10000000-0000-0000-0000-000000000004';
export const migration = '202611300001_contact_delivery_completion.sql';
export const readMigration = name => readFile(new URL('../../supabase/migrations/' + name, import.meta.url), 'utf8');

export async function createContactDatabase({ complete = true } = {}) {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls; create schema auth;
    create table auth.users(id uuid primary key,email text,phone text,email_confirmed_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.uid',true),'')::uuid$$;
    create function public.is_admin() returns boolean language sql stable as $$select coalesce(current_setting('app.admin',true),'false')='true'$$;
    create function public.account_mfa_allowed() returns boolean language sql stable as $$select coalesce(current_setting('app.mfa',true),'true')='true'$$;
    create table profiles(id uuid primary key,role text,nome text,telefone text,email text);
    create table pedidos(id uuid primary key,user_id uuid,status text,status_pagamento text,id_pagamento_mp text,endereco_entrega jsonb);
    create table pedido_alteracoes(id uuid primary key,user_id uuid,novo_pedido_id uuid);
    create table produtos(id uuid default gen_random_uuid(),code text primary key,name text,price numeric,estoque int,is_deleted boolean default false);
    grant usage on schema public,auth to authenticated,service_role;
    grant select on pedidos,profiles to service_role;
  `);
  for (const name of ['202611010001_customer_email_outbox.sql', '202611040003_pickup_ready.sql',
    '202611040004_support_tickets.sql', '202611040005_join_interests.sql', '202610090001_affiliate_pricing.sql',
    '202611280001_contact_notifications.sql', '202611280002_global_consultor_prices.sql',
    '202611280003_order_notification_kinds.sql', ...(complete ? [migration] : [])]) {
    await db.exec(await readMigration(name));
  }
  await db.query('insert into auth.users values($1,$2,null,null),($3,$4,null,null)', [owner,'owner@example.test',other,'other@example.test']);
  await db.query('insert into profiles(id,role,nome) values($1,$2,$3)', [owner,'cliente','Pessoa de teste']);
  return db;
}

export async function asCaller(db, action, { user = owner, admin = false, mfa = true } = {}) {
  await db.query("select set_config('app.uid',$1,false),set_config('app.admin',$2,false),set_config('app.mfa',$3,false)", [user,String(admin),String(mfa)]);
  await db.exec('set role authenticated');
  try { return await action(); } finally { await db.exec('reset role'); }
}

export const submitInterest = db => asCaller(db, () => db.query(
  "select submit_join_interest('Pessoa de teste','81999999999','form-address@example.test','consumo',true) as id",
)).then(result => result.rows[0].id);
export const openTicket = (db, id = ticket) => asCaller(db, () => db.query(
  "select open_support_ticket($1,'Ajuda de teste','Mensagem suficiente para o atendimento.')", [id],
));

/** Every import is explicit. No real SDK, env, SMTP, fetch or remote credentials. */
export async function loadContactModule(path, imports = {}, globals = {}) {
  const source = await readFile(new URL('../../' + path, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true,
  } });
  const exports = {};
  vm.runInNewContext(outputText, {
    exports, URL, Date, Response, Request, TextDecoder, Uint8Array, AbortSignal,
    process: { env: {} }, ...globals,
    require(name) {
      assert.ok(Object.hasOwn(imports, name), 'Unmocked dependency: ' + name);
      return imports[name];
    },
  }, { filename: path });
  return exports;
}

export async function createContactRuntime(db, overrides = {}) {
  const env = { CUSTOMER_EMAIL_ENABLED:'true', NEXT_PUBLIC_SUPABASE_URL:'https://db.invalid',
    NEXT_PUBLIC_SUPABASE_ANON_KEY:'anon-test', SUPABASE_SERVICE_ROLE_KEY:'service-test',
    SMTP_USER:'store@example.test', SMTP_APP_PASSWORD:'local-only', NEXT_PUBLIC_SITE_URL:'https://loja.example', ...overrides };
  const controls = { smtp: null, ackFailure: null, rpcFailure: null, constructorFailure: null, validSession: true, mfa: true, admin: false, actor: owner };
  const messages = [], calls = [], lookups = [];
  const result = async action => {
    try { return { data: await action(), error: null }; }
    catch (error) { return { data:null, error }; }
  };
  const identifier = value => { assert.match(value, /^[a-z_][a-z_0-9]*$/); return value; };
  const adapter = service => ({
    auth: {
      getUser: async () => ({ data:{ user:controls.validSession ? {id:controls.actor} : null }, error:null }),
      admin:{ getUserById: async id => {
        lookups.push(id);
        return { data:{ user:(await db.query('select * from auth.users where id=$1',[id])).rows[0] }, error:null };
      } },
    },
    rpc: async (name, args = {}) => {
      calls.push({name,args,service});
      if (controls.rpcFailure?.(name)) return {data:null,error:Error('private-rpc-failure')};
      return result(async () => {
        assert.ok(service, 'Only service claims/status are expected');
        await db.exec('set role service_role');
        try {
          const params = Object.values(args);
          return (await db.query(`select * from public.${identifier(name)}(${params.map((_,i)=>'$'+(i+1)).join(',')})`,params)).rows;
        } finally { await db.exec('reset role'); }
      });
    },
    from(table) {
      assert.ok(['customer_email_outbox','pedidos','support_tickets','join_interests','profiles'].includes(table));
      const filters = []; let values;
      const execute = () => result(async () => {
        const keys = Object.keys(values || {});
        if (values && controls.ackFailure?.(values)) throw Error('private-ack-failure');
        const params = [...Object.values(values || {}), ...filters.map(([,v])=>v)];
        const where = filters.map(([key],i)=>`${identifier(key)}=$${keys.length+i+1}`).join(' and ');
        const query = values
          ? `update ${table} set ${keys.map((key,i)=>`${identifier(key)}=$${i+1}`).join(',')} where ${where} returning id`
          : `select * from ${table} where ${where}`;
        const run = async () => (await db.query(query,params)).rows;
        if (!service) return asCaller(db,run,{user:controls.actor,mfa:controls.mfa,admin:controls.admin});
        await db.exec('set role service_role');
        try { return await run(); } finally { await db.exec('reset role'); }
      });
      const q = {
        eq(key,value) { filters.push([key,value]); return q; },
        update(value) { assert.ok(service); values=value; return q; },
        select() { return values ? execute() : q; },
        async maybeSingle() { const response=await execute(); return {...response,data:response.data?.[0] || null}; },
      };
      return q;
    },
  });
  const createClient = (_url, key) => {
    if (controls.constructorFailure?.(key)) throw Error('private-client-configuration');
    return adapter(key === env.SUPABASE_SERVICE_ROLE_KEY);
  };
  const globals = {process:{env}};
  const email = await loadContactModule('lib/customer-email.ts');
  const delivery = await loadContactModule('lib/customer-email-delivery.ts');
  const worker = await loadContactModule('netlify/functions/customer-emails.ts', {
    '@supabase/supabase-js':{createClient},
    nodemailer:{createTransport:()=>({
      async sendMail(mail) { messages.push(mail); return controls.smtp ? controls.smtp(mail) : {accepted:[mail.to]}; },
      close() {},
    })},
    '../../lib/customer-email':email, '../../lib/customer-email-delivery':delivery,
  }, globals);
  const http = await loadContactModule('lib/server/http.ts', {
    'server-only':{}, '@upstash/ratelimit':{}, '@upstash/redis':{}, './database-rate-limit':{},
  });
  const route = await loadContactModule('app/api/notificacoes/contato/route.ts', {
    'next/server':{NextResponse:{json:(body,options)=>Response.json(body,options)}},
    '@supabase/supabase-js':{createClient}, '@/lib/server/http':http,
    '../../../../netlify/functions/customer-emails':worker, '@/lib/customer-email-delivery':delivery,
  }, globals);
  const request = (body = {kind:'support',reference:ticket}, token='local-token') => new Request('https://loja.example/api/notificacoes/contato', {
    method:'POST',headers:{'Content-Type':'application/json',...(token ? {Authorization:'Bearer '+token} : {})},body:JSON.stringify(body),
  });
  const notify = await loadContactModule('lib/contact-notification.ts', {
    './supabase':{supabase:{auth:{getSession:async()=>({data:{session:{access_token:'local-token'}}})}}},
  }, {fetch:async (_url,options)=>route.POST(new Request('https://loja.example/api/notificacoes/contato',options))});
  return {env,controls,messages,calls,lookups,worker,route,request,email,delivery,notify};
}
