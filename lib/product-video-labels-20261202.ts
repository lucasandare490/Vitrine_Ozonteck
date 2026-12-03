// Manually read from six 4K packaging videos in Arquivo.zip supplied by Lucas.
// Literal ingredient names and order from the label; no concentrations inferred.
type VideoLabel = { file: string; seconds: number; ingredients: string[] };
const ingredients = (text: string) => text.split(', ').map(item => item.trim());

export const productVideoLabels20261202: Record<string, VideoLabel> = {
  'CAP-WO3-DTX-300': {
    file: 'IMG_7814.MOV', seconds: 18.19,
    ingredients: ingredients('Alanine, Algin, Aqua, Arginine, Aspartic Acid, Benzyl Salicylate, Caprylyl Glycol, Citric Acid, Citrus Limon Fruit Extract, Cocamide DEA, Cocamidopropyl Betaine, Cucumis Sativus Fruit Extract, Decyl Glucoside, Disodium EDTA, Disodium Laureth Sulfosuccinate, Ethylhexylglycerin, Glycerin, Glycine, Glycol Distearate, Guar Hydroxypropyltrimonium Chloride, Helianthus Annuus Seed Oil (ozonized), Histidine, Hyaluronic Acid, Isoleucine, Lactic Acid, Lauryl Glucoside, Parfum, PCA, Phenoxyethanol, Phenylalanine, Polyquaternium-7, Proline, Pyrus Malus Fruit Extract, Serine, Sodium Benzoate, Sodium Chloride, Sodium Lactate, Sodium Laureth Sulfate, Sodium Lauroyl Sarcosinate, Sodium PCA, Tetrasodium EDTA, Threonine, Valine'),
  },
  'CAP-WO3-HYD-300': {
    file: 'IMG_7815.MOV', seconds: 12.34,
    ingredients: ingredients('Amino Bispropyl Dimethicone, Aqua, Argania Spinosa Kernel Oil, Behentrimonium Methosulfate, Butylene Glycol, Butyrospermum Parkii Butter, C12-15 Alkane/Cycloalkane/Aromatic Hydrocarbons, Camellia Sinensis Leaf Extract, Caprylyl Glycol, Cetearyl Alcohol, Cetrimonium Chloride, Cetyl Alcohol, Cetyl Palmitate, Cyclopentasiloxane, Cystoseira Amentacea/Caespitosa Brachycarpa Extract, Dimethicone, Disodium EDTA, Glycerin, Helianthus Annuus Seed Oil (ozonized), Hydrolyzed Adansonia Digitata Seed Extract, Lactic Acid, Lanolin, Limonene, Myristyl Alcohol, Olea Europaea Fruit Oil, Parfum, Persea Gratissima Butter, Phenoxyethanol, Phenyl Trimethicone, Polyaminopropyl Biguanide, Sodium PCA, Stearamidopropyl Dimethylamine, Stearyl Alcohol, Tea-Dodecylbenzenesulfonate, Tocopheryl Acetate, Trideceth-12'),
  },
  'CAP-WO3-EQ-300': {
    file: 'IMG_7816.MOV', seconds: 14.74,
    ingredients: ingredients('Alanine, Aqua, Arginine, Aspartic Acid, Benzyl Salicylate, Caprylyl Glycol, Citric Acid, Citronellol, Cocamide DEA, Cocamidopropyl Betaine, Decyl Glucoside, Disodium EDTA, Disodium Laureth Sulfosuccinate, Glycerin, Glycine, Glycol Distearate, Guar Hydroxypropyltrimonium Chloride, Helianthus Annuus Seed Oil (ozonized), Histidine, Isoleucine, Lactic Acid, Lauryl Glucoside, Linalool, Parfum, PCA, Phenoxyethanol, Phenylalanine, Polyquaternium-7, Proline, Serine, Sodium Benzoate, Sodium Chloride, Sodium Lactate, Sodium Laureth Sulfate, Sodium Lauroyl Sarcosinate, Sodium PCA, Tetrasodium EDTA, Threonine, Valine'),
  },
  'CAP-WO3-PTN-300': {
    file: 'IMG_7817.MOV', seconds: 14.52,
    ingredients: ingredients('Amino Bispropyl Dimethicone, Aqua, Argania Spinosa Kernel Oil, Behentrimonium Methosulfate, Benzyl Salicylate, Butylene Glycol, Butyrospermum Parkii Butter, C12-15 Alkane/Cycloalkane/Aromatic Hydrocarbons, Camellia Sinensis Leaf Extract, Caprylyl Glycol, Cetearyl Alcohol, Cetrimonium Chloride, Cetyl Alcohol, Cetyl Palmitate, Chenopodium Quinoa Extract, Cyclopentasiloxane, Cystoseira Amentacea/Caespitosa Brachycarpa Extract, Dimethicone, Disodium EDTA, Glycerin, Helianthus Annuus Seed Oil (ozonized), Hexyl Cinnamal, Hydrolyzed Adansonia Digitata Seed Extract, Hydrolyzed Collagen, Hydrolyzed Milk Protein, Hydrolyzed Rice Protein, Hydrolyzed Silk, Lactic Acid, Myristyl Alcohol, Olea Europaea Fruit Oil, Parfum, Persea Gratissima Butter, Phenoxyethanol, Phenyl Trimethicone, Polyaminopropyl Biguanide, Stearamidopropyl Dimethylamine, Stearyl Alcohol, Tea-Dodecylbenzenesulfonate, Tocopheryl Acetate, Trideceth-12'),
  },
  'CAP-WO3-LIP-300': {
    file: 'IMG_7818.MOV', seconds: 11.93,
    ingredients: ingredients('Amino Bispropyl Dimethicone, Aqua, Argania Spinosa Kernel Oil, Behentrimonium Methosulfate, Benzyl Salicylate, Butylene Glycol, Butyrospermum Parkii Butter, C12-15 Alkane/Cycloalkane/Aromatic Hydrocarbons, Camellia Sinensis Leaf Extract, Caprylyl Glycol, Cetearyl Alcohol, Cetrimonium Chloride, Cetyl Alcohol, Cetyl Palmitate, Cocos Nucifera Oil, Cyclopentasiloxane, Cystoseira Amentacea/Caespitosa Brachycarpa Extract, Dimethicone, Disodium EDTA, Elaeis Guineensis Kernel Oil, Glycerin, Helianthus Annuus Seed Oil (ozonized), Hydrolyzed Adansonia Digitata Seed Extract, Lactic Acid, Macadamia Ternifolia Seed Oil, Myristyl Alcohol, Olea Europaea Fruit Oil, Parfum, Persea Gratissima Butter, Phenoxyethanol, Phenyl Trimethicone, Polyaminopropyl Biguanide, Stearamidopropyl Dimethylamine, Stearyl Alcohol, Tea-Dodecylbenzenesulfonate, Tocopheryl Acetate, Trideceth-12'),
  },
  'CAP-WO3-AMR-300': {
    file: 'IMG_7819.MOV', seconds: 10.82,
    ingredients: ingredients('Alanine, Amino Bispropyl Dimethicone, Aqua, Argania Spinosa Kernel Oil, Arginine, Aspartic Acid, Behentrimonium Methosulfate, Butylene Glycol, Butylphenyl Methylpropional, Butyrospermum Parkii Butter, C12-15 Alkane/Cycloalkane/Aromatic Hydrocarbons, Camellia Sinensis Leaf Extract, Caprylyl Glycol, Cetearyl Alcohol, Cetrimonium Chloride, Cetyl Alcohol, Cetyl Palmitate, Cyclopentasiloxane, Cystoseira Amentacea/Caespitosa Brachycarpa Extract, Dimethicone, Disodium EDTA, Glycerin, Glycine, Helianthus Annuus Seed Oil (ozonized), Hexyl Cinnamal, Histidine, Hydrolyzed Adansonia Digitata Seed Extract, Hydroxyisohexyl 3-Cyclohexene Carboxaldehyde, Isoleucine, Lactic Acid, Limonene, Linalool, Myristyl Alcohol, Olea Europaea Fruit Oil, Parfum, PCA, Persea Gratissima Butter, Phenoxyethanol, Phenyl Trimethicone, Phenylalanine, Polyaminopropyl Biguanide, Proline, Serine, Sodium Lactate, Sodium PCA, Stearamidopropyl Dimethylamine, Stearyl Alcohol, Tea-Dodecylbenzenesulfonate, Threonine, Tocopheryl Acetate, Trideceth-12, Valine'),
  },
};

export const videoLabelPrecautions20261202 = [
  'Uso externo. Não utilizar sobre a pele irritada ou lesionada.',
  'Em caso de irritação, suspender imediatamente o uso. Evitar o contato com os olhos.',
  'Manter fora do alcance de crianças. Conservar o produto à temperatura ambiente, protegido do calor e da luz.',
];
