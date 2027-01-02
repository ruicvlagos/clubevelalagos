// Galerias de fotografias. Cada prova liga-se sozinha à sua galeria quando o nome (t) e o primeiro dia (i) são iguais aos do calendário.
// m: modalidade (c cruzeiro, l vela ligeira, w windsurf). fs: [ficheiro, largura, altura, descrição]. A descrição não aparece no site: é só para leitores de ecrã, sem nomes de barcos. Tradução em ingles.js.
// FOTOB: onde estão as fotografias. Se um dia passarem para outro armazém (Cloudflare), muda-se só aqui.
const FOTOB='img/gal/';
const GALERIAS=[
{id:'descobrimentos-2026',i:'2026-07-10',f:'2026-07-12',t:'Regata dos Portos dos Descobrimentos',m:'c',a:'Rui Raimundo',capa:0,
 x:'A largada da 35.ª edição, na baía de Lagos, a 11 de julho de 2026.',
 fs:[
['01',2000,1500,'Spi roxo à frente da frota, com Lagos ao fundo'],
['02',2000,1500,'Spi roxo e spi branco lado a lado'],
['03',2000,1500,'A frota com os spis em cima, em frente a Lagos'],
['04',2000,1500,'Spis branco, vermelho e amarelo em frente à cidade'],
['05',2000,1500,'Veleiro com spi roxo a passar pela costa'],
['06',1350,1800,'Spi roxo visto de perto'],
['07',2000,1500,'Dois barcos a caminho de Palos'],
['08',2000,1500,'Spi vermelho junto às falésias de Lagos'],
['09',2000,1500,'Dois barcos lado a lado, ao largo da costa'],
['10',2000,1500,'Spi vermelho com o reflexo na água'],
['11',2000,1500,'Spi às riscas azuis em frente à Meia Praia'],
['12',1350,1800,'Veleiro com spi amarelo'],
['13',1350,1800,'Casco preto e spi azul'],
['14',2000,1500,'Dois barcos com spis azuis'],
['15',2000,1500,'Spi azul-escuro, mar calmo'],
['16',1350,1800,'Spi às riscas azuis e laranja'],
['17',1350,1800,'Casco azul e spi às riscas'],
['18',2000,1500,'Três spis de cores diferentes'],
['19',1350,1800,'Spi laranja e verde em frente à praia'],
['20',1350,1800,'Spi laranja, verde e branco'],
['21',2000,1500,'Veleiro de dois mastros junto às falésias'],
['22',2000,1500,'Veleiro de dois mastros com spi às riscas vermelhas'],
['23',1350,1800,'Veleiro com spi roxo ao largo da costa'],
['24',1350,1800,'Spi azul e amarelo em frente à Meia Praia']]}];
