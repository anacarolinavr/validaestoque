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
7. Referências Bibliográficas

---

# Contexto

Detalhes sobre o espaço de problema, os objetivos do projeto, sua justificativa e público-alvo.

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

De acordo com a Pesquisa Abrappe de Perdas no Varejo Brasileiro 2024, as perdas em supermercados convencionais chegaram a 2,50% em 2023 e o vencimento foi responsável por 26,35% das quebras operacionais. Na pesquisa de Eficiência Operacional da ABRAS (2023), o prazo de validade aparece como a principal causa das quebras operacionais, com 43% em 2022. Além disso, a falta de produto na prateleira (ruptura de estoque) faz o cliente deixar de comprar, desgastando a relação de confiança com ele.

A automação simples e visual do saldo e das datas de validade ajuda a reduzir as perdas por descarte, viabilizando ações preventivas (como liquidações ou doações). O projeto se justifica pela forte demanda por uma solução acessível, barata e sem a burocracia de sistemas ERP complexos.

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

#### Persona 1: Luciano (28 anos)
![Persona1](imagem/personas/1%20-%20Luciano.png)
* **Trabalho:** Auxiliar de Estoque no comércio varejista alimentício
* **Hobby:** Jogar futebol no final de semana, ouvir música no celular e assistir a jogos do seu time
* **Objetos e Lugares:**
  * **Objetos físicos:** Rótulos de embalagens, prancheta com papel, caixas de papelão, estilete, pallets e prateleiras do estoque
  * **Objetos digitais:** Smartphone pessoal e um computador simples ou tablet do depósito
  * **Quando, onde e como:** Utiliza no depósito e no salão de vendas da loja, durante o expediente, para conferir lotes, organizar o estoque e verificar prazos de validade
* **Personalidade:** Prático, focado na rotina operacional, observador, gosta de manter as coisas em ordem e busca eficiência nas tarefas do dia a dia
* **Objetivos Chave:** Identificar validades críticas de forma rápida, organizar a reposição dos itens no modelo PVPS ("Primeiro que Vence, Primeiro que Sai") e evitar broncas por mercadorias vencidas esquecidas nas prateleiras. Precisa do serviço para não ter que conferir centenas de rótulos manualmente todos os dias
* **Sonhos:** Ser promovido no trabalho, obter estabilidade financeira e ser reconhecido pela sua eficiência e organização
* **Como devemos tratá-lo:** Oferecer uma interface extremamente visual, simples e intuitiva, com uso claro de cores (verde, amarelo e vermelho) que facilitem a identificação rápida dos problemas. O sistema deve valorizar o tempo dele com fluxos com o mínimo de cliques possível
* **Nunca devemos:** Apresentar telas poluídas, burocráticas, com excesso de texto ou navegação complexa; exigir preenchimentos longos e manuais que atrasem seu trabalho físico no depósito

---

#### Persona 2: Fernanda (35 anos)
![Persona2](imagem/personas/2%20-%20Fernanda.png)
* **Trabalho:** Gerente Operacional em minimercado/mercearia
* **Hobby:** Fazer caminhadas ao ar livre, ler livros de gestão/negócios e cozinhar para a família aos finais de semana
* **Objetos e Lugares:**
  * **Objetos físicos:** Calculadora, relatórios impressos, agenda de fornecedores e prateleiras da loja
  * **Objetos digitais:** Notebook de trabalho, smartphone e planilhas eletrônicas
  * **Quando, onde e como:** Utiliza no escritório da loja ou no balcão de atendimento, ao longo do dia, para planejar compras, monitorar perdas e elaborar estratégias de vendas
* **Personalidade:** Analítica, organizada, focada em metas e resultados, proativa e orientada à resolução de problemas
* **Objetivos Chave:** Visualizar relatórios de perdas em tempo real, criar promoções antecipadas para produtos próximos do vencimento e automatizar o controle de estoque mínimo. Precisa do serviço para ter previsibilidade operacional e tomar decisões ágeis antes que as mercadorias vençam
* **Sonhos:** Otimizar ao máximo os processos da loja, zerar o desperdício de alimentos, aumentar a margem de lucro e evoluir na carreira de gestão
* **Como devemos tratá-la:** Entregar um sistema que forneça dashboards consolidados, indicadores claros e dados estratégicos prontos para a tomada de decisão. Tratá-la com foco em eficiência, autonomia e controle operacional
* **Nunca devemos:** Ocultar dados sobre perdas, entregar informações desatualizadas ou depender de processos manuais passados por papel que causem surpresas com lotes já vencidos

---

#### Persona 3: Roberto (52 anos)
![Persona3](imagem/personas/3%20-%20Roberto.png)
* **Trabalho:** Proprietário de uma mercearia/minimercado familiar de bairro
* **Hobby:** Fazer churrasco para a família aos domingos, cuidar do jardim e conversar com vizinhos no bairro
* **Objetos e Lugares:**
  * **Objetos físicos:** Caderno de anotações, notas fiscais de fornecedores, caixas de mercadoria e o balcão da mercearia
  * **Objetos digitais:** Smartphone pessoal e computador/sistema do caixa
  * **Quando, onde e como:** Utiliza durante todo o dia na mercearia, alternando entre a atenção aos clientes no caixa, o recebimento de fornecedores e a checagem rápida do negócio no celular
* **Personalidade:** Dedicado, acolhedor, cauteloso com custos, pé no chão e muito focado em manter o negócio sustentável para a família
* **Objetivos Chave:** Reduzir o prejuízo financeiro causado pelo descarte de produtos e ter visibilidade direta do dinheiro acumulado em risco de vencimento. Precisa do serviço porque não tem tempo de vistoriar a loja inteira e necessita de uma solução simples, barata e sem burocracia
* **Sonhos:** Garantir a lucratividade e a sobrevivência da sua mercearia, oferecer sempre produtos frescos e deixar um patrimônio seguro para os filhos
* **Como devemos tratá-lo:** Apresentar painéis resumidos e diretos com o impacto em valores financeiros (R$), que possam ser acessados facilmente pelo celular ou pelo computador do caixa. Tratá-lo com objetividade e linguagem acessível, sem termos técnicos exagerados
* **Nunca devemos:** Oferecer sistemas caros, complexos, burocráticos ou difíceis de operar, que o façam sentir que está perdendo tempo ou que o façam ver o lucro do mês sendo jogado no lixo por mercadorias vencidas

---

#### Persona 4: João (22 anos)
![Persona4](imagem/personas/4%20-%20Jo%C3%A3o.png)
* **Trabalho:** Atendente e Operador de Caixa
* **Hobby:** Jogar videogame online, navegar em redes sociais e sair com amigos no fim de semana
* **Objetos e Lugares:**
  * **Objetos físicos:** Leitor de código de barras, máquina de cartão, comprovantes impressos e caixa registradora
  * **Objetos digitais:** Monitor/terminal do PDV (Ponto de Venda) e smartphone nos intervalos
  * **Quando, onde e como:** Utiliza no balcão de atendimento e caixa da loja durante o turno de trabalho, para registrar vendas, movimentações de saída e consultas rápidas
* **Personalidade:** Ágil, dinâmico, comunicativo, prático e focado em resolver pendências rapidamente
* **Objetivos Chave:** Dar baixa em produtos no estoque de forma instantânea e registrar intenções de vendas perdidas quando faltar produto. Precisa do serviço para atender os clientes com agilidade e encerrar o turno sem filas ou erros de divergência de saldo no sistema
* **Sonhos:** Concluir seus estudos, crescer profissionalmente e manter um bom ritmo de trabalho sem estresse operacional
* **Como devemos tratá-lo:** Disponibilizar uma interface leve, com busca rápida por nome ou código e poucos cliques para concluir ações. O sistema deve passar a sensação de fluidez e velocidade
* **Nunca devemos:** Fornecer telas lentas, poluídas, com excesso de etapas de validação ou navegação confusa que gere filas no caixa e aumente a chance de dar baixa no produto errado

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
* **Telas do Sistema:** Protótipos desenvolvidos no Figma para estruturação visual das telas de catálogo, alertas e controle de saldo.

  ![Wireframes](imagem/login.jpeg)
  ![Wireframes](imagem/relatorio2.jpeg)
  ![Wireframes](imagem/produtos.jpeg)
  ![Wireframes](imagem/produtos2.jpeg)
  ![Wireframes](imagem/produtos3.jpeg)
  ![Wireframes](imagem/lotes.jpeg)
  ![Wireframes](imagem/lotes2.jpeg)
  ![Wireframes](imagem/lotes3.jpeg)
  ![Wireframes](imagem/categoria.jpeg)
  ![Wireframes](imagem/categoria2.jpeg)
  ![Wireframes](imagem/categoria3.jpeg)
  ![Wireframes](imagem/fornecedores.jpeg)
  ![Wireframes](imagem/fornecedores2.jpeg)
  ![Wireframes](imagem/fornecedores3.jpeg)
  ![Wireframes](imagem/promoções.jpeg)
  ![Wireframes](imagem/promoções2.jpeg)
  ![Wireframes](imagem/promoções3.jpeg)
  ![Wireframes](imagem/relatorio.jpeg)
  ![Wireframes](imagem/relatorio3.jpeg)
### User Flow

* **Fluxo do Usuário:** Mapeamento da navegação do usuário pelas funcionalidades do sistema.

  ![User Flow](imagem/userflow.png)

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

O acompanhamento das tarefas foi feito em um quadro Kanban no GitHub Projects, dentro da organização do curso. O projeto é privado, então os prints e as exportações abaixo registram o quadro.

https://github.com/orgs/ICEI-PUC-Minas-PBR-ADS/projects/182/

* **Colunas:** Recursos (modelos e listas reutilizáveis), Backlog, Para fazer, Fazendo, Controle de qualidade, Feito e Bloqueado (o card precisa ter um comentário dizendo o motivo)
* **Campos de cada card:** Responsável, Sprint (Concepção, Sprint 1, Sprint 2, Sprint 3 e Entrega final) e data de conclusão
* **Visões:** Quadro (colunas) e Tabela (lista com todos os campos)

![Quadro Kanban, colunas Recursos, Backlog, Para fazer e Fazendo](imagem/kanban1.png)

![Quadro Kanban, colunas Para fazer, Fazendo, Controle de qualidade, Feito e Bloqueado](imagem/kanban2.png)

Exportações do quadro (texto separado por tabulação):

* [Visão Quadro](arquivo/ValidaEstoque%20-%20Kanban%20-%20Quadro.tsv)
* [Visão Tabela](arquivo/ValidaEstoque%20-%20Kanban%20-%20Tabela.tsv)

---

# Solução Implementada

Esta seção mostra o que foi implementado: o vídeo, as telas, as estruturas de dados e as bibliotecas usadas.

## Vídeo do Projeto

O vídeo apresenta o problema das perdas por vencimento e por falta de produto e mostra o ValidaEstoque em uso, seguindo a rotina das personas.

Link do vídeo: (inserir o link do YouTube)

## Funcionalidades

Todas as telas, exceto a de login, exigem usuário logado. O menu lateral dá acesso a cada módulo e o nome "ValidaEstoque" no topo volta para o Painel Farol.

### Funcionalidade 1 - Login e cadastro de usuário

Tela de entrada do sistema.

* Entrar com e-mail e senha
* Botão "Registrar" abre o cadastro de novo usuário (usuário, nome, e-mail e senha com confirmação). Não aceita e-mail repetido
* Depois do login, o sistema volta para a página que o usuário tentou abrir ou para o Painel Farol
* Usuários de teste: `fernanda@validaestoque.com` e `luciano@validaestoque.com`, senha `123456`
* **Estrutura de dados:** [Usuários](#ed-usuarios)
* **Instruções de acesso:**
  * Abra o site (`http://localhost:3000`). Sem login, o sistema abre a tela de login
  * Para sair, clique em "Sair" no fim do menu lateral
* **Tela da funcionalidade:**

<!-- Print da tela: salvar em imagem/telas/login.png e trocar esta linha pela imagem -->
_Print da tela a inserir._

### Funcionalidade 2 - Painel Farol

Página inicial. Mostra em segundos quais produtos precisam de ação (história 9.8).

* Três contadores de produtos, um por cor:

| Cor | Quando o produto entra |
| :--- | :--- |
| Vermelho (crítico) | Estoque zerado, ou algum lote com saldo vencendo em até 7 dias (inclui lote já vencido) |
| Amarelo (atenção) | Algum lote com saldo vencendo entre 8 e 30 dias, ou estoque no mínimo ou abaixo |
| Verde (tudo certo) | Todos os outros casos |

* Clicar em um contador filtra a tabela "Produtos por urgência" só com os produtos daquela cor. A tabela mostra o lote mais crítico, a validade, os dias para vencer e o motivo da cor de cada produto
* Cards de resumo: produtos cadastrados, sem estoque, no estoque mínimo ou abaixo, valor em estoque, valor em risco de vencimento (lotes que vencem em até 30 dias), valor já vencido e promoções ativas
* Os valores são saldo × preço de venda do produto
* **Estrutura de dados:** [Produtos](#ed-produtos), [Lotes](#ed-lotes), [Movimentações](#ed-movimentacoes), [Promoções](#ed-promocoes)
* **Instruções de acesso:**
  * Faça login. O painel abre logo em seguida
  * De qualquer outra tela, clique em "ValidaEstoque" no topo
* **Tela da funcionalidade:**

<!-- Print da tela: salvar em imagem/telas/painel.png e trocar esta linha pela imagem -->
_Print da tela a inserir._

### Funcionalidade 3 - Produtos

Cadastro, listagem, edição e exclusão de produtos (história 9.1).

* Campos: nome, código interno (botão "Gerar"), código de barras (botão "Leitor" para digitar ou escanear), unidade de medida, estoque mínimo, categoria e fornecedor escolhidos em lista, preço de venda e margem de lucro
* O código de barras e o código interno não podem repetir
* Só fornecedores ativos aparecem na lista
* A listagem mostra o estoque de cada produto, calculado pelos lotes. Pesquisa por nome, código, código de barras, categoria ou fornecedor
* Não exclui produto que tenha lotes, movimentações, promoções ou vendas perdidas
* Ao renomear um produto, o nome também é atualizado nas vendas perdidas dele
* **Estrutura de dados:** [Produtos](#ed-produtos)
* **Instruções de acesso:**
  * Faça login e clique em "Produtos" no menu lateral
  * Para cadastrar, clique em "+ Cadastrar produto". Para alterar ou excluir, use "Editar" ou "Excluir" na linha do produto
* **Tela da funcionalidade:**

<!-- Print da tela: salvar em imagem/telas/produtos.png e trocar esta linha pela imagem -->
_Print da tela a inserir._

### Funcionalidade 4 - Lotes

Cadastro e acompanhamento dos lotes de cada produto (história 9.2).

* Campos: produto, número do lote, quantidade de entrada, data de entrada, data de vencimento e fornecedor
* A data de vencimento não pode ser antes da data de entrada. O número do lote não pode repetir no mesmo produto
* A listagem segue o PVPS: o lote que vence primeiro fica no topo e os esgotados vão para o fim
* Cada lote mostra saldo, dias para vencer e uma bolinha de status:

| Status | Regra |
| :--- | :--- |
| Vencido | Validade já passou |
| Crítico | Vence em até 7 dias |
| Atenção | Vence entre 8 e 30 dias |
| Seguro | Vence em mais de 30 dias |
| Esgotado | Saldo zero |

* Lote com movimentações ou promoções não é excluído. Lote que acabou continua registrado como "Esgotado"
* **Estrutura de dados:** [Lotes](#ed-lotes)
* **Instruções de acesso:**
  * Faça login e clique em "Lotes" no menu lateral
  * Para cadastrar, clique em "+ Cadastrar lote". Para alterar ou excluir, use os botões na linha do lote
* **Tela da funcionalidade:**

<!-- Print da tela: salvar em imagem/telas/lotes.png e trocar esta linha pela imagem -->
_Print da tela a inserir._

### Funcionalidade 5 - Categorias

Organização dos produtos por setor (história 9.3).

* Campos: nome, descrição e cor (usada para identificar a categoria na listagem)
* Pesquisa por nome
* Não exclui categoria que tenha produtos ou que esteja no cadastro de algum fornecedor
* **Estrutura de dados:** [Categorias](#ed-categorias)
* **Instruções de acesso:**
  * Faça login e clique em "Categorias" no menu lateral
  * Para cadastrar, clique em "+ Cadastrar categoria"
* **Tela da funcionalidade:**

<!-- Print da tela: salvar em imagem/telas/categorias.png e trocar esta linha pela imagem -->
_Print da tela a inserir._

### Funcionalidade 6 - Fornecedores

Contatos dos fornecedores para a reposição (história 9.5).

* Campos: razão social, CNPJ (com máscara e validação dos dígitos), telefone, e-mail, categorias fornecidas (pode marcar várias) e ativo/inativo
* O CNPJ não pode repetir
* Pesquisa por nome, categoria, CNPJ, telefone ou e-mail. Filtro "Todos", "Ativos" ou "Inativos"
* Botão "Ativar" ou "Inativar" direto na listagem. Fornecedor inativo não aparece no cadastro de produtos e lotes
* Só exclui fornecedor inativo e que não tenha produtos nem lotes
* **Estrutura de dados:** [Fornecedores](#ed-fornecedores)
* **Instruções de acesso:**
  * Faça login e clique em "Fornecedores" no menu lateral
  * Para cadastrar, clique em "+ Cadastrar fornecedor"
* **Tela da funcionalidade:**

<!-- Print da tela: salvar em imagem/telas/fornecedores.png e trocar esta linha pela imagem -->
_Print da tela a inserir._

### Funcionalidade 7 - Movimentações

Registro de entradas e saídas de estoque (história 9.4).

* Toda movimentação é de um lote. Ao escolher o produto, a lista mostra os lotes dele do que vence primeiro para o último, com validade e saldo
* Tipos e motivos:

| Tipo | Motivos |
| :--- | :--- |
| Entrada | Compra |
| Saída | Venda, descarte por vencimento, avaria, consumo interno |

* A tela mostra o saldo atual do lote e o saldo depois da movimentação
* Bloqueia saída maior que o saldo do lote. A data não pode ser futura nem anterior à entrada do lote
* Avisa (sem bloquear) quando alguém tenta registrar venda de um lote vencido
* O responsável já vem preenchido com o usuário logado, mas pode ser trocado
* Listagem com filtros de tipo, produto, lote e período, e pesquisa por produto, lote ou responsável
* **Estrutura de dados:** [Movimentações](#ed-movimentacoes)
* **Instruções de acesso:**
  * Faça login e clique em "Movimentações" no menu lateral
  * Para registrar, clique em "+ Cadastrar movimentação"
* **Tela da funcionalidade:**

<!-- Print da tela: salvar em imagem/telas/movimentacoes.png e trocar esta linha pela imagem -->
_Print da tela a inserir._

### Funcionalidade 8 - Promoções

Promoções para vender os lotes que estão perto do vencimento (história 9.6).

* Toda promoção é ligada a um lote do produto
* O preço original vem do preço de venda do produto. O usuário informa o desconto ou o preço promocional e o sistema calcula o outro
* Não aceita duas promoções do mesmo lote no mesmo período
* O status é calculado na hora:

| Status | Quando |
| :--- | :--- |
| Agendada | Antes da data de início |
| Ativa | Dentro do período, com o lote com saldo e dentro da validade |
| Encerrada | O período acabou, o lote zerou ou o lote venceu |
| Cancelada | Marcada como cancelada na tela de edição |

* Listagem com filtro por status e pesquisa por produto, lote ou descrição
* **Estrutura de dados:** [Promoções](#ed-promocoes)
* **Instruções de acesso:**
  * Faça login e clique em "Promoções" no menu lateral
  * Para cadastrar, clique em "+ Cadastrar promoção". Para cancelar, clique em "Editar" e marque "Promoção cancelada"
* **Tela da funcionalidade:**

<!-- Print da tela: salvar em imagem/telas/promocoes.png e trocar esta linha pela imagem -->
_Print da tela a inserir._

### Funcionalidade 9 - Vendas perdidas

Registro de quando o cliente procura um produto e a loja não tem (história 9.7).

* O item pode ser um produto do catálogo ou um item não cadastrado. Se o nome digitado bater com um produto do catálogo, a tela sugere usar o produto
* Valor estimado = quantidade procurada × preço unitário
* Motivos: produto indisponível, quantidade insuficiente ou produto fora do catálogo
* A listagem mostra o total perdido no mês escolhido e o ranking dos 5 itens mais procurados em falta, com o fornecedor do produto
* O botão "Pedido efetuado ao fornecedor" arquiva a pendência. O botão "Reabrir" volta para pendente
* Filtro por situação: pendentes, pedido efetuado (arquivadas) ou todas
* **Estrutura de dados:** [Vendas perdidas](#ed-vendas-perdidas)
* **Instruções de acesso:**
  * Faça login e clique em "Vendas perdidas" no menu lateral
  * Para registrar, clique em "+ Registrar venda perdida"
* **Tela da funcionalidade:**

<!-- Print da tela: salvar em imagem/telas/vendas-perdidas.png e trocar esta linha pela imagem -->
_Print da tela a inserir._

### Funcionalidade 10 - Relatórios

Visão das perdas para a gerência. A tela só lê os dados, não grava nada.

* Perda é toda saída com motivo "descarte por vencimento" ou "avaria". O valor é quantidade × preço de venda atual do produto
* Filtro de período com atalhos (este mês, últimos 30 dias, últimos 90 dias, tudo)
* Resumo do período: total perdido, itens perdidos e valor perdido por vencimento
* Perdas por motivo, perdas por mês e ranking dos produtos com mais perda por vencimento
* Histórico de perdas com pesquisa por produto ou lote
* Resumo das vendas perdidas do mês, com os produtos mais procurados em falta
* Botão "Imprimir" para gerar a versão em papel ou PDF
* **Estrutura de dados:** [Movimentações](#ed-movimentacoes), [Produtos](#ed-produtos), [Lotes](#ed-lotes), [Vendas perdidas](#ed-vendas-perdidas)
* **Instruções de acesso:**
  * Faça login e clique em "Relatórios" no menu lateral
* **Tela da funcionalidade:**

<!-- Print da tela: salvar em imagem/telas/relatorios.png e trocar esta linha pela imagem -->
_Print da tela a inserir._

## Estruturas de Dados

Os dados ficam no arquivo `código-fonte/db/db.json`, servido pelo JSON Server. São 8 coleções. Os ids são sempre texto.

O estoque não é gravado em nenhuma coleção. O saldo de um lote é a quantidade de entrada mais as entradas e menos as saídas das movimentações daquele lote. O estoque do produto é a soma dos saldos dos lotes dele. O status da promoção também não é gravado: é calculado na tela.

<a id="ed-usuarios"></a>
### Estrutura de Dados - Usuários

Usuários que acessam o sistema.

```json
{
  "id": "1",
  "nome": "Fernanda Costa",
  "email": "fernanda@validaestoque.com",
  "senha": "123456",
  "perfil": "gerente"
}
```

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| id | texto | Identificador |
| nome | texto | Nome completo. É o nome gravado como responsável nas movimentações |
| email | texto | E-mail usado no login |
| senha | texto | Senha de acesso |
| perfil | texto | Papel na loja (gerente, estoquista, administrador). Só informativo |
| login | texto | Nome de usuário. Gravado pelos cadastros feitos na tela de login |

<a id="ed-categorias"></a>
### Estrutura de Dados - Categorias

Setores usados para organizar os produtos.

```json
{
  "id": "1",
  "nome": "Cereais",
  "descricao": "Grãos e cereais em geral",
  "cor": "#C9A227"
}
```

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| id | texto | Identificador |
| nome | texto | Nome da categoria |
| descricao | texto | Descrição curta |
| cor | texto | Cor no formato `#rrggbb` |

<a id="ed-fornecedores"></a>
### Estrutura de Dados - Fornecedores

Empresas que vendem os produtos para a loja.

```json
{
  "id": "1",
  "razaoSocial": "Distribuidora Minas LTDA.",
  "cnpj": "12.345.678/0001-95",
  "telefone": "(31) 99999-9999",
  "email": "contato@distribuidoraminas.example",
  "categoriasFornecidas": ["1", "5"],
  "ativo": true
}
```

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| id | texto | Identificador |
| razaoSocial | texto | Nome da empresa |
| cnpj | texto | CNPJ com máscara, único |
| telefone | texto | Telefone com DDD |
| email | texto | E-mail de contato |
| categoriasFornecidas | lista de texto | Ids das categorias que o fornecedor entrega |
| ativo | booleano | `false` tira o fornecedor das listas de novos produtos e lotes |

<a id="ed-produtos"></a>
### Estrutura de Dados - Produtos

Catálogo de produtos da loja. Não tem campo de estoque.

```json
{
  "id": "1",
  "nome": "Arroz 5kg",
  "codigo": "PRD-O1BO85",
  "codigoBarras": "7891234567890",
  "unidadeMedida": "pct",
  "estoqueMinimo": 20,
  "categoriaId": "1",
  "categoria": "Cereais",
  "precoVenda": 27.9,
  "margemLucro": 12,
  "fornecedorId": "1",
  "fornecedor": "Distribuidora Minas LTDA."
}
```

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| id | texto | Identificador |
| nome | texto | Nome do produto |
| codigo | texto | Código interno, único |
| codigoBarras | texto | Código de barras (só números), único |
| unidadeMedida | texto | Unidade de venda (un, kg, pct...) |
| estoqueMinimo | número | Quantidade que deixa o produto em atenção no Farol |
| categoriaId | texto | Id da categoria |
| categoria | texto | Nome da categoria, copiado para a listagem |
| precoVenda | número | Preço de venda em R$ |
| margemLucro | número | Margem de lucro em % |
| fornecedorId | texto | Id do fornecedor |
| fornecedor | texto | Razão social do fornecedor, copiada para a listagem |

<a id="ed-lotes"></a>
### Estrutura de Dados - Lotes

Cada entrega de um produto, com a sua validade.

```json
{
  "id": "3",
  "produtoId": "1",
  "fornecedorId": "1",
  "numeroLote": "L2026-0905",
  "quantidade": 15,
  "dataEntrada": "2026-09-05",
  "dataValidade": "2027-06-30"
}
```

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| id | texto | Identificador |
| produtoId | texto | Id do produto |
| fornecedorId | texto | Id do fornecedor que entregou o lote |
| numeroLote | texto | Número do lote, único dentro do produto |
| quantidade | número | Quantidade de entrada. Já conta no saldo, sem precisar de movimentação |
| dataEntrada | texto (aaaa-mm-dd) | Data em que o lote chegou |
| dataValidade | texto (aaaa-mm-dd) | Data de vencimento |

<a id="ed-movimentacoes"></a>
### Estrutura de Dados - Movimentações

Entradas e saídas de cada lote. É daqui que saem o saldo e o histórico de perdas.

```json
{
  "id": "2",
  "produtoId": "1",
  "loteId": "1",
  "tipo": "saida",
  "motivo": "venda",
  "quantidade": 15,
  "data": "2026-09-10",
  "observacao": "Venda balcão",
  "responsavel": "Fernanda Costa"
}
```

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| id | texto | Identificador |
| produtoId | texto | Id do produto |
| loteId | texto | Id do lote movimentado |
| tipo | texto | `entrada` ou `saida` |
| motivo | texto | Entrada: `compra`. Saída: `venda`, `descarte_vencimento`, `avaria` ou `consumo_interno` |
| quantidade | número | Quantidade movimentada |
| data | texto (aaaa-mm-dd) | Data da movimentação |
| observacao | texto | Observação opcional |
| responsavel | texto | Nome do usuário que registrou |

<a id="ed-promocoes"></a>
### Estrutura de Dados - Promoções

Promoções ligadas a um lote. O status não é gravado.

```json
{
  "id": "1",
  "produtoId": "4",
  "loteId": "6",
  "descricao": "Refrigerante perto do vencimento",
  "precoOriginal": 9.5,
  "desconto": 20,
  "precoPromocional": 7.6,
  "periodo": {
    "inicio": "2026-11-20",
    "fim": "2026-12-04"
  },
  "cancelada": false
}
```

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| id | texto | Identificador |
| produtoId | texto | Id do produto |
| loteId | texto | Id do lote em promoção |
| descricao | texto | Descrição da promoção |
| precoOriginal | número | Preço de venda do produto no momento do cadastro |
| desconto | número | Desconto em % |
| precoPromocional | número | Preço com desconto em R$ |
| periodo.inicio | texto (aaaa-mm-dd) | Primeiro dia da promoção |
| periodo.fim | texto (aaaa-mm-dd) | Último dia da promoção |
| cancelada | booleano | `true` quando a promoção foi cancelada na edição |

<a id="ed-vendas-perdidas"></a>
### Estrutura de Dados - Vendas perdidas

Registros de produtos procurados pelo cliente que a loja não tinha. O primeiro exemplo é de um produto do catálogo e o segundo é de um item não cadastrado (sem `produtoId`).

```json
[
  {
    "id": "1",
    "produtoId": "6",
    "nomeProduto": "Iogurte Natural 170g",
    "quantidade": 6,
    "valorEstimado": 19.74,
    "data": "2026-11-22",
    "motivo": "Produto indisponível",
    "status": "pendente"
  },
  {
    "id": "6",
    "nomeProduto": "Leite sem lactose 1L",
    "quantidade": 5,
    "valorEstimado": 34.5,
    "data": "2026-11-12",
    "motivo": "Produto fora do catálogo",
    "status": "pendente"
  }
]
```

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| id | texto | Identificador |
| produtoId | texto | Id do produto. Só existe quando o item é do catálogo |
| nomeProduto | texto | Nome do produto ou do item não cadastrado |
| quantidade | número | Quantidade que o cliente procurou |
| valorEstimado | número | Quantidade × preço unitário, em R$ |
| data | texto (aaaa-mm-dd) | Data da procura |
| motivo | texto | Produto indisponível, quantidade insuficiente ou produto fora do catálogo |
| status | texto | `pendente` ou `pedido_efetuado` (arquivada) |

## Módulos e APIs

A aplicação usa HTML, CSS e JavaScript puro. As bibliotecas abaixo são carregadas por CDN, sem instalação.

**Bibliotecas:**

* Bootstrap 5.3.3 (CSS e JavaScript): layout, formulários, alertas e a janela de cadastro de usuário - [https://getbootstrap.com/](https://getbootstrap.com/)
* Bootstrap Icons 1.11.3: ícones - [https://icons.getbootstrap.com/](https://icons.getbootstrap.com/)
* Font Awesome (kit por CDN): ícones do menu lateral - [https://fontawesome.com/](https://fontawesome.com/)

Os gráficos de barras dos relatórios foram feitos só com HTML e CSS, sem biblioteca de gráficos.

**Back end e API:**

* Node.js (versão LTS) com JSON Server 0.17.4 - [https://www.npmjs.com/package/json-server/v/0.17.4](https://www.npmjs.com/package/json-server/v/0.17.4)
* O JSON Server cria uma API REST a partir do `db/db.json` e também serve as páginas da pasta `public`. Site e API ficam na porta 3000
* As telas acessam a API com `fetch` (GET, POST, PUT, PATCH e DELETE)
* O usuário logado fica no `sessionStorage` do navegador

Recursos da API:

| Recurso | Conteúdo |
| :--- | :--- |
| `/usuarios` | [Usuários](#ed-usuarios) |
| `/categorias` | [Categorias](#ed-categorias) |
| `/fornecedores` | [Fornecedores](#ed-fornecedores) |
| `/produtos` | [Produtos](#ed-produtos) |
| `/lotes` | [Lotes](#ed-lotes) |
| `/movimentacoes` | [Movimentações](#ed-movimentacoes) |
| `/promocoes` | [Promoções](#ed-promocoes) |
| `/vendasPerdidas` | [Vendas perdidas](#ed-vendas-perdidas) |

### Como executar

Pré-requisito: Node.js instalado.

```bash
cd código-fonte
npm install
npm start
```

* O `npm install` é obrigatório antes do primeiro `npm start`. Ele instala a versão 0.17.4 do JSON Server. Sem ele, o `npx` pode baixar a versão 1, que funciona de outro jeito
* Depois do `npm start`, abra `http://localhost:3000` no navegador
* Entre com um dos usuários de teste: `fernanda@validaestoque.com` ou `luciano@validaestoque.com`, senha `123456`
* Os dados de exemplo foram montados para o dia 29/11/2026. Em outra data, as cores do Farol e os status mudam

---

# Referências

* ABRAS. Associação Brasileira de Supermercados. **Pesquisa de Eficiência Operacional 2023** (ano-base 2022). São Paulo: ABRAS, 2023. Disponível em: https://static.abras.com.br/pdf/pesquisa-de-eficiencia-operacional-2023.pdf. Acesso em: 18 set. 2026.
* ABRAPPE. Associação Brasileira de Prevenção de Perdas. **Pesquisa Abrappe de Perdas no Varejo Brasileiro 2024**. Resultados divulgados por VALIDCODE. [S. l.]: Validcode, [s.d.]. Disponível em: https://www.validcode.com.br/resultados-pesquisa-abrappe-de-perdas-no-varejo-2024/. Acesso em: 18 set. 2026.
* ONU BRASIL. **ONU: 17% de todos os alimentos disponíveis para consumo são desperdiçados**. Brasília, DF: ONU Brasil, 4 mar. 2021. Disponível em: https://brasil.un.org/pt-br/node/114718. Acesso em: 18 set. 2026.
* BOOTSTRAP. **Bootstrap 5.3.3**. [S. l.]: Bootstrap, [s.d.]. Disponível em: https://getbootstrap.com/. Acesso em: 18 set. 2026.
* BOOTSTRAP. **Bootstrap Icons 1.11.3**. [S. l.]: Bootstrap, [s.d.]. Disponível em: https://icons.getbootstrap.com/. Acesso em: 18 set. 2026.
* FONT AWESOME. **Font Awesome**. [S. l.]: Fonticons, [s.d.]. Disponível em: https://fontawesome.com/. Acesso em: 18 set. 2026.
* TYPICODE. **JSON Server 0.17.4**. [S. l.]: npm, [s.d.]. Disponível em: https://www.npmjs.com/package/json-server/v/0.17.4. Acesso em: 18 set. 2026.
