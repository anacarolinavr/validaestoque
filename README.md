# ValidaEstoque - Sistema de Gestão de Validade e Controle de Estoque

Este projeto consiste em uma aplicação web com o objetivo de auxiliar na gestão de estoques e principalmente no controle de prazos de validade de produtos. Nosso foco é atender pequenos e médios comércios varejistas de alimentos. Outros ramos de negócio podem se beneficiar também deste projeto, desde que sintam dificuldade em gerenciar o estoque de sua empresa.

A proposta está alinhada diretamente com os Objetivos de Desenvolvimento Sustentável (ODS) da ONU:
  - ODS 12 – Consumo e Produção Responsáveis (Meta 12.3): Visa reduzir o desperdício de alimentos per capita e diminuir as perdas de alimentos ao longo das cadeias de suprimento e armazenamento.
  - ODS 2 - Fome Zero e Agricultura Sustentável: Promove a eficiência no aproveitamento de insumos alimentícios em comunidades e estabelecimentos.

## Alunos integrantes da equipe

* Ana Carolina Viana Ribeiro
* Henrique Marques Pyramo
* Lucas Leite Silva
* Michael de Oliveira Faria
* Priscilla Eduarda Gonçalves Costa
* Wallace Gabriel Moreira Da Silva

## Professores responsáveis

* Wesley Dias Maciel
* Rommel Carneiro

## 1. Contexto do Projeto

### 1.1. Problema
Em pequenos e médios estabelecimentos, a conferência é manual ou por planilhas que ficam fácilmente desatualizadas, e este problema costuma facilitar a perda de itens por prazos de validade vencidos, ou por quebra de estoque (Quando há itens faltando). Por consequência, perdas financeiras acontecem pois em muitos casos, produtos precisam ser vendidos a preços menores (diminuindo a margem de lucro), perdendo vendas quando o sistema aponta a existência do produto e o estoque não tem, e principalmente a perda de dinheiro por precisar descartar os produtos vencidos

### 1.2. Objetivo do projeto
**Objetivo Geral:** Desenvolver uma aplicação web intuitiva para solucionar o problema de controle e gestão de estoque e prazos de validade, focada em pequenos e médios comércios varejistas de alimentos.

**Objetivos Específicos:**
* Automatizar a visualização de produtos próximos ao vencimento através de um painel de alertas visuais (estilo farol de cores).
* Viabilizar o registro rápido de baixas e saídas de produtos, calculando a projeção de valores financeiros perdidos e otimizando o planejamento de novas compras.
* Alinhar a gestão de recursos aos Objetivos de Desenvolvimento Sustentável da ONU (ODS 12 - Meta 12.3 e ODS 2), promovendo a redução do desperdício de alimentos.

### 1.3. Justificativa
De acordo com dados do SEBRAE e pesquisas da ABRAS (Associação Brasileira de Supermercados), a perda de produtos por vencimento representa entre 2% e 4% do faturamento bruto de pequenos mercados de bairro. Além disso, a ruptura de estoque causa a perda de até 7% das vendas potenciais, desgastando a relação de confiança com o cliente.

A automação simples e visual do saldo e das datas de validade tem o potencial de reduzir em até 80% as perdas por descarte, viabilizando ações preventivas (como liquidações ou doações). Assim, o projeto se justifica pela forte demanda por uma solução acessível, barata e sem a burocracia de sistemas ERP complexos, ajudando pequenos comerciantes a manterem a saúde financeira de seus negócios.

### 1.4. Público-Alvo
O público-alvo são os gestores, proprietários e colaboradores (auxiliares de estoque e atendentes) de pequenos e médios comércios do ramo alimentício, como minimercados, mercearias, padarias e hortifrutis de bairro.

* **Perfil:** Profissionais com faixa etária entre 20 e 55 anos, escolaridade de nível médio a superior.
* **Relação com tecnologia:** Possuem nível de conhecimento digital básico a intermediário, sendo muito habituados ao uso de smartphones e navegação web simples, necessitando de interfaces diretas e com poucos cliques.

## 2. Processo de Product Discovery

### 2.1. Matriz CSD

| Certezas | Suposições | Dúvidas |
| :--- | :--- | :--- |
| • Produtos possuem prazo de validade e datas diferentes.<br>• Produtos vencidos geram prejuízos e riscos sanitários.<br>• A falta de produtos causa perda de vendas.<br>• O estoque sofre movimentações constantes.<br>• O projeto alinha-se à ODS 12 da ONU. | • Muitos ainda usam cadernos/planilhas manuais.<br>• A rotina impede checagem diária item a item.<br>• Alertas visuais coloridos reduzem o descarte significativamente.<br>• Pequenos comerciantes preferem interfaces simples a ERPs complexos. | • Quantos produtos vencidos são perdidos por mês?<br>• Qual a antecedência ideal para alertas de vencimento?<br>• Quanto em vendas é perdido por falta de estoque?<br>• Quais informações são essenciais no cadastro do produto? |

### 2.2. Mapa de Stakeholders
* **Pessoas Fundamentais:** Funcionário do estoque, Gerente/Administrador, Proprietário do estabelecimento, Responsável pelas compras.
* **Pessoas Importantes:** Caixas e atendentes, Funcionários de outros setores, Fornecedores, Clientes.
* **Pessoas Influenciadoras:** Órgãos de fiscalização sanitária (Vigilância Sanitária), Setor Financeiro, Procon.

### 2.3. Pesquisa e Entendimento do Problema
O levantamento foi fundamentado em dados estatísticos setoriais (SEBRAE e ABRAS) que comprovam o impacto direto no faturamento (perda de 2% a 4% em vencimentos e 7% em ruptura). Constatou-se que a principal falha atual é a dependência humana para a checagem manual, o que, atrelado à rotina corrida do pequeno varejo, gera "pontos cegos" no depósito.

### 2.4. Personas
* **Luciano (28 anos) - Auxiliar de Estoque:** Focado na rotina operacional. Seu objetivo é identificar validades críticas e organizar o PVPS (Primeiro que Vence, Primeiro que Sai). Precisa de uma interface visual com alertas por cores (verde, amarelo, vermelho) acessível por celular.
* **Fernanda (35 anos) - Gerente Operacional:** Analítica e focada em resultados. Seu objetivo é criar promoções antecipadas para itens próximos do vencimento. Precisa de relatórios consolidados, indicadores claros e dados em tempo real para tomada de decisão ágil.
* **Roberto (52 anos) - Proprietário:** Cauteloso com custos, pé no chão. Seu objetivo é reduzir o prejuízo financeiro direto e garantir a lucratividade. Precisa de painéis resumidos e diretos exibindo o impacto em valores financeiros (R$), com uso simples e direto.
* **João (22 anos) - Atendente e Operador de Caixa:** Ágil e dinâmico. Seu objetivo é dar baixa em mercadorias e registrar intenções de vendas perdidas instantaneamente. Precisa de um sistema fluído e veloz com poucos cliques para evitar filas.

## 3. Processo de Product Design

### 3.1. Histórias de Usuários
* **US01 (Catálogo):** Como Gerente, quero cadastrar, listar, editar e excluir produtos no catálogo para ter um padrão de itens.
* **US02 (Lotes/Validade):** Como Auxiliar, quero cadastrar lotes com quantidade e vencimento, ordenados por expiração, para aplicar o modelo PVPS.
* **US03 (Categorias):** Como Gerente, quero gerenciar categorias com cores identificadoras para organizar o estoque por setores.
* **US04 (Saídas):** Como Atendente/Auxiliar, quero registrar saídas informando o motivo (venda, descarte, avaria) para abater o saldo e gerar histórico.
* **US05 (Fornecedores):** Como Proprietário/Gerente, quero gerenciar contatos de fornecedores para acesso rápido em caso de estoque mínimo.
* **US06 (Promoções):** Como Gerente, quero cadastrar descontos para lotes a vencer para evitar o descarte e mitigar prejuízos.
* **US07 (Vendas Perdidas):** Como Atendente, quero registrar produtos procurados em falta para calcular a projeção financeira de perda.
* **US08 (Dashboard Farol):** Como Equipe, quero um painel de alertas visuais estilo "Farol" para identificar em segundos urgências de validade e reposição.

### 3.2. Proposta de Valor
* **Produtos e Serviços:** Sistema de controle de estoque, cadastro de produtos/validades, registro de entradas/saídas, monitoramento e alertas automáticos, área para registrar destinos de descartes.
* **Aliviadores de Dores:** Evita repor estoque antes da hora; facilita identificação de produtos a vencer; reduz tempo gasto em buscas; evita surpresas durante conferências; reduz erros de contagem.
* **Criadores de Ganhos:** Reduz desperdícios; evita vencimentos sem uso; melhora planejamento de compras; economiza dinheiro; fornece visão geral rápida para tomada de decisão.

### 3.3. Projeto de Interface

> **🚨 [PREENCHER AQUI] 🚨 - INSIRA ABAIXO A IMAGEM DO FLUXO DO USUÁRIO (USER FLOW)**
@Wallace
![Exemplo de proposta de valor](images/exemplo-persona.png)

> **🚨 [PREENCHER AQUI] 🚨 - INSIRA ABAIXO AS IMAGENS DOS WIREFRAMES**
@Priscilla
![Exemplo de proposta de valor](images/exemplo-persona.png)


* **Link para o Protótipo:** https://marvelapp.com/prototype/d4e43j5

## 4. Metodologia

### 4.1. Ferramentas

* **Editor de Código:** VS Code: Por ser leve, ter extensões, e ser apresentado na disciplina como editor de código
* **Ferramentas de Comunicação:** WhatsApp
* **Ferramentas de Diagramação e Design:** Figma para os Wireframes, Marvelapp para protótipo interativo, Miro para fazer o mapa CSD e stakeholders
* **Plataformas de Hospedagem / Versionamento:** GitHub

### 4.2. Organização da Equipe e Divisão de Papéis

* **Scrum Master:** Wallace Gabriel Moreira Da Silva
* **Product Owner:** Priscilla Eduarda Gonçalves Costa
* **Equipe de Desenvolvimento (Dev Team):** 
	* Ana Carolina Viana Ribeiro
	* Henrique Marques Pyramo
	* Lucas Leite Silva
	* Michael de Oliveira Faria
	* Priscilla Eduarda Gonçalves Costa
	* Wallace Gabriel Moreira Da Silva
* **Design/UI:** 
	* Henrique Marques
	* Priscilla Eduarda Gonçalves Costa
	* Wallace Gabriel Moreira da Silva

### 4.3. Quadro de Controle de Tarefas (Kanban)

> **🚨 [PREENCHER AQUI] 🚨 - INSIRA O LINK OU A IMAGEM DO KANBAN DE VOCÊS (TRELLO, JIRA, GITHUB PROJECTS)**
Conferir novamente se não podemos utilizar o Azure DevOps, já que já tinha colocado tudo lá. De qualquer forma, a Priscilla criou coisas no trello, mas o professor pediu pra usarmos o GitHub Projects

## 5. Referências Bibliográficas

> **🚨 [PREENCHER AQUI] 🚨 - ADICIONAR OS LINKS DE ONDE VOCÊS TIRARAM OS DADOS DO SEBRAE E ABRAS, E OUTRAS REFERÊNCIAS.**
O professor falou que não precisava fazer pesquisa. Vale a pena conferir isso!

---

## Instruções de utilização 

> **IMPORTANTE: APAGUE ESSA SEÇÃO DE INSTRUÇÕES ANTES DE ENTREGAR SEU TRABALHO**

No desenvolvimento desse trabalho, o grupo deverá utilizar esse repositório como local para entrega de todos os artefatos a serem produzidos. Em especial, o grupo deverá providenciar a alteração dos seguintes arquivos:

* **Capa do projeto** (Esse arquivo aqui): Informação básica sobre o projeto, alunos do grupo e professores responsáveis;
* **Arquivo CITATION.cff**: descritor do projeto, utilizado para geração do certificado ao final da disciplina.
* **Pasta código**: todos os arquivos resultantes da programação do software.
* **Pasta docs --> arquivo README.md**: Documentação completa do projeto.
* **Pasta video**: video de apresentação do projeto.

Toda a documentação do projeto é estruturada por meio da linguagem Markdown adotada pelo GitHub e por diversas outras plataformas. Aprenda Markdown e use para documentar o projeto:

* [Sintaxe básica de gravação e formatação no GitHub - GitHub Docs](https://docs.github.com/pt/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax)
* [Markdown® Básico: Sintaxe, Uso &amp; Exemplos [Passo a Passo]](https://markdown.net.br/sintaxe-basica/)
