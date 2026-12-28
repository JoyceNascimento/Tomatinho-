# 🍅 Tomatinho

Lista de compras do mês, organizada por corredor do mercado, com meta de gastos, lembretes de itens esquecidos, comparador de produtos e microinterações com som.

**Abrir o app:** https://joycenascimento.github.io/Tomatinho-/

## O que ele faz
- **Pé de tomate:** cada corredor é um tomate que amadurece conforme você marca os itens.
- **Adicionar rápido:** digite "2 leite" e ele vai para Laticínios sozinho.
- **Meta da compra:** defina quanto quer gastar; avisa em 80% e quando passar.
- **Lembretes:** "faz 2 meses que você não coloca leite na lista. Quer acrescentar?"
- **Comparar produtos:** escolha a prioridade (economizar, nutrição, ingredientes ou equilíbrio) e veja qual vale mais a pena.
- **Várias listas, histórico de gastos e backup** (salvar/restaurar arquivo).
- **Microinterações e sons** próprios, vibração no Android, respeita "reduzir movimento".
- **Funciona offline** e pode ser instalado na tela inicial do celular.

## Lista compartilhada
Com o Supabase configurado em `config.js`, em ☰ → *Compartilhar lista* você convida alguém por link. Os dois editam a mesma lista em tempo real e o app avisa quem marcou cada item. O banco é criado com `supabase/setup.sql`, e cada pessoa só vê as listas de que participa.

## Privacidade
Sem lista compartilhada, os dados ficam só no aparelho (localStorage). Listas compartilhadas ficam no Supabase, protegidas por login.

## Instalar no celular
- **Android (Chrome):** menu ⋮ → *Adicionar à tela inicial*.
- **iPhone (Safari):** Compartilhar → *Adicionar à Tela de Início*.

## Rodar localmente
Abra o `index.html` ou sirva a pasta: `python3 -m http.server`.
