/**
 * Gera supabase/migrations/004_bc_listings_seed_100.sql
 * Uso: node scripts/generate-seed.mjs
 */
import { writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const SEED_EMAIL = 'leandro@leandrosouza.info'

const locations = [
  'Matriz — São Paulo, SP',
  'Filial — Campinas, SP',
  'Torre Corporate — Rio de Janeiro, RJ',
  'Hub — Belo Horizonte, MG',
  'Escritório — Curitiba, PR',
  'Centro de Operações — Porto Alegre, RS',
  'Unidade — Brasília, DF',
  'Plant — Guarulhos, SP',
  'Campus — Florianópolis, SC',
  'Regional — Recife, PE',
]

const products = {
  eletronicos: [
    ['MacBook Air M1 2020 — 8GB/256GB', 4200, 'MacBook Air M1 em excelente estado de conservação, usado apenas para home office. Bateria ainda segura o dia todo com uso moderado. Acompanha carregador original MagSafe e caixa. Sem marcas profundas na carcaça. Formatação limpa, pronto para uso. Ideal para quem busca leveza e silêncio no trabalho diário.'],
    ['iPhone 13 128GB — azul', 2800, 'iPhone 13 azul, 128GB, desbloqueado e com iCloud limpo. Tela íntegra, sem trincas. Bateria em 86% de saúde. Câmera, Face ID e alto-falantes ok. Vendo porque troquei de modelo. Acompanha cabo USB-C para Lightning e capinha transparente.'],
    ['Monitor LG UltraWide 29" IPS', 850, 'Monitor LG 29WP60G-B ultrawide IPS Full HD. Perfeito para planilhas e duas janelas lado a lado. Pouco uso, sem dead pixels. Base com inclinação. HDMI e DisplayPort. Vendo por upgrade para 34". Retirada no escritório.'],
    ['Teclado mecânico Keychron K2', 320, 'Keychron K2 RGB, switches Gateron Brown. Bluetooth e USB-C. Layout ABNT2 via adesivos. Poucas semanas de uso. Sem key chatter. Acompanha caixa e cabo. Ótimo para quem digita o dia inteiro.'],
    ['Mouse Logitech MX Master 3S', 380, 'MX Master 3S grafite, scroll MagSpeed e sensor preciso. Ergonomia para mão direita. Bateria dura semanas. Bluetooth ou receptor Bolt incluso. Limpo e higienizado.'],
    ['Kindle Paperwhite 11ª geração', 520, 'Kindle Paperwhite 16GB, luz quente/fria ajustável. IPX8. Sem riscos na tela. Capa original Amazon e cabo inclusos. Biblioteca desvinculada.'],
    ['Webcam Logitech C920s Pro HD', 290, 'Webcam 1080p com microfone estéreo e tampa de privacidade. Usada em Teams/Zoom. Imagem nítida com boa luz. Fixação universal. Cabo USB-A longo.'],
    ['Headset Jabra Evolve2 65', 650, 'Headset corporativo com boom arm removível. Certificado Microsoft Teams. Bateria ~37h. Estofado higienizado. Estojo, cabo USB e dongle inclusos.'],
    ['Tablet Samsung Galaxy Tab S9 FE', 1900, 'Tab S9 FE Wi-Fi 128GB com S Pen. Tela 10,9" para PDFs e anotações. Android atualizado. Capa book cover original. Uso profissional apenas.'],
    ['SSD Samsung 1TB NVMe 990 Pro', 480, 'SSD M.2 1TB, SMART ok. Ideal upgrade notebook/desktop. Parafuso M.2 incluso. Embalagem original.'],
    ['Roteador Wi-Fi 6 TP-Link AX3000', 220, 'Archer AX55 dual band Wi-Fi 6. Cobertura estável até 80m². Resetado de fábrica. Fonte e cabo de rede inclusos.'],
    ['Apple Watch SE 2ª geração 44mm', 1100, 'Apple Watch SE GPS 44mm. Pulseira sport + nylon extra. Bateria dura o dia. Sem Activation Lock.'],
    ['Impressora HP LaserJet Pro M404n', 780, 'Laser monocromática, rede Ethernet. ~12 mil páginas. Ideal home office. Cabo de rede incluso. Retirada local.'],
    ['Caixa de som JBL Flip 6', 420, 'JBL Flip 6 azul IP67. Bluetooth 5.1. Bateria boa. Pequeno risco estético na grelha. Carregador USB-C.'],
    ['Carregador GaN 65W Baseus 3 portas', 140, 'GaN 65W, 2 USB-C + 1 USB-A. Carrega notebook e celular juntos. Quase novo. Cabo C-C 1m incluso.'],
    ['Ring Light 26cm com tripé', 95, 'Ring light LED com tripé até 1,60m. 3 temperaturas de cor. Ideal videochamadas. Fonte bivolt.'],
    ['HD Externo Seagate 2TB USB 3.0', 310, 'Backup Plus 2TB, SMART ok. exFAT Mac/Windows. Cabo incluso. Case sem amassados.'],
    ['Echo Dot 5ª geração', 180, 'Echo Dot com clock LED. Alexa em português. Reset de fábrica. Caixa e fonte originais.'],
    ['Controle Xbox Wireless — carbon black', 250, 'Controle Series X|S wireless. Sem drift. Pilhas Eneloop e cabo USB-C inclusos.'],
    ['Nobreak SMS 1200VA Bivolt', 390, 'Station II 1200VA bivolt. Bateria trocada há 4 meses. 4 tomadas com filtro.'],
  ],
  moveis: [
    ['Cadeira ergonômica Flexform Lynd', 950, 'Apoio lombar, braços 2D e reclinação. Mesh preto. Uso corporativo 2 anos, ainda confortável. Rodízios ok. Higienizada. Retirada necessária.'],
    ['Mesa escritório 140x70 cm — carvalho', 420, 'Mesa reta MDP carvalho claro, pés metálicos. Estável. Desmontada para transporte. Ideal home office.'],
    ['Estante industrial 5 prateleiras', 280, '180x80x40 cm ferro + MDF. Desmontável. Leve patina nos cantos. Retirada sábado.'],
    ['Armário alto 2 portas office', 350, '160x80 cm cinza grafite. Fechadura com 2 chaves. Interior limpo. Montado.'],
    ['Biombo divisor 3 folhas', 120, '180x160 cm tecido antracite. Dobrável. Separador de estações.'],
    ['Gaveteiro volante 3 gavetas', 180, 'Rodízios com freio. Branco. Gavetas correm bem. 40x50x60 cm.'],
    ['Poltrona decorativa veludo verde', 650, 'Pés palito madeira clara. Assento firme. Ambiente não fumante.'],
    ['Rack para TV até 55"', 240, 'Preto fosco, nichos laterais. Fixação parede inclusa. TV não inclusa.'],
    ['Banco baú MDP branco', 200, '100x40x45 cm, tampo acolchoado. Dobradiças a gas. Montagem simples.'],
    ['Mesa de centro redonda 80 cm', 190, 'Tampo vidro temperado, base ferro preto. Vidro sem lascados.'],
    ['Cabeceira casal estofada cinza', 320, '160 cm captonê. Fixação cama ou parede. Tecido limpo.'],
    ['Espelho corpo inteiro com moldura', 150, '170x60 cm moldura branca. Sem manchas no verso.'],
    ['Prateleiras flutuantes kit com 3', 85, '60 cm pinus natural. Parafusos inclusos. Nunca instaladas.'],
    ['Sofá 2 lugares cinza claro', 1200, '180 cm tecido impermeabilizado. Higienização profissional recente. Retirada com equipe.'],
    ['Escrivaninha em L compacta', 380, '120+80 cm canto de quarto. Gaveta com trava. Passagem de cabo.'],
    ['Banqueta alta cozinha — par', 160, 'Par 75 cm assento, madeira + ferro industrial. Preço pelo par.'],
    ['Nicho organizador 6 cubos', 110, '180x80 cm carvalho/branco. Desmontada.'],
    ['Painel ripado decorativo MDF', 240, '270x60 cm carvalho. Sobrou de sala de reunião. Manual incluso.'],
    ['Cama solteiro box + colchão', 550, 'Box + colchão D33 88x188. Sempre com protetor. Sem manchas.'],
    ['Puff redondo couro sintético', 90, '55 cm marrom café. Recheio firme. Fácil limpar.'],
  ],
  veiculos: [
    ['Honda Civic EXL 2018 — prata', 98500, 'Civic EXL 2.0 CVT, 78 mil km, revisões concessionária. Couro bege conservado. IPVA pago. Venda interna corporativa. Documentação em dia.'],
    ['Yamaha Fazer 250 2021 — azul', 18500, 'Fazer 250 ABS, 22 mil km. Bauleto Givi 35L. Revisões em dia. Transferência imediata.'],
    ['Bike caloi urban 700 — aro 29', 850, '21 marchas Shimano. Quadro M. Freios a disco. Revisão recente. Ciclocomputador incluso.'],
    ['Patinete elétrico Xiaomi Pro 2', 1200, 'Autonomia ~35 km. Bateria saudável. Carregador original. Ideal última milha.'],
    ['VW Gol 1.0 2016 — branco', 32900, '112 mil km. Ar gelando, direção hidráulica. Revisão correia recente.'],
    ['Capota marítima Saveiro cabine dupla', 680, 'Preta texturizada G6/G7. Sem rasgos. Retirada galpão.'],
    ['Rack de teto transversal universal', 220, 'Alumínio até 75 kg. Parafusos inox novos inclusos.'],
    ['Cadeirinha infantil Bebê Confort', 450, 'Grupo 1/2/3 isofix. Forração lavada. Nunca acidente. Manual incluso.'],
    ['Jet ski Sea-Doo Spark 2019', 42000, '900 ACE 2019 + trailer. 90h água doce. Revisão anual ok. Visita agendada.'],
    ['Retrovisor extra Ford Ka — par', 90, 'Elétricos originais pretos. Testados. Preço pelo par.'],
    ['Macaco hidráulico 2 toneladas', 130, 'Tipo jacaré com maleta. Vedações ok. Cabo manivela incluso.'],
    ['GPS Garmin DriveSmart 55', 480, 'Mapas América do Sul via Wi-Fi. Ventosa e cabo veicular.'],
    ['Capacete AGV K1 — tam. 58', 320, 'Preto fosco homologado. Forração lavada. Bolsa transporte.'],
    ['Suporte bike engate 2 bikes', 350, 'Engate 2 bicicletas 30 kg. Faixas e chave inclusas.'],
    ['Toyota Corolla XEi 2020 — preto', 112000, '54 mil km, único dono. Piloto adaptativo, Android Auto. Revisões Toyota.'],
    ['Skate longboard Sector 9', 280, 'Pintail 46", trucks Paris. Deck sem delaminação. Rolamentos lubrificados.'],
    ['Lona cobertura pick-up 1,8m', 150, 'Marítima reforçada com ilhoses. Impermeável. Corda inclusa.'],
    ['Rádio HT Motorola UHF — par', 400, 'Par profissional + base carregadora. Ideal eventos internos.'],
    ['Renault Kwid Zen 2022 — vermelho', 45800, '38 mil km. Multimídia espelhamento. Garantia fábrica. IPVA em dia.'],
    ['Kit ferramentas emergência veicular', 75, 'Cabo start, triângulo, colete, chave roda. Maleta rígida.'],
  ],
  servicos: [
    ['Aulas particulares de Excel avançado', 120, 'PROCV/XLOOKUP, tabelas dinâmicas e Power Query intro. Online ou presencial SP. R$ 120/h ou pacote 4h. Material PDF incluso.'],
    ['Consultoria organização home office', 200, 'Sessão 2h: ergonomia, cabos, iluminação. Checklist personalizado. SP presencial ou remoto.'],
    ['Manutenção preventiva notebooks', 150, 'Limpeza, pasta térmica e revisão Windows/macOS. Prazo 48h. Coleta campus corporativo.'],
    ['Tradução EN→PT documentos técnicos', 180, 'Manuais e apresentações. Entrega 48h até 2.000 palavras. NDA aceito.'],
    ['Design de slides corporativos', 250, 'Até 20 slides, entrega 3 dias úteis, 1 rodada ajustes. PowerPoint ou Google Slides.'],
    ['Personal organizer closet', 300, '4h KonMari adaptado. Região Campinas. Lista de organizadores sugerida.'],
    ['Montagem móveis RTA', 80, 'IKEA, Tok&Stok etc. Por hora. Ferramentas próprias. Sábados e feriados.'],
    ['Fotografia eventos internos', 400, 'Até 3h cobertura. 30 fotos editadas em 5 dias. SP capital.'],
    ['Consultoria LinkedIn e currículo', 180, '90 min online + gravação. Headline, about e palavras-chave.'],
    ['Aulas inglês conversação B1/B2', 100, '50 min online. Foco reuniões e e-mails. Pacote mensal com desconto.'],
    ['Instalação smart lock e campainha', 220, 'Visita prévia gratuita BH. Garantia 30 dias mão de obra.'],
    ['Revisão contratos freelance', 350, 'Paralegal certificado. Parecer escrito 72h até 10 páginas.'],
    ['Coach carreira — sessão diagnóstico', 280, '2h + plano 90 dias SMART. Online. Foco transição/promoção.'],
    ['Pet sitter fim de semana', 150, 'Cão ou gato pequeno/médio. Fotos diárias. Vacinação em dia.'],
    ['Formatação e backup PCs Windows', 100, 'Backup, Windows limpo, drivers. Prazo 24–48h.'],
    ['Personal trainer funcional — 4 sessões', 320, '50 min ar livre ou academia. CREF ativo. Curitiba centro.'],
    ['Consultoria finanças pessoais 1:1', 200, '90 min + planilha Google Sheets. Sem venda de produtos financeiros.'],
    ['Landing page simples', 600, 'One-page responsiva. Next.js ou HTML. 7 dias, 2 revisões.'],
    ['Massagem chair office — 30 min', 80, 'Shiatsu cadeira portátil. Faria Lima mediante sala reservada.'],
    ['Organização digital Google Drive', 170, 'Pastas, permissões, duplicatas. Até 500 GB. Remoto.'],
  ],
  outros: [
    ['Kit caneca + garrafa térmica Stanley', 180, 'Garrafa 950ml + caneca 350ml verde. Vedação perfeita. Pouco uso.'],
    ['Livro O Homem Mais Rico da Babilônia — novo', 35, 'Edição bolso lacrada. Comprei duplicado no evento.'],
    ['Violão Tagima Memphis MD18', 650, 'Cordas D\'Addario novas. Braço reto. Capa acolchoada inclusa.'],
    ['Cafeteira Nespresso Essenza Mini', 280, 'Preta 19 bars. Descalcificada. ~10 cápsulas inclusas.'],
    ['Jogo panelas antiaderente 5 peças', 220, 'Cerâmica creme. Antiaderente íntegro. Não indução.'],
    ['Tênis Nike Pegasus 40 — 42', 420, '~150 km rodados. Higienizado. Ideal 5–10 km.'],
    ['Mochila Targus 15,6" impermeável', 190, 'Compartimento notebook + bolso RFID. Poucas marcas de uso.'],
    ['Tabuleiro War + expansão América', 150, 'Peças completas com sleeves. Mapa íntegro.'],
    ['Kit 3 plantas home office', 95, 'Jiboia, zamioculca e espada-de-são-jorge. Guia de cuidados.'],
    ['Grill elétrico Britânia 2 em 1', 130, '127V. Placas removíveis. Manual incluso.'],
    ['Caixa ferramentas 108 peças Tramontina', 240, 'Maleta completa. Ideal apartamento ou carro.'],
    ['Violino estudante 4/4 com estojo', 890, 'Arco ok. Afinado em luthier. Ideal iniciante adulto.'],
    ['Projetor mini portátil 1080p', 520, '300 ANSI lumens. Android TV. HDMI e controle.'],
    ['Kit churrasco 12 peças inox', 160, 'Estojo alumínio. Usado 3 vezes. Segundo estojo lacrado disponível.'],
    ['Relógio Casio G-Shock DW5600', 380, 'Clássico quadrado preto. Cristal sem trincas. Bateria ok.'],
    ['Conjunto malas ABS 3 peças', 450, 'Rodinhas 360° e cadeado TSA. Vendo conjunto completo.'],
    ['Cooktop indução 2 bocas Philco', 310, '220V vidro temperado. Manual incluso. Panela compatível não inclusa.'],
    ['Drone DJI Mini 2 SE', 2100, '2 baterias + case. ~8h voo total. Registro DECEA orientado ao comprador.'],
    ['Coleção HQ Sandman — 10 volumes', 280, 'Edições BR bom estado. Vendo set completo.'],
    ['Tapete yoga premium 6mm', 70, 'TPE 183x61 cm teal. Antiderrapante. Alça inclusa.'],
  ],
}

function escapeSql(str) {
  return str.replace(/'/g, "''")
}

function padId(n) {
  return String(n).padStart(12, '0')
}

let idx = 0
const rows = []

for (const [category, items] of Object.entries(products)) {
  for (const [title, price, description] of items) {
    idx++
    const id = `a0000001-0000-4000-8000-${padId(idx)}`
    const location = locations[(idx - 1) % locations.length]
    const daysAgo = idx % 45
    rows.push(
      `  ('${id}', v_user_id, '00000000-0000-0000-0000-000000000000', '${escapeSql(title)}', '${escapeSql(description)}', ${price}, '{}', 'active', '${category}', '${escapeSql(location)}', now() - interval '${daysAgo} days' - (interval '1 hour' * ${idx % 24}))`
    )
  }
}

const sql = `-- =============================================================================
-- Migration: seed 100 anúncios de teste (bc_listings)
-- Execute no Supabase Studio → SQL Editor (após 001, 002, 003)
--
-- ANTES DE EXECUTAR: ajuste seed_user_email para o e-mail da sua conta Auth.
-- Reexecutar remove e recria os mesmos 100 anúncios (IDs fixos a0000001...).
-- =============================================================================

DO $$
DECLARE
  seed_user_email constant text := '${SEED_EMAIL}';
  v_user_id uuid;
BEGIN
  SELECT id INTO v_user_id
  FROM auth.users
  WHERE email = seed_user_email
  LIMIT 1;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não encontrado: %. Ajuste seed_user_email no script.', seed_user_email;
  END IF;

  DELETE FROM public.bc_listings
  WHERE id >= 'a0000001-0000-4000-8000-000000000001'::uuid
    AND id <= 'a0000001-0000-4000-8000-000000000100'::uuid;

  INSERT INTO public.bc_listings (
    id,
    user_id,
    organization_id,
    title,
    description,
    price,
    images,
    status,
    category,
    workplace_location,
    created_at
  ) VALUES
${rows.join(',\n')};

  RAISE NOTICE 'Seed concluído: ${idx} anúncios ativos para %', seed_user_email;
END $$;
`

const out = resolve(__dirname, '../supabase/migrations/004_bc_listings_seed_100.sql')
writeFileSync(out, sql)
console.log(`Gerado: ${out} (${idx} anúncios)`)
