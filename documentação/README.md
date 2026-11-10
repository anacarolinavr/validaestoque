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
![Persona4](imagem/personas/4%20-%20João.png)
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
  ![Wireframes](imagem/reltorio3.jpeg)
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
> **🚨 [PREENCHER AQUI] 🚨**
Conferir com o professor se realmente não podemos usar o Azure DevOps, ou se podemos usar o Trello que a Priscilla fez

---

> **🚨 [PREENCHER A PARTIR DAQUI] 🚨
# Solução Implementada

Esta seção apresenta todos os detalhes da solução criada no projeto.

## Vídeo do Projeto

O vídeo a seguir traz uma apresentação do problema que a equipe está tratando e a proposta de solução. ⚠️ EXEMPLO ⚠️

[![Vídeo do projeto](images/video.png)](https://www.youtube.com/embed/70gGoFyGeqQ)

> ⚠️ **APAGUE ESSA PARTE ANTES DE ENTREGAR SEU TRABALHO**
>
> O video de apresentação é voltado para que o público externo possa conhecer a solução. O formato é livre, sendo importante que seja apresentado o problema e a solução numa linguagem descomplicada e direta.
>
> Inclua um link para o vídeo do projeto.

## Funcionalidades

Esta seção apresenta as funcionalidades da solução.Info

##### Funcionalidade 1 - Cadastro de Contatos ⚠️ EXEMPLO ⚠️

Permite a inclusão, leitura, alteração e exclusão de contatos para o sistema

* **Estrutura de dados:** [Contatos](#ti_ed_contatos)
* **Instruções de acesso:**
  * Abra o site e efetue o login
  * Acesse o menu principal e escolha a opção Cadastros
  * Em seguida, escolha a opção Contatos
* **Tela da funcionalidade**:

![Tela de Funcionalidade](images/exemplo-funcionalidade.png)

> ⚠️ **APAGUE ESSA PARTE ANTES DE ENTREGAR SEU TRABALHO**
>
> Apresente cada uma das funcionalidades que a aplicação fornece tanto para os usuários quanto aos administradores da solução.
>
> Inclua, para cada funcionalidade, itens como: (1) titulos e descrição da funcionalidade; (2) Estrutura de dados associada; (3) o detalhe sobre as instruções de acesso e uso.

## Estruturas de Dados

Descrição das estruturas de dados utilizadas na solução com exemplos no formato JSON.Info

##### Estrutura de Dados - Contatos   ⚠️ EXEMPLO ⚠️

Contatos da aplicação

```json
  {
    "id": 1,
    "nome": "Leanne Graham",
    "cidade": "Belo Horizonte",
    "categoria": "amigos",
    "email": "Sincere@april.biz",
    "telefone": "1-770-736-8031",
    "website": "hildegard.org"
  }
  
```

##### Estrutura de Dados - Usuários  ⚠️ EXEMPLO ⚠️

Registro dos usuários do sistema utilizados para login e para o perfil do sistema

```json
  {
    id: "eed55b91-45be-4f2c-81bc-7686135503f9",
    email: "admin@abc.com",
    id: "eed55b91-45be-4f2c-81bc-7686135503f9",
    login: "admin",
    nome: "Administrador do Sistema",
    senha: "123"
  }
```

> ⚠️ **APAGUE ESSA PARTE ANTES DE ENTREGAR SEU TRABALHO**
>
> Apresente as estruturas de dados utilizadas na solução tanto para dados utilizados na essência da aplicação quanto outras estruturas que foram criadas para algum tipo de configuração
>
> Nomeie a estrutura, coloque uma descrição sucinta e apresente um exemplo em formato JSON.
>
> **Orientações:**
>
> * [JSON Introduction](https://www.w3schools.com/js/js_json_intro.asp)
> * [Trabalhando com JSON - Aprendendo desenvolvimento web | MDN](https://developer.mozilla.org/pt-BR/docs/Learn/JavaScript/Objects/JSON)

## Módulos e APIs

Esta seção apresenta os módulos e APIs utilizados na solução

**Images**:

* Unsplash - [https://unsplash.com/](https://unsplash.com/) ⚠️ EXEMPLO ⚠️

**Fonts:**

* Icons Font Face - [https://fontawesome.com/](https://fontawesome.com/) ⚠️ EXEMPLO ⚠️

**Scripts:**

* jQuery - [http://www.jquery.com/](http://www.jquery.com/) ⚠️ EXEMPLO ⚠️
* Bootstrap 4 - [http://getbootstrap.com/](http://getbootstrap.com/) ⚠️ EXEMPLO ⚠️

> ⚠️ **APAGUE ESSA PARTE ANTES DE ENTREGAR SEU TRABALHO**
>
> Apresente os módulos e APIs utilizados no desenvolvimento da solução. Inclua itens como: (1) Frameworks, bibliotecas, módulos, etc. utilizados no desenvolvimento da solução; (2) APIs utilizadas para acesso a dados, serviços, etc.

---

# Referências

* ABRAS - Associação Brasileira de Supermercados. **Pesquisa de Eficiência Operacional e Perdas no Varejo**.
* SEBRAE. **Gestão de Estoque e Controle de Validade para Pequenos Negócios**.
