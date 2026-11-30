begin;
-- Authorized by Lucas, 2026-11-30. Insert eight new identities only; never update existing products.
set local lock_timeout='5s';
lock table public.produtos, public.affiliate_prices in share row exclusive mode;
create temporary table launch_november(code text primary key,name text,category text,price numeric,consultant numeric,image_url text,description text) on commit drop;
insert into launch_november values ('CAP-WO3-EQ-300','WO3 Shampoo Equilibrium 300 ml','Cuidados Capilares',109.9,54.95,'https://tnqdecfmpkmnihpctumo.supabase.co/storage/v1/object/public/produtos/catalogo-2026-11/c3f3a9acb261d9fc-wo3-equilibrium-300ml.webp','Equilibrium é o shampoo de limpeza suave da linha WO3 Quantic Complex, em frasco de 300 ml. Indicado para o cuidado diário, remove impurezas e ajuda a preservar a maciez, o brilho e a intensidade da cor dos fios.

Apresentação:
Frasco de 300 ml.

Características:
Limpeza suave para a rotina diária.
Tecnologia WO3 Quantic Complex.

Modo de uso:
Com os cabelos molhados, distribua o shampoo e massageie delicadamente o couro cabeludo e os fios até formar espuma.
Enxágue bem. Repita a aplicação se necessário.

Precauções:
Uso externo. Evite contato com os olhos; em caso de contato, enxágue com água em abundância.
Suspenda o uso em caso de irritação. Mantenha fora do alcance de crianças, em local fresco, protegido da luz e do calor.

Embalagem para transporte:
Dimensões (largura × altura × comprimento): 5 × 22 × 5 cm.
Peso logístico da unidade embalada: 339 g. Esse peso inclui a embalagem e não representa o conteúdo líquido.

Código original: 47323. EAN: 7898760211421.'),
('CAP-WO3-DTX-300','WO3 Shampoo Detox 300 ml','Cuidados Capilares',109.9,54.95,'https://tnqdecfmpkmnihpctumo.supabase.co/storage/v1/object/public/produtos/catalogo-2026-11/539ca0eea9db8585-wo3-detox-300ml.webp','Detox é o shampoo de limpeza profunda da linha WO3 Quantic Complex, em frasco de 300 ml. Ajuda a remover impurezas, resíduos de produtos e acúmulos minerais, deixando os cabelos leves e preparados para o tratamento capilar.

Apresentação:
Frasco de 300 ml.

Características:
Limpeza de resíduos acumulados nos fios.
Tecnologia WO3 Quantic Complex.

Modo de uso:
Aplique nos cabelos molhados e massageie suavemente o couro cabeludo e os fios até formar espuma.
Enxágue por completo.

Precauções:
Uso externo. Evite contato com os olhos; em caso de contato, enxágue com água em abundância.
Suspenda o uso em caso de irritação. Mantenha fora do alcance de crianças, em local fresco, protegido da luz e do calor.

Embalagem para transporte:
Dimensões (largura × altura × comprimento): 5 × 22 × 5 cm.
Peso logístico da unidade embalada: 339 g. Esse peso inclui a embalagem e não representa o conteúdo líquido.

Código original: 47322. EAN: 7898760211438.'),
('CAP-WO3-LIP-300','WO3 Máscara Lipid Control 300 ml','Cuidados Capilares',119.9,59.95,'https://tnqdecfmpkmnihpctumo.supabase.co/storage/v1/object/public/produtos/catalogo-2026-11/35ee89d70c3f48f9-wo3-lipid-control-300ml.webp','Lipid Control é a máscara de nutrição da linha WO3 Quantic Complex, em frasco de 300 ml. Seu cuidado lipídico ajuda a melhorar a maciez e a disciplina dos fios, com controle do frizz e acabamento sedoso.

Apresentação:
Frasco de 300 ml.

Características:
Nutrição e condicionamento da fibra capilar.
Tecnologia WO3 Quantic Complex.

Modo de uso:
Lave os cabelos com shampoo e retire o excesso de água com uma toalha.
Distribua a máscara por mechas, envolvendo os fios com as mãos. Deixe agir por 5 minutos e enxágue completamente.

Precauções:
Uso externo. Evite contato com os olhos; em caso de contato, enxágue com água em abundância.
Suspenda o uso em caso de irritação. Mantenha fora do alcance de crianças, em local fresco, protegido da luz e do calor.

Embalagem para transporte:
Dimensões (largura × altura × comprimento): 5 × 22 × 5 cm.
Peso logístico da unidade embalada: 324 g. Esse peso inclui a embalagem e não representa o conteúdo líquido.

Código original: 47326. EAN: 7898760211469.'),
('CAP-WO3-AMR-300','WO3 Máscara Amino Repair 300 ml','Cuidados Capilares',119.9,59.95,'https://tnqdecfmpkmnihpctumo.supabase.co/storage/v1/object/public/produtos/catalogo-2026-11/919c0c193a6e7a10-wo3-amino-repair-300ml.webp','Amino Repair é a máscara de cuidado reparador da linha WO3 Quantic Complex, em frasco de 300 ml. Sua proposta de reposição de aminoácidos auxilia o condicionamento dos fios, favorecendo resistência, maciez e brilho.

Apresentação:
Frasco de 300 ml.

Características:
Cuidado reparador da fibra capilar.
Tecnologia WO3 Quantic Complex.

Modo de uso:
Lave os cabelos com shampoo e retire o excesso de água com uma toalha.
Distribua a máscara por mechas, envolvendo os fios com as mãos. Deixe agir por 5 minutos e enxágue completamente.

Precauções:
Uso externo. Evite contato com os olhos; em caso de contato, enxágue com água em abundância.
Suspenda o uso em caso de irritação. Mantenha fora do alcance de crianças, em local fresco, protegido da luz e do calor.

Embalagem para transporte:
Dimensões (largura × altura × comprimento): 5 × 22 × 5 cm.
Peso logístico da unidade embalada: 324 g. Esse peso inclui a embalagem e não representa o conteúdo líquido.

Código original: 47324. EAN: 7898760211452.'),
('CAP-WO3-HYD-300','WO3 Máscara Hydra Balance 300 ml','Cuidados Capilares',119.9,59.95,'https://tnqdecfmpkmnihpctumo.supabase.co/storage/v1/object/public/produtos/catalogo-2026-11/a331d983b230e7d0-wo3-hydra-balance-300ml.webp','Hydra Balance é a máscara de hidratação da linha WO3 Quantic Complex, em frasco de 300 ml. Ajuda a manter a hidratação da fibra capilar e proporciona condicionamento, maciez, toque sedoso e brilho aos cabelos.

Apresentação:
Frasco de 300 ml.

Características:
Hidratação e condicionamento dos fios.
Tecnologia WO3 Quantic Complex.

Modo de uso:
Lave os cabelos com shampoo e retire o excesso de água com uma toalha.
Distribua a máscara por mechas, envolvendo os fios com as mãos. Deixe agir por 5 minutos e enxágue completamente.

Precauções:
Uso externo. Evite contato com os olhos; em caso de contato, enxágue com água em abundância.
Suspenda o uso em caso de irritação. Mantenha fora do alcance de crianças, em local fresco, protegido da luz e do calor.

Embalagem para transporte:
Dimensões (largura × altura × comprimento): 5 × 22 × 5 cm.
Peso logístico da unidade embalada: 324 g. Esse peso inclui a embalagem e não representa o conteúdo líquido.

Código original: 47327. EAN: 7898760211476.'),
('CAP-WO3-PTN-300','WO3 Máscara Protein Force 300 ml','Cuidados Capilares',119.9,59.95,'https://tnqdecfmpkmnihpctumo.supabase.co/storage/v1/object/public/produtos/catalogo-2026-11/b136f8c149957eb1-wo3-protein-force-300ml.webp','Protein Force é a máscara de cuidado reconstrutor da linha WO3 Quantic Complex, em frasco de 300 ml. Sua proposta de reposição de proteínas auxilia o condicionamento da fibra capilar, com sensação de força, maciez e brilho.

Apresentação:
Frasco de 300 ml.

Características:
Cuidado reconstrutor dos fios.
Tecnologia WO3 Quantic Complex.

Modo de uso:
Lave os cabelos com shampoo e retire o excesso de água com uma toalha.
Distribua a máscara por mechas, envolvendo os fios com as mãos. Deixe agir por 5 minutos e enxágue completamente.

Precauções:
Uso externo. Evite contato com os olhos; em caso de contato, enxágue com água em abundância.
Suspenda o uso em caso de irritação. Mantenha fora do alcance de crianças, em local fresco, protegido da luz e do calor.

Embalagem para transporte:
Dimensões (largura × altura × comprimento): 5 × 22 × 5 cm.
Peso logístico da unidade embalada: 324 g. Esse peso inclui a embalagem e não representa o conteúdo líquido.

Código original: 47325. EAN: 7898760211445.'),
('P100-SUPREMO','Supremo Elixir 100 ml','Perfumaria',199.9,null,'https://tnqdecfmpkmnihpctumo.supabase.co/storage/v1/object/public/produtos/catalogo-2026-11/39bbf52cce8fec22-supremo-elixir-100ml.webp','Supremo Elixir é uma fragrância masculina de perfil amadeirado aromático. Esta apresentação contém 100 ml e complementa a versão de 17 ml, com identidade e código próprios.

Apresentação:
Frasco de 100 ml.

Família olfativa:
Amadeirado aromático.

Características:
Fragrância masculina de uso externo.

Cuidados:
Evite contato com os olhos e mucosas. Não aplique sobre pele irritada ou lesionada.
Conserve fechado e protegido da luz e do calor. Mantenha fora do alcance de crianças. Suspenda o uso em caso de irritação.

Embalagem para transporte:
Dimensões (largura × altura × comprimento): 5,5 × 11 × 5,5 cm.
Peso logístico da unidade embalada: 330 g. Esse peso inclui a embalagem e não representa o conteúdo líquido.

Código original: 47454. EAN: 7898760210660.'),
('NUT-VISARIS','Visaris 60 cápsulas de 590 mg','Nutracêuticos',89.95,89.95,'https://tnqdecfmpkmnihpctumo.supabase.co/storage/v1/object/public/produtos/catalogo-2026-11/f59cb10be774f96f-visaris-590mg.webp','Visaris é um suplemento alimentar em cápsulas da Ozonteck, com vitamina A, astaxantina, luteína e zeaxantina. O frasco contém 60 cápsulas de 590 mg, correspondentes a 30 porções de duas cápsulas. A vitamina A auxilia na visão. Este produto não é um medicamento.

Apresentação:
Frasco com 60 cápsulas de 590 mg.

Componentes conhecidos:
Vitamina A, astaxantina, luteína e zeaxantina.

Ingredientes:
Ésteres de astaxantina de Haematococcus pluvialis, luteína da flor de Tagetes erecta, zeaxantina, acetato de retinol e antiumectantes talco e estearato de magnésio.
Cápsula: gelatina e água purificada. Não contém glúten.

Informação nutricional:
Porção: 1,18 g (2 cápsulas). Porções por embalagem: 30.
Vitamina A: 800 µg (100% do valor diário).
Astaxantina: 4 mg.
Luteína: 10 mg.
Zeaxantina: 2 mg.
Valores por porção de duas cápsulas. Valor diário não estabelecido para astaxantina, luteína e zeaxantina.

Modo de uso:
Recomendação da embalagem: consumir 2 cápsulas por dia.
Produto destinado a adultos com 19 anos ou mais.

Advertências:
Este produto não é um medicamento.
Não deve ser consumido por gestantes, lactantes e crianças.
Não exceda a recomendação diária de consumo indicada na embalagem.
Mantenha fora do alcance de crianças.

Conservação:
Mantenha em local fresco e seco, ao abrigo da luz solar.
Após aberto, mantenha a embalagem bem fechada. Não consuma se o lacre de proteção estiver violado.

Fabricante e identificação:
O3TECK Indústria de Nutracêuticos e Suplementos Alimentares Ltda. CNPJ: 55.172.192/0001-05. Indústria brasileira.
Notificação de alimento: processo 25351.197161/2026-03. Situação ativa consultada na Anvisa em 30/11/2026.

Embalagem para transporte:
Dimensões (largura × altura × comprimento): 5 × 11 × 5 cm.
Peso logístico da unidade embalada: 110 g. Esse peso inclui a embalagem e não representa o conteúdo líquido.

Código original: 5002901. EAN: 7898760211513.');
do $$ begin
 if exists(select 1 from launch_november n where not exists(select 1 from public.categorias c where c.name=n.category)) then raise exception 'LAUNCH_CATEGORY_MISSING'; end if;
 if exists(select 1 from launch_november n join public.produtos p on p.code=n.code where p.name is distinct from n.name or p.category is distinct from n.category or p.is_deleted) then raise exception 'LAUNCH_CODE_COLLISION'; end if;
 if exists(select 1 from launch_november n join public.produtos p on lower(btrim(p.name))=lower(btrim(n.name)) where p.code<>n.code) then raise exception 'LAUNCH_NAME_COLLISION'; end if;
end $$;
insert into public.produtos(code,name,category,price,estoque,image_url,description,is_deleted)
 select code,name,category,price,9999,image_url,description,false from launch_november
 on conflict(code) do nothing;
insert into public.affiliate_prices(product_code,price)
 select n.code,n.consultant from launch_november n where n.consultant is not null
 and not exists(select 1 from public.affiliate_prices a where a.product_code=n.code);

commit;
