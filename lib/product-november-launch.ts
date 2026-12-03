// Eight presentations approved for registration by Lucas on 2026-11-30.
// Commercial prices and availability remain database-owned, never read from here.
import type { Research } from './product-research.ts';
import { productVideoLabels20261202, videoLabelPrecautions20261202 } from './product-video-labels-20261202.ts';

type Section = NonNullable<Research['sections']>[number];
export type LaunchProduct = {
  code: string; name: string; category: string; officialCode: string; ean: string;
  image: string; line: string; summary: string; sections: Section[];
  sourceUrl: string; officeId: string; missing: string[];
};
const section = (title: string, ...items: string[]): Section => ({ title, items });
const hairCare = section('Precauções',
  'Não aplique sobre pele irritada ou lesionada.',
  'Uso externo. Evite contato com os olhos; em caso de contato, enxágue com água em abundância.',
  'Suspenda o uso em caso de irritação. Mantenha fora do alcance de crianças, em local fresco, protegido da luz e do calor.');
const maskUsage = section('Modo de uso',
  'Lave os cabelos com shampoo e retire o excesso de água com uma toalha.',
  'Distribua a máscara por mechas, envolvendo os fios com as mãos. Deixe agir por 5 minutos e enxágue completamente.',
  'Retire novamente o excesso de água antes de seguir para a próxima etapa do tratamento.');
const shop = 'https://grupoozonteck.lojavirtualnuvem.com.br/produtos/';

export const novemberLaunchProducts: LaunchProduct[] = [
  {
    code: 'CAP-WO3-EQ-300', name: 'WO3 Shampoo Equilibrium 300 ml', category: 'Cuidados Capilares',
    officialCode: '47323', ean: '7898760211421', image: 'wo3-equilibrium-300ml.webp', officeId: '864', line: 'wo3-quantic',
    summary: 'Equilibrium é o shampoo de limpeza suave da linha WO3 Quantic Complex, em frasco de 300 ml. Indicado para o cuidado diário, remove impurezas e ajuda a preservar a maciez, o brilho e a intensidade da cor dos fios.',
    sections: [section('Apresentação', 'Frasco de 300 ml.'), section('Características', 'Limpeza suave para a rotina diária.', 'Tecnologia WO3 Quantic Complex.'),
      section('Modo de uso', 'Com os cabelos molhados, distribua o shampoo e massageie delicadamente o couro cabeludo e os fios até formar espuma.', 'Enxágue bem. Repita a aplicação se necessário.'), hairCare],
    sourceUrl: `${shop}wo3-quantic-complex-shampoo-equilibrium-1m7xv/`, missing: ['Lista INCI integral e advertências específicas da embalagem.'],
  },
  {
    code: 'CAP-WO3-DTX-300', name: 'WO3 Shampoo Detox 300 ml', category: 'Cuidados Capilares',
    officialCode: '47322', ean: '7898760211438', image: 'wo3-detox-300ml.webp', officeId: '869', line: 'wo3-quantic',
    summary: 'Detox é o shampoo de limpeza profunda da linha WO3 Quantic Complex, em frasco de 300 ml. Ajuda a remover impurezas, resíduos de produtos e acúmulos minerais, deixando os cabelos leves e preparados para o tratamento capilar.',
    sections: [section('Apresentação', 'Frasco de 300 ml.'), section('Características', 'Limpeza de resíduos acumulados nos fios.', 'Tecnologia WO3 Quantic Complex.'),
      section('Modo de uso', 'Aplique nos cabelos molhados e massageie suavemente o couro cabeludo e os fios até formar espuma.', 'Enxágue por completo.'), hairCare],
    sourceUrl: `${shop}wo3-quantic-complex-shampoo-detox-1mpcl/`, missing: ['Lista INCI integral, frequência e advertências específicas da embalagem.'],
  },
  {
    code: 'CAP-WO3-LIP-300', name: 'WO3 Máscara Lipid Control 300 ml', category: 'Cuidados Capilares',
    officialCode: '47326', ean: '7898760211469', image: 'wo3-lipid-control-300ml.webp', officeId: '865', line: 'wo3-quantic',
    summary: 'Lipid Control é a máscara de nutrição da linha WO3 Quantic Complex, em frasco de 300 ml. Seu cuidado lipídico ajuda a melhorar a maciez e a disciplina dos fios, com controle do frizz e acabamento sedoso.',
    sections: [section('Apresentação', 'Frasco de 300 ml.'), section('Características', 'Nutrição e condicionamento da fibra capilar.', 'Tecnologia WO3 Quantic Complex.'), maskUsage, hairCare],
    sourceUrl: `${shop}wo3-quantic-complex-lipid-control-mascara-1iyp4/`, missing: ['Lista INCI integral e advertências específicas da embalagem.'],
  },
  {
    code: 'CAP-WO3-AMR-300', name: 'WO3 Máscara Amino Repair 300 ml', category: 'Cuidados Capilares',
    officialCode: '47324', ean: '7898760211452', image: 'wo3-amino-repair-300ml.webp', officeId: '866', line: 'wo3-quantic',
    summary: 'Amino Repair é a máscara de cuidado reparador da linha WO3 Quantic Complex, em frasco de 300 ml. Sua proposta de reposição de aminoácidos auxilia o condicionamento dos fios, favorecendo resistência, maciez e brilho.',
    sections: [section('Apresentação', 'Frasco de 300 ml.'), section('Características', 'Cuidado reparador da fibra capilar.', 'Tecnologia WO3 Quantic Complex.'), maskUsage, hairCare],
    sourceUrl: `${shop}wo3-quantic-complex-amino-repair-mascara-1q6at/`, missing: ['Lista INCI integral e advertências específicas da embalagem.'],
  },
  {
    code: 'CAP-WO3-HYD-300', name: 'WO3 Máscara Hydra Balance 300 ml', category: 'Cuidados Capilares',
    officialCode: '47327', ean: '7898760211476', image: 'wo3-hydra-balance-300ml.webp', officeId: '867', line: 'wo3-quantic',
    summary: 'Hydra Balance é a máscara de hidratação da linha WO3 Quantic Complex, em frasco de 300 ml. Ajuda a manter a hidratação da fibra capilar e proporciona condicionamento, maciez, toque sedoso e brilho aos cabelos.',
    sections: [section('Apresentação', 'Frasco de 300 ml.'), section('Características', 'Hidratação e condicionamento dos fios.', 'Tecnologia WO3 Quantic Complex.'), maskUsage, hairCare],
    sourceUrl: `${shop}wo3-quantic-complex-hydra-balance-mascara-1ek9o/`, missing: ['Lista INCI integral e advertências específicas da embalagem.'],
  },
  {
    code: 'CAP-WO3-PTN-300', name: 'WO3 Máscara Protein Force 300 ml', category: 'Cuidados Capilares',
    officialCode: '47325', ean: '7898760211445', image: 'wo3-protein-force-300ml.webp', officeId: '868', line: 'wo3-quantic',
    summary: 'Protein Force é a máscara de cuidado reconstrutor da linha WO3 Quantic Complex, em frasco de 300 ml. Sua proposta de reposição de proteínas auxilia o condicionamento da fibra capilar, com sensação de força, maciez e brilho.',
    sections: [section('Apresentação', 'Frasco de 300 ml.'), section('Características', 'Cuidado reconstrutor dos fios.', 'Tecnologia WO3 Quantic Complex.'), maskUsage, hairCare],
    sourceUrl: `${shop}wo3-quantic-complex-protein-force-mascara-m327g/`, missing: ['Lista INCI integral e advertências específicas da embalagem.'],
  },
  {
    code: 'P100-SUPREMO', name: 'Supremo Elixir 100 ml', category: 'Perfumaria',
    officialCode: '47454', ean: '7898760210660', image: 'supremo-elixir-100ml.webp', officeId: '870', line: 'supremo-elixir',
    summary: 'Supremo Elixir é uma fragrância masculina de perfil amadeirado aromático. Esta apresentação contém 100 ml e complementa a versão de 17 ml, com identidade e código próprios.',
    sections: [section('Apresentação', 'Frasco de 100 ml.'), section('Família olfativa', 'Amadeirado aromático.'),
      section('Características', 'Fragrância masculina de uso externo.'),
      section('Cuidados', 'Evite contato com os olhos e mucosas. Não aplique sobre pele irritada ou lesionada.', 'Conserve fechado e protegido da luz e do calor. Mantenha fora do alcance de crianças. Suspenda o uso em caso de irritação.')],
    sourceUrl: `${shop}supremo-elixir-100-ml-1mojr/`, missing: ['Ingredientes integrais, pirâmide olfativa e advertências do rótulo.', 'Preço de consultor próprio desta apresentação; permanece no preço comum até definição.'],
  },
  {
    code: 'NUT-VISARIS', name: 'Visaris 60 cápsulas de 590 mg', category: 'Nutracêuticos',
    officialCode: '5002901', ean: '7898760211513', image: 'visaris-590mg.webp', officeId: '875', line: 'visaris',
    summary: 'Visaris é um suplemento alimentar em cápsulas da Ozonteck, com vitamina A, astaxantina, luteína e zeaxantina. O frasco contém 60 cápsulas de 590 mg, correspondentes a 30 porções de duas cápsulas. A vitamina A auxilia na visão. Este produto não é um medicamento.',
    sections: [section('Apresentação', 'Frasco com 60 cápsulas de 590 mg.'),
      section('Componentes conhecidos', 'Vitamina A, astaxantina, luteína e zeaxantina.'),
      section('Ingredientes', 'Ésteres de astaxantina de Haematococcus pluvialis, luteína da flor de Tagetes erecta, zeaxantina, acetato de retinol e antiumectantes talco e estearato de magnésio.', 'Cápsula: gelatina e água purificada. Não contém glúten.'),
      section('Informação nutricional', 'Porção: 1,18 g (2 cápsulas). Porções por embalagem: 30.', 'Vitamina A: 800 µg (100% do valor diário).', 'Astaxantina: 4 mg.', 'Luteína: 10 mg.', 'Zeaxantina: 2 mg.', 'Valores por porção de duas cápsulas. Valor diário não estabelecido para astaxantina, luteína e zeaxantina.'),
      section('Modo de uso', 'Recomendação da embalagem: consumir 2 cápsulas por dia.', 'Produto destinado a adultos com 19 anos ou mais.'),
      section('Advertências', 'Este produto não é um medicamento.', 'Não deve ser consumido por gestantes, lactantes e crianças.', 'Não exceda a recomendação diária de consumo indicada na embalagem.', 'Mantenha fora do alcance de crianças.'),
      section('Conservação', 'Mantenha em local fresco e seco, ao abrigo da luz solar.', 'Após aberto, mantenha a embalagem bem fechada. Não consuma se o lacre de proteção estiver violado.'),
      section('Fabricante e identificação', 'O3TECK Indústria de Nutracêuticos e Suplementos Alimentares Ltda. CNPJ: 55.172.192/0001-05. Indústria brasileira.', 'Notificação de alimento: processo 25351.197161/2026-03. Situação ativa consultada na Anvisa em 30/11/2026.')],
    sourceUrl: 'https://consultas.anvisa.gov.br/#/alimentos/25351197161202603/', missing: [],
  },
];

// Read from the six individual packaging videos supplied on 30/11. The
// seventh clip confirms the range together. Only legible label facts are used;
// this is not a reconstruction of the small/blurred complete INCI lists.
export const novemberHairLabels: Record<string, { clip: number; ph: string; step?: number; purpose: string; ingredients: string[] }> = {
  'CAP-WO3-EQ-300': {clip:6,ph:'4,5 a 5,5',purpose:'Uso diário, pH equilibrado e proteção da cor.',ingredients:['Alanine','Aqua','Arginine','Aspartic Acid','Cocamidopropyl Betaine','Decyl Glucoside','Disodium EDTA','Glycerin']},
  'CAP-WO3-DTX-300': {clip:2,ph:'4,5 a 5,5',purpose:'Limpeza profunda, purificação e remoção de resíduos.',ingredients:['Alanine','Aqua','Arginine','Aspartic Acid','Citric Acid','Cocamidopropyl Betaine','Decyl Glucoside','Disodium EDTA']},
  'CAP-WO3-AMR-300': {clip:4,ph:'3,8 a 4,8',step:1,purpose:'Restauração e reposição de aminoácidos; fios mais resistentes.',ingredients:['Amino Bispropyl Dimethicone','Aqua','Argania Spinosa Kernel Oil','Behentrimonium Methosulfate','Butylene Glycol','Butyrospermum Parkii Butter','Camellia Sinensis Leaf Extract']},
  'CAP-WO3-PTN-300': {clip:3,ph:'3,8 a 4,8',step:2,purpose:'Reconstrução, reposição proteica e reforço estrutural.',ingredients:['Amino Bispropyl Dimethicone','Aqua','Argania Spinosa Kernel Oil','Behentrimonium Methosulfate','Butylene Glycol','Butyrospermum Parkii Butter','Camellia Sinensis Leaf Extract']},
  'CAP-WO3-LIP-300': {clip:1,ph:'3,8 a 4,8',step:3,purpose:'Umectação, reposição lipídica e controle do frizz.',ingredients:['Amino Bispropyl Dimethicone','Aqua','Argania Spinosa Kernel Oil','Behentrimonium Methosulfate','Butylene Glycol','Butyrospermum Parkii Butter','Camellia Sinensis Leaf Extract']},
  'CAP-WO3-HYD-300': {clip:5,ph:'3,8 a 4,8',step:4,purpose:'Hidratação, retenção de umidade e brilho espelhado.',ingredients:['Amino Bispropyl Dimethicone','Aqua','Argania Spinosa Kernel Oil','Behentrimonium Methosulfate','Butylene Glycol','Butyrospermum Parkii Butter','Camellia Sinensis Leaf Extract']},
};

for (const p of novemberLaunchProducts) {
  const label = novemberHairLabels[p.code];
  if (label) {
    p.sections.splice(1,0,section('Informações da embalagem',`pH informado no rótulo: ${label.ph}.`,label.purpose,
      ...(label.step ? [`Etapa ${label.step} do tratamento WO3 Quantic Complex, conforme a numeração da embalagem.`] : [])));
    p.sections.push(section('Ingredientes destacados',label.ingredients.join(', ')+'.',
      'Esta relação é parcial e não representa a composição completa do produto.'));
    p.missing = ['Transcrição integral da composição INCI; alguns trechos pequenos dos vídeos não permitem leitura segura.'];
  }
  const dimensions = p.code === 'NUT-VISARIS' ? '5 × 11 × 5 cm' : p.code === 'P100-SUPREMO' ? '5,5 × 11 × 5,5 cm' : '5 × 22 × 5 cm';
  const weight = p.code === 'NUT-VISARIS' ? 110 : p.code === 'P100-SUPREMO' ? 330 : p.code.includes('-EQ-') || p.code.includes('-DTX-') ? 339 : 324;
  p.sections.push(section('Embalagem para transporte', `Dimensões (largura × altura × comprimento): ${dimensions}.`, `Peso logístico da unidade embalada: ${weight} g. Esse peso inclui a embalagem e não representa o conteúdo líquido.`));
  const reviewedLabel = productVideoLabels20261202[p.code];
  if (reviewedLabel) {
    p.sections = p.sections.filter(item => !['Ingredientes destacados', 'Precauções'].includes(item.title));
    p.sections.push(section('Composição (INCI)', reviewedLabel.ingredients.join(', ') + '.',
      'Composição transcrita da embalagem apresentada. Confira também o rótulo da unidade recebida.'));
    p.sections.push(section('Precauções', ...videoLabelPrecautions20261202));
    p.missing = [];
  }
}

export const novemberPublicContent = Object.fromEntries(novemberLaunchProducts.map(p => [p.code, {
  summary: p.summary, line: p.line, sections: p.sections,
}]));

export function applyNovemberLaunchContent(research: Record<string, Research>) {
  for (const p of novemberLaunchProducts) research[p.code] = {
    checkedAt: productVideoLabels20261202[p.code] ? '2026-12-02' : '2026-11-30', level: p.code === 'NUT-VISARIS' || novemberHairLabels[p.code] ? 'label' : 'complementary',
    editorialReviewed: true, summary: p.summary, line: p.line, sections: p.sections,
    details: [], missing: p.missing,
    sources: [
      { label: 'Catálogo oficial Ozonteck, conferido em 27/11/2026', url: `https://office.grupoozonteck.com/catalog/${p.officeId}/modal` },
      { label: p.code === 'NUT-VISARIS' ? 'Consulta pública Anvisa, processo do rótulo' : 'Descrição complementar da loja Ozonteck Pinhal', url: p.sourceUrl },
    ],
    note: p.code === 'NUT-VISARIS'
      ? 'Transcrição das três fotos do frasco fornecidas por Lucas em 30/11/2026; fabricante, número e situação da notificação conferidos na Anvisa. Não equivale a certificação de lote.'
      : productVideoLabels20261202[p.code]
        ? `Rótulo conferido nos novos vídeos 4K de Arquivo.zip fornecidos por Lucas em 02/12/2026: ${productVideoLabels20261202[p.code].file}, quadro de composição em ${productVideoLabels20261202[p.code].seconds}s. Composição integral visível, modo de uso e precauções transcritos, sem inferir concentrações ou transferir ingredientes entre produtos.`
      : novemberHairLabels[p.code]
        ? `Rótulo conferido no vídeo ${novemberHairLabels[p.code].clip} fornecido por Lucas em 30/11/2026. pH, apresentação, modo de uso e precauções legíveis incorporados. Ingredientes apenas parciais, sem inferir a fórmula completa ou concentrações.`
        : 'Identidade e volume do catálogo oficial; descrição e uso cruzados com loja de revenda identificada. Não transpor fórmula dos produtos profissionais nem inferir ingredientes ou pH.',
  };
}
