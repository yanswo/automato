# Canteiro

A Canteiro é uma linguagem de programação fictícia criada para representar rotinas simples de hortas urbanas. O projeto foi desenvolvido na disciplina de Linguagens Formais e Autômatos.

## Objetivo

A linguagem permite representar situações como:

- declaração de valores de um canteiro;
- exibição de informações;
- decisões sobre umidade, chuva ou temperatura;
- repetição de tarefas;
- validação de blocos e expressões.

A Canteiro não executa ações físicas na horta. O programa funciona como um analisador que verifica se o código escrito segue as regras da linguagem.

## Exemplos de comandos

```canteiro
defina umidade = 20;
defina limite = 25;

mostre(umidade);

se (umidade >= 18) {
    mostre("umidade adequada");
} senao {
    mostre("regar o canteiro");
}

enquanto (umidade < limite) {
    umidade = umidade + 1;
}
```

## Funcionalidades

O analisador reconhece:

- palavras reservadas: `defina`, `mostre`, `se`, `senao` e `enquanto`;
- identificadores;
- números inteiros;
- textos entre aspas;
- operadores aritméticos e relacionais;
- parênteses, blocos e ponto e vírgula;
- comentários iniciados por `//`.

Também detecta:

- símbolos desconhecidos;
- erros de sintaxe;
- blocos não fechados;
- uso de variável não declarada.

## Estrutura

```text
canteiro.js
exemplo_canteiro.cant
testes_canteiro.txt
```

## Como executar

É necessário ter o Node.js instalado.

No terminal, dentro da pasta do projeto:

```powershell
node .\canteiro.js .\exemplo_canteiro.cant
```

Para analisar uma entrada digitada diretamente:

```powershell
'mostre(temperatura);' | node .\canteiro.js
```

## Resultado esperado

Para um programa correto:

```text
ACEITO: programa válido
```

Para um programa com erro:

```text
ERRO: 1:8: variável 'temperatura' não declarada
```

## Relação com a disciplina

O projeto utiliza:

- expressões regulares para descrever tokens;
- autômatos finitos para reconhecer padrões léxicos;
- gramática livre de contexto para comandos e blocos;
- pilha para explicar estruturas aninhadas;
- Máquina de Turing para discutir computação geral e limites de decidibilidade.

## Autor

Yan Lucas Araujo de Oliveira Silva  
UNINASSAU — 6º período matutino

## Repositório

[github.com/yanswo/automato](https://github.com/yanswo/automato)

