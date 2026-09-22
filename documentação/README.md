# Introdução

Informações básicas do projeto.

* **Projeto:** ValidaEstoque - Sistema de Gestão de Validade e Controle de Estoque
* **Repositório GitHub:** [https://github.com/ICEI-PUC-Minas-PBR-ADS/pbr-ads-2026-2-p1-tiaw-t1-722101-pbr-ads-2026-2-p1-tiaw-t1-7-eduarda345priscilla-pixel](https://github.com/ICEI-PUC-Minas-PBR-ADS/pbr-ads-2026-2-p1-tiaw-t1-722101-pbr-ads-2026-2-p1-tiaw-t1-7-eduarda345priscilla-pixel)
* **Membros da equipe:**
  * Ana Carolina Viana Ribeiro
  * Henrique Marques Pyramo
  * Lucas Leite Silva
  * Michael de Oliveira Faria
  * Priscilla Eduarda Gonçalves Costa
  * Wallace Gabriel Moreira Da Silva

A documentação do projeto é estruturada da seguinte forma:

1. Introdução
2. Contexto
3. Product Discovery
4. Product Design (**A entrega da fase de Concepção finaliza aqui**)
5. Metodologia
6. Solução Implementada
7. Referências

---

# Contexto

Detalhes sobre o espaço do problema, os objetivos do projeto, sua justificativa e público-alvo.

## Problema

Em pequenos e médios estabelecimentos, a conferência de estoque ainda é realizada de forma manual ou por meio de planilhas que ficam facilmente desatualizadas. Esse processo gera perdas financeiras severas pelo descarte de produtos vencidos e pela ruptura de estoque (quando o produto acaba sem que o gestor perceba). Como consequência, comerciantes perdem margem de lucro ao realizarem liquidações de última hora, perdem vendas por falta de itens e sofrem o prejuízo direto de descartar alimentos próprios para consumo.

## Objetivos

**Objetivo Geral:**
Desenvolver uma aplicação web intuitiva para solucionar o problema de controle de estoque e monitoramento de prazos de validade, focada em pequenos e médios comércios varejistas de alimentos.

**Objetivos Específicos:**
* Automatizar a visualização de produtos próximos ao vencimento através de um painel de alertas visuais (estilo farol de cores: verde, amarelo e vermelho).
* Viabilizar o registro rápido de baixas e saídas de produtos, calculando a projeção de valores financeiros perdidos e otimizando o planejamento de novas compras.
* Alinhar a gestão de recursos aos Objetivos de Desenvolvimento Sustentável da ONU (ODS 12 - Meta 12.3 e ODS 2), promovendo a redução do desperdício de alimentos.

## Justificativa

De acordo com dados do SEBRAE e pesquisas da ABRAS (Associação Brasileira de Supermercados), a perda de produtos por vencimento representa entre 2% e 4% do faturamento bruto de pequenos mercados de bairro. Além disso, a ruptura de estoque causa a perda de até 7% das vendas potenciais, desgastando a relação de confiança com o cliente.

A automação simples e visual do saldo e das datas de validade reduz em até 80% as perdas por descarte, viabilizando ações preventivas (como liquidações ou doações). O projeto se justifica pela forte demanda por uma solução acessível, barata e sem a burocracia de sistemas ERP complexos.

## Público-Alvo

O público-alvo são gestores, proprietários e colaboradores (auxiliares de estoque e atendentes) de pequenos e médios comércios alimentícios locais.
* **Perfil:** Profissionais entre 20 e 55 anos, com escolaridade de nível médio a superior.
* **Relação com tecnologia:** Nível de conhecimento digital básico a intermediário. Habituados ao uso de smartphones e navegação web simples, demandam interfaces diretas e fluxos operacionais rápidos (com poucos cliques).

---

# Product Discovery

## Etapa de Entendimento

### Matriz CSD

| Certezas | Suposições | Dúvidas |
| :--- | :--- | :--- |
| • Produtos possuem prazo de validade e datas diferentes.<br>• Produtos vencidos geram prejuízos e riscos sanitários.<br>• A falta de produtos causa perda de vendas.<br>• O estoque sofre movimentações constantes.<br>• O projeto alinha-se à ODS 12 da ONU. | • Muitos ainda usam cadernos/planilhas manuais.<br>• A rotina impede checagem diária item a item.<br>• Alertas visuais coloridos reduzem o descarte significativamente.<br>• Pequenos comerciantes preferem interfaces simples a ERPs complexos. | • Quantos produtos vencidos são perdidos por mês?<br>• Qual a antecedência ideal para alertas de vencimento?<br>• Quanto em vendas é perdido por falta de estoque?<br>• Quais informações são essenciais no cadastro do produto? |

### Mapa de Stakeholders
* **Pessoas Fundamentais:** Funcionário do estoque, Gerente/Administrador, Proprietário do estabelecimento, Responsável pelas compras.
* **Pessoas Importantes:** Caixas e atendentes, Funcionários de outros setores, Fornecedores, Clientes.
* **Pessoas Influenciadoras:** Órgãos de fiscalização sanitária (Vigilância Sanitária), Setor Financeiro, Procon.

---

## Etapa de Definição

### Personas

1. **Luciano (28 anos) - Auxiliar de Estoque:** Focado na rotina operacional. Seu objetivo é identificar validades críticas e organizar o PVPS (Primeiro que Vence, Primeiro que Sai). Precisa de uma interface visual com alertas por cores (verde, amarelo, vermelho) acessível por celular.
2. **Fernanda (35 anos) - Gerente Operacional:** Analítica e focada em resultados. Seu objetivo é criar promoções antecipadas para itens próximos do vencimento. Precisa de relatórios consolidados, indicadores claros e dados em tempo real para tomada de decisão ágil.
3. **Roberto (52 anos) - Proprietário:** Cauteloso com custos, pé no chão. Seu objetivo é reduzir o prejuízo financeiro direto e garantir a lucratividade. Precisa de painéis resumidos e diretos exibindo o impacto em valores financeiros (R$), com uso simples e direto.
4. **João (22 anos) - Atendente e Operador de Caixa:** Ágil e dinâmico. Seu objetivo é dar baixa em mercadorias e registrar intenções de vendas perdidas instantaneamente. Precisa de um sistema fluido e veloz com poucos cliques para evitar filas.

---

# Product Design

## Histórias de Usuários

| EU COMO... | QUERO/PRECISO ... | PARA ... |
| :--- | :--- | :--- |
| **Gerente Operacional** | Cadastrar, listar, editar e excluir produtos no catálogo | Ter um cadastro padronizado de todos os itens comercializados. |
| **Auxiliar de Estoque** | Cadastrar novos lotes informando quantidade e data de vencimento | Identificar os lotes que vencem primeiro e organizar a prateleira no modelo PVPS. |
| **Gerente Operacional** | Gerenciar categorias de produtos com cores identificadoras | Organizar o estoque por setores e facilitar as filtragens na busca. |
| **Atendente / Auxiliar** | Registrar saídas de estoque informando o motivo (venda, descarte, avaria) | Atualizar o saldo físico e manter o histórico de perdas gravado. |
| **Proprietário / Gerente** | Gerenciar contatos de fornecedores | Ter acesso rápido para reposição quando um item atingir o estoque mínimo. |
| **Gerente Operacional** | Cadastrar promoções e descontos para lotes próximos ao vencimento | Estimular a venda rápida, evitando o descarte total do produto. |
| **Atendente / Caixa** | Registrar a intenção de compra não atendida (venda perdida por falta de item) | Permitir que o sistema projete o valor financeiro perdido por falta de estoque. |
| **Equipe Operacional** | Visualizar um painel principal com alertas em formato de Farol (Vermelho, Amarelo, Verde) | Identificar em segundos os produtos que exigem ação imediata. |

## Proposta de Valor

* **Produtos e Serviços:** Sistema de controle de estoque, cadastro de produtos/validades, registro de entradas/saídas, monitoramento e alertas automáticos, área para registrar destinos de descartes.
* **Aliviadores de Dores:** Evita repor estoque antes da hora; facilita identificação de produtos a vencer; reduz tempo gasto em buscas; evita surpresas durante conferências; reduz erros de contagem.
* **Criadores de Ganhos:** Reduz desperdícios; evita vencimentos sem uso; melhora planejamento de compras; economiza dinheiro; fornece visão geral rápida para tomada de decisão.

## Projeto de Interface

### Wireframes
> **🚨 [PREENCHER AQUI] 🚨
* **Telas do Sistema:** Protótipos desenvolvidos no Figma para estruturação visual das telas de catálogo, alertas e controle de saldo.
  
  ![Wireframes](images/exemplo-wireframe.png)

### User Flow
> **🚨 [PREENCHER AQUI] 🚨
* **Fluxo do Usuário:** Mapeamento da navegação do usuário pelas funcionalidades do sistema.

  ![User Flow](images/exemplo-userflow.png)

### Protótipo Interativo
* ✅ **[Acesse o Protótipo Interativo no MarvelApp](https://marvelapp.com/prototype/d4e43j5)**

---

# Metodologia

## Ferramentas

| Ambiente | Plataforma | Justificativa / Uso |
| :--- | :--- | :--- |
| **Editor de Código** | VS Code | Utilizado por ser leve, flexível e padrão recomendado na disciplina. |
| **Comunicação** | WhatsApp | Utilizado para comunicação rápida e diária entre os membros do grupo. |
| **Diagramação e Design** | Figma / Miro / MarvelApp | Miro para Matriz CSD/Stakeholders, Figma para Wireframes e MarvelApp para o protótipo interativo. |
| **Repositório de Código** | GitHub | Plataforma utilizada para versionamento e entrega dos artefatos do projeto. |

## Gerenciamento do Projeto

A equipe organizou-se utilizando a metodologia ágil **Scrum**, estruturada da seguinte forma:

* **Scrum Master:** Wallace Gabriel Moreira Da Silva
* **Product Owner:** Priscilla Eduarda Gonçalves Costa
* **Equipe de Desenvolvimento (Dev Team):** Ana Carolina, Henrique Marques, Lucas Leite, Michael de Oliveira, Priscilla Eduarda, Wallace Gabriel.
* **Design/UI:** Henrique Marques, Priscilla Eduarda, Wallace Gabriel.

**Quadro Kanban:**
> **🚨 [PREENCHER AQUI] 🚨
Conferir com o professor se realmente não podemos usar o Azure DevOps, ou se podemos usar o Trello que a Priscilla fez

---

# Solução Implementada

*(Esta seção será preenchida na etapa final do projeto)*

## Vídeo do Projeto
*(A ser incluído na entrega final)*

## Funcionalidades
*(A ser incluído na entrega final)*

## Estruturas de Dados
*(A ser incluído na entrega final)*

## Módulos e APIs
*(A ser incluído na entrega final)*

---

# Referências

* ABRAS - Associação Brasileira de Supermercados. **Pesquisa de Eficiência Operacional e Perdas no Varejo**.
* SEBRAE. **Gestão de Estoque e Controle de Validade para Pequenos Negócios**.