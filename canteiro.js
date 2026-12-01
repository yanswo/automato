
const fs = require('fs');

class ErroCanteiro extends Error { }

const PALAVRAS = {
  defina: 'DEFINA', mostre: 'MOSTRE', se: 'SE', senao: 'SENAO', enquanto: 'ENQUANTO'
};

const SIMBOLOS = {
  '+': 'MAIS', '-': 'MENOS', '*': 'VEZES', '/': 'DIVIDIR', '=': 'ATRIBUICAO',
  '>': 'MAIOR', '<': 'MENOR', '==': 'IGUAL', '!=': 'DIFERENTE',
  '>=': 'MAIOR_IGUAL', '<=': 'MENOR_IGUAL', '(': 'ABRE_PARENTESE',
  ')': 'FECHA_PARENTESE', '{': 'ABRE_BLOCO', '}': 'FECHA_BLOCO', ';': 'FIM_COMANDO'
};

class Lexer {
  constructor(codigo) {
    this.codigo = codigo;
    this.posicao = 0;
    this.linha = 1;
    this.coluna = 1;
  }

  avancar() {
    const caractere = this.codigo[this.posicao++];
    if (caractere === '\n') { this.linha++; this.coluna = 1; }
    else this.coluna++;
    return caractere;
  }

  token(tipo, valor, linha, coluna) { return { tipo, valor, linha, coluna }; }

  analisar() {
    const tokens = [];
    while (this.posicao < this.codigo.length) {
      const caractere = this.codigo[this.posicao];
      const linha = this.linha;
      const coluna = this.coluna;

      if (/\s/.test(caractere)) { this.avancar(); continue; }
      if (this.codigo.startsWith('//', this.posicao)) {
        while (this.posicao < this.codigo.length && this.codigo[this.posicao] !== '\n') this.avancar();
        continue;
      }

      if (/[A-Za-z_]/.test(caractere)) {
        const inicio = this.posicao;
        while (this.posicao < this.codigo.length && /[A-Za-z0-9_]/.test(this.codigo[this.posicao])) this.avancar();
        const valor = this.codigo.slice(inicio, this.posicao);
        tokens.push(this.token(PALAVRAS[valor] || 'IDENTIFICADOR', valor, linha, coluna));
        continue;
      }

      if (/[0-9]/.test(caractere)) {
        const inicio = this.posicao;
        while (this.posicao < this.codigo.length && /[0-9]/.test(this.codigo[this.posicao])) this.avancar();
        tokens.push(this.token('NUMERO', this.codigo.slice(inicio, this.posicao), linha, coluna));
        continue;
      }

      if (caractere === '"') {
        this.avancar();
        const inicio = this.posicao;
        while (this.posicao < this.codigo.length && this.codigo[this.posicao] !== '"') this.avancar();
        if (this.posicao === this.codigo.length) throw new ErroCanteiro(`${linha}:${coluna}: texto não terminado`);
        tokens.push(this.token('TEXTO', this.codigo.slice(inicio, this.posicao), linha, coluna));
        this.avancar();
        continue;
      }

      const dois = this.codigo.slice(this.posicao, this.posicao + 2);
      const simbolo = SIMBOLOS[dois] || SIMBOLOS[caractere];
      if (!simbolo) throw new ErroCanteiro(`${linha}:${coluna}: símbolo desconhecido '${caractere}'`);
      this.avancar();
      if (SIMBOLOS[dois]) this.avancar();
      tokens.push(this.token(simbolo, SIMBOLOS[dois] ? dois : caractere, linha, coluna));
    }
    tokens.push(this.token('FIM', '', this.linha, this.coluna));
    return tokens;
  }
}

class Parser {
  constructor(tokens) { this.tokens = tokens; this.posicao = 0; this.variaveis = new Set(); }
  atual() { return this.tokens[this.posicao]; }
  aceitar(tipo) { return this.atual().tipo === tipo ? this.tokens[this.posicao++] : null; }
  exigir(tipo) {
    const token = this.aceitar(tipo);
    if (!token) throw new ErroCanteiro(`${this.atual().linha}:${this.atual().coluna}: esperado ${tipo}`);
    return token;
  }

  analisar() { while (this.atual().tipo !== 'FIM') this.comando(); }

  comando() {
    if (this.aceitar('DEFINA')) {
      const nome = this.exigir('IDENTIFICADOR').valor;
      this.exigir('ATRIBUICAO'); this.expressao(); this.exigir('FIM_COMANDO');
      this.variaveis.add(nome); return;
    }
    if (this.aceitar('MOSTRE')) {
      this.exigir('ABRE_PARENTESE'); this.expressao(); this.exigir('FECHA_PARENTESE');
      this.exigir('FIM_COMANDO'); return;
    }
    if (this.aceitar('SE')) { this.condicaoEBloco(); if (this.aceitar('SENAO')) this.bloco(); return; }
    if (this.aceitar('ENQUANTO')) { this.condicaoEBloco(); return; }
    if (this.atual().tipo === 'IDENTIFICADOR') {
      const nome = this.tokens[this.posicao++];
      this.verificarVariavel(nome); this.exigir('ATRIBUICAO'); this.expressao(); this.exigir('FIM_COMANDO'); return;
    }
    throw new ErroCanteiro(`${this.atual().linha}:${this.atual().coluna}: comando inválido`);
  }

  condicaoEBloco() { this.exigir('ABRE_PARENTESE'); this.expressao(); this.exigir('FECHA_PARENTESE'); this.bloco(); }
  bloco() {
    this.exigir('ABRE_BLOCO');
    while (!['FECHA_BLOCO', 'FIM'].includes(this.atual().tipo)) this.comando();
    this.exigir('FECHA_BLOCO');
  }
  expressao() {
    this.termo();
    while (['MAIOR', 'MENOR', 'IGUAL', 'DIFERENTE', 'MAIOR_IGUAL', 'MENOR_IGUAL'].includes(this.atual().tipo)) { this.posicao++; this.termo(); }
  }
  termo() {
    this.fator();
    while (['MAIS', 'MENOS', 'VEZES', 'DIVIDIR'].includes(this.atual().tipo)) { this.posicao++; this.fator(); }
  }
  fator() {
    if (this.aceitar('NUMERO') || this.aceitar('TEXTO')) return;
    if (this.atual().tipo === 'IDENTIFICADOR') { const nome = this.tokens[this.posicao++]; this.verificarVariavel(nome); return; }
    if (this.aceitar('ABRE_PARENTESE')) { this.expressao(); this.exigir('FECHA_PARENTESE'); return; }
    throw new ErroCanteiro(`${this.atual().linha}:${this.atual().coluna}: expressão esperada`);
  }
  verificarVariavel(token) {
    if (!this.variaveis.has(token.valor)) throw new ErroCanteiro(`${token.linha}:${token.coluna}: variável '${token.valor}' não declarada`);
  }
}

function analisarCodigo(codigo) {
  const tokens = new Lexer(codigo).analisar();
  new Parser(tokens).analisar();
  return tokens;
}

function executar() {
  const arquivo = process.argv[2];
  const codigo = arquivo ? fs.readFileSync(arquivo, 'utf8') : fs.readFileSync(0, 'utf8');
  try {
    const tokens = analisarCodigo(codigo);
    console.log('ACEITO: programa válido\n\nTOKENS:');
    for (const token of tokens.slice(0, -1)) console.log(`${token.linha}:${token.coluna} - ${token.tipo}: ${JSON.stringify(token.valor)}`);
  } catch (erro) { console.error(`ERRO: ${erro.message}`); process.exitCode = 1; }
}

if (require.main === module) executar();
module.exports = { Lexer, Parser, analisarCodigo, ErroCanteiro };
