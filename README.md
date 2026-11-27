# Pokédex DS

Pokédex interativa **full stack**: frontend em **React + Vite + TypeScript**, com identidade
visual inspirada no **Nintendo DS** e em *Pokémon HeartGold/SoulSilver*, e backend em
**Spring Boot** com **MongoDB**.

Atividade 04 da disciplina Desenvolvimento e Integração de Aplicações Web (DIAW), PUC Minas.
Ela continua a Atividade 03: a interface é a mesma, mas os dados deixaram de vir de um arquivo
JSON e passaram a vir de uma API REST, que lê e grava no MongoDB.

## Tela

![A Pokédex rodando](./frontend/src/assets/images/img-pokedex.png)

## Arquitetura

```mermaid
flowchart LR
    SQL[("Script_Pokedex.sql")]
    SEED["Seeder<br/>(na inicialização)"]
    MONGO[("MongoDB<br/>pokemons · types · trainers")]
    API["API REST<br/>Spring Boot"]
    APP["Pokédex<br/>React + Vite"]
    POKEAPI["PokéAPI<br/>sprites e descrições"]
    SUPA[("Supabase<br/>favoritos")]

    SQL --> SEED --> MONGO
    MONGO <==> API <==> APP
    POKEAPI -.-> APP
    APP <-.-> SUPA

    classDef arquivo fill:#c2410c,stroke:#7c2d12,stroke-width:2px,color:#ffffff
    classDef back fill:#6d28d9,stroke:#4c1d95,stroke-width:2px,color:#ffffff
    classDef app fill:#b91c1c,stroke:#7f1d1d,stroke-width:3px,color:#ffffff
    classDef rede fill:#1d4ed8,stroke:#1e3a8a,stroke-width:2px,color:#ffffff
    classDef banco fill:#047857,stroke:#064e3b,stroke-width:2px,color:#ffffff

    class SQL arquivo
    class SEED,API back
    class APP app
    class POKEAPI rede
    class MONGO,SUPA banco
```

- **`Script_Pokedex.sql`** (fornecido na atividade) é a fonte dos dados. Ao iniciar, a API lê o
  script e popula as coleções do MongoDB que estiverem vazias.
- **A API Spring Boot** é o único caminho entre a Pokédex e o banco: listar, consultar,
  cadastrar, editar e excluir passam por ela.
- **A PokéAPI** só acrescenta imagem e texto, buscados pelo número do Pokémon. Sem rede, aparece
  uma Pokébola no lugar do sprite e um aviso no lugar da descrição.
- **O Supabase** guarda apenas os números dos favoritos (recurso da Atividade 03, opcional).

## Pré-requisitos

| Ferramenta | Versão | Para quê |
|---|---|---|
| Java (JDK) | 21 ou mais recente | backend |
| Node.js | 20.19 ou mais recente (ou 22.12+) | frontend |
| Docker | qualquer versão com `docker compose` | MongoDB local (ou use o MongoDB Atlas) |

O Maven não precisa estar instalado: o backend traz o Maven Wrapper (`./mvnw`).

## Como executar

São três partes, cada uma em um terminal: banco, backend e frontend.

**1. MongoDB.** Escolha **uma** das opções em [Configuração do MongoDB](#configuração-do-mongodb).
Para testar rapidamente, use o Docker:

```bash
docker compose up -d
```

**2. Backend** (API em **http://localhost:8080/api**)

```bash
cd backend
./mvnw spring-boot:run
```

Na primeira execução, o log mostra `Seed: 151 Pokémon inseridos` (e também os tipos e os
treinadores).

**3. Frontend** (Pokédex em **http://localhost:5173**)

```bash
cd frontend
npm install
npm run dev
```

O Vite usa a porta seguinte (`5174`...) se a 5173 estiver ocupada; a API aceita qualquer porta
local. Se a API não estiver rodando, a Pokédex mostra um aviso com o botão **Try again**.

## Configuração do MongoDB

A API lê a connection string da variável `MONGODB_URI`. Sem ela, usa o MongoDB local do Docker
(`mongodb://localhost:27017/pokedex`).

### Opção A: Docker (local)

```bash
docker compose up -d      # sobe o MongoDB 8 na porta 27017
docker compose down       # para (os dados continuam no volume)
docker compose down -v    # apaga os dados; o seed roda de novo na próxima inicialização
```

Nenhuma configuração extra é necessária.

### Opção B: MongoDB Atlas (nuvem)

1. Em [cloud.mongodb.com](https://cloud.mongodb.com), crie um **projeto** e, dentro dele, um
   cluster gratuito **M0**.
2. Em **Security → Database & Network Access → Database Users**, crie um usuário com senha.
   - Em **Specific Privileges**, dê a role **`readWrite`** no banco **`pokedex`**, para que esse
     usuário não acesse mais nada no projeto.
   - Prefira uma senha só com letras e números: caracteres como `@ : / ? #` precisam ser
     codificados na URI.
3. Em **IP Access List**, adicione o IP da sua máquina (**Add Current IP Address**).
4. Em **Connect → Drivers**, copie a connection string.
5. Crie o arquivo **`backend/.env`** com uma única linha, trocando `<db_password>` pela senha e
   **acrescentando `pokedex` depois da última barra**:

   ```properties
   MONGODB_URI=mongodb+srv://pokedex-app:SUA_SENHA@cluster0.xxxxx.mongodb.net/pokedex
   ```

6. Rode o backend normalmente. Na primeira vez, o seed popula o cluster.

> [!IMPORTANT]
> **Credenciais nunca vão para o repositório.** O `backend/.env` está no `.gitignore`.
> Confira com `git check-ignore backend/.env`, que deve imprimir o caminho do arquivo.

**Problemas comuns com o Atlas**

| Mensagem no log da API | Causa |
|---|---|
| `Database name must not be empty` | faltou o `pokedex` no fim da URI |
| `Failed looking up SRV record` | o endereço do cluster na URI está errado |
| `MongoTimeoutException` | o IP da máquina não está na IP Access List |
| `Authentication failed` | usuário ou senha incorretos |

Também é possível definir `MONGODB_URI` como variável de ambiente do terminal ou da IDE, em vez
de usar o `backend/.env`.

### Variáveis de ambiente

| Variável | Onde | Padrão | Uso |
|---|---|---|---|
| `MONGODB_URI` | backend | `mongodb://localhost:27017/pokedex` | conexão com o MongoDB |
| `CORS_ALLOWED_ORIGINS` | backend | `http://localhost:[*]` | origens que podem chamar a API |
| `VITE_API_URL` | frontend | `http://localhost:8080/api` | endereço da API |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | frontend | (vazias) | favoritos, opcional |

As variáveis do frontend ficam em `frontend/.env.local`; veja `frontend/.env.example`.

## API REST

| Método | Endpoint | Descrição | Respostas |
|---|---|---|---|
| `GET` | `/api/pokemons` | Lista todos os Pokémon, por número | 200 |
| `GET` | `/api/pokemons/{id}` | Busca um Pokémon pelo número | 200, 404 |
| `POST` | `/api/pokemons` | Cadastra um Pokémon | 201 (com `Location`), 400, 409 |
| `PUT` | `/api/pokemons/{id}` | Atualiza nome, atributos e tipos | 200, 400, 404 |
| `DELETE` | `/api/pokemons/{id}` | Remove um Pokémon | 204, 404 |
| `GET` | `/api/types` | Lista os tipos (somente leitura) | 200 |
| `GET` | `/api/trainers` | Lista os treinadores e seus times (somente leitura) | 200 |

**Corpo do `POST` e do `PUT`:** os tipos vão só como IDs, e a API busca os nomes na coleção
`types`. No `PUT`, o `id` do corpo precisa ser igual ao da URL.

```json
{
  "id": 152,
  "name": "Chikorita",
  "typeIds": [4],
  "stats": { "hp": 45, "attack": 49, "defense": 65, "specialAttack": 49, "specialDefense": 65, "speed": 45 }
}
```

**Validação:** número positivo e único (409 se já existir); nome obrigatório, com até 30
caracteres; até 2 tipos existentes e sem repetição (lista vazia é permitida, como em Mew); os
seis atributos são obrigatórios, de 1 a 255.

**Erros** seguem o formato *ProblemDetail* (RFC 9457). Erros de validação trazem a mensagem de
cada campo, que o formulário da Pokédex exibe ao lado do campo correspondente:

```json
{
  "status": 400,
  "title": "Bad Request",
  "detail": "Invalid Pokémon data",
  "errors": { "name": "is required", "stats.hp": "must be between 1 and 255" }
}
```

**Testar os endpoints:** [`backend/requests.http`](backend/requests.http) tem todas as chamadas
prontas para o HTTP Client do IntelliJ ou para a extensão REST Client do VS Code. Postman e
Insomnia também funcionam com os mesmos exemplos.

## Modelagem: do SQL para documentos

O `Script_Pokedex.sql` descreve um modelo relacional com cinco tabelas:

| Tabela SQL | Conteúdo | No MongoDB |
|---|---|---|
| `Pokemon` | número, nome e seis atributos | coleção `pokemons` |
| `Types` | 18 tipos | coleção `types` |
| `Trainers` | nome e insígnias | coleção `trainers` |
| `Rel_Pokemon_Type` | Pokémon ↔ tipo (N:N) | **embutida** em cada Pokémon |
| `Rel_Trainer_Pokemon` | treinador ↔ Pokémon (N:N) | **lista de IDs** em cada treinador |

As duas tabelas de relação deixam de existir: no MongoDB, cada relação passa a morar dentro de
um documento.

```js
// pokemons
{ _id: 25, name: "Pikachu",
  stats: { hp: 35, attack: 55, defense: 30, specialAttack: 50, specialDefense: 40, speed: 90 },
  types: [ { _id: 5, name: "Electric" } ] }

// trainers
{ _id: 1, name: "Ash", badges: 9, pokemonIds: [25, 3, 6, 9, 131, 143] }

// types
{ _id: 5, name: "Electric" }
```

**Decisões**

- **O número da Pokédex é o `_id`.** `/api/pokemons/25` busca direto pela chave primária,
  sem um campo de ID duplicado.
- **Tipos embutidos no Pokémon** (*extended reference*: cópia do `_id` e do nome). Uma única
  leitura traz o Pokémon completo, que é o que a interface sempre precisa. Os tipos são dados de
  referência fixos, então a cópia não fica desatualizada. A coleção `types` continua existindo
  para o filtro e para validar os cadastros.
- **Times dos treinadores guardam só IDs** (referência, não cópia). Pokémon podem ser editados ou
  excluídos pela API, e uma cópia embutida ficaria desatualizada. Se um Pokémon for excluído, o
  time continua apontando para o número dele, e a interface mostra "not in the Pokédex".
- **Dados do script preservados:** Mew (151) fica com `types: []`; Koga e Lance mantêm os
  Pokémon repetidos no time; `'Farfetch''d'` vira `Farfetch'd`.
- Na API, o `_id` aparece como `id`, então o frontend recebe exatamente o mesmo formato que
  usava com o JSON da Atividade 03.

**Seed.** Na inicialização, `DatabaseSeeder` lê o script (`SqlInsertParser` extrai as linhas dos
`INSERT INTO`), junta as tabelas de relação aos documentos e grava **só nas coleções vazias**.
Reiniciar a API não desfaz cadastros, edições e exclusões. Para voltar aos dados originais,
apague as coleções (ou use `docker compose down -v`).

## Frontend

A interface da Atividade 03 foi mantida; o que mudou foi a origem dos dados e a parte de
cadastro.

- **`services/api.ts`** concentra as chamadas à API; **`hooks/usePokedexData.ts`** carrega
  Pokémon, tipos e treinadores, expõe os estados de carregando e erro, e atualiza a lista local
  com o que a API confirma após cada cadastro, edição ou exclusão.
- **Pesquisa, filtro por tipo, ordenação e detalhes** continuam como antes, agora sobre os dados
  vindos da API.

### Cadastrar, editar e excluir

Seguindo o conceito de duas telas, a de baixo é a de **interação** e a de cima, a de
**visualização**:

<p align="center">
  <img src="./frontend/src/assets/images/img-cadastro.png" alt="Cadastro de um Pokémon: o formulário na aba Edit, na tela inferior, e a prévia ao vivo do Togetic (#176), na tela superior" width="480">
</p>

- **+ New** (na barra da aba Pokédex) abre a aba **Edit** com o formulário vazio e o próximo
  número livre sugerido.
- **Edit** (nos detalhes) abre o mesmo formulário preenchido. O número não pode ser alterado.
- Enquanto o formulário está aberto, a tela superior vira uma **prévia ao vivo**: sprite, nome,
  tipos e barras de atributo mudam a cada tecla, e nada é salvo antes de **Save**.
- **Release** (nos detalhes) pede confirmação no próprio painel antes de excluir. *Release* é o
  termo de HeartGold/SoulSilver para soltar um Pokémon do PC.
- Erros da API aparecem embaixo de cada campo; falhas de rede aparecem como aviso geral.

Os sprites e as descrições vêm da PokéAPI **pelo número**. Por isso, cadastrar um Pokémon de
outra geração com o número oficial (por exemplo, Chikorita como #152) já traz a imagem e a
descrição corretas.

### PokéAPI (complemento)

| Uso | Endpoint |
|---|---|
| Sprites de HeartGold/SoulSilver | `raw.githubusercontent.com/PokeAPI/sprites/.../generation-iv/heartgold-soulsilver/{id}.png` |
| Sprites shiny | `.../generation-iv/heartgold-soulsilver/shiny/{id}.png` |
| Descrição da espécie | `https://pokeapi.co/api/v2/pokemon-species/{id}` |

A descrição é buscada **sob demanda**, só quando um Pokémon é selecionado, com cache em memória e
cancelamento via `AbortController` se a seleção mudar antes da resposta. Os sprites degradam em
três etapas: arte de HGSS, sprite padrão, emblema de Pokébola.

## Favoritos (Supabase, opcional)

Os favoritos ficam em uma tabela do [Supabase](https://supabase.com), consultada pelo navegador
com `@supabase/supabase-js`. Sem configuração, a estrela aparece desabilitada e o resto da
Pokédex funciona normalmente.

### Configurar

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **SQL Editor**, rode:

```sql
create table public.favorites (
  pokemon_id integer primary key check (pokemon_id > 0),
  created_at timestamptz not null default now()
);

alter table public.favorites enable row level security;

create policy "favorites are readable by anyone"
  on public.favorites for select to anon using (true);

create policy "anyone can favorite"
  on public.favorites for insert to anon with check (true);

create policy "anyone can unfavorite"
  on public.favorites for delete to anon using (true);
```

3. Copie `frontend/.env.example` para `frontend/.env.local` e preencha a URL e a chave
   publishable do projeto.

A chave publishable fica embutida no bundle, como manda o Vite. Isso é esperado: ela é pública, e
quem protege a tabela é a Row Level Security. A chave secreta nunca entra no frontend.

> [!NOTE]
> Tabelas criadas com a versão anterior deste README limitam `pokemon_id` de 1 a 151, o que impede
> favoritar Pokémon cadastrados com número maior. Para corrigir, rode no SQL Editor:
>
> ```sql
> alter table public.favorites drop constraint favorites_pokemon_id_check;
> alter table public.favorites add constraint favorites_pokemon_id_check check (pokemon_id > 0);
> ```

### Decisões

- **Favoritos compartilhados, sem login.** Com a chave publishable não há como isolar dados por
  pessoa de verdade; isolamento real exigiria Supabase Auth. Uma lista só é a opção com história
  de segurança coerente.
- A tabela guarda apenas `pokemon_id`. Nome, tipos e atributos vêm da API.
- A escrita usa `upsert` com `ignoreDuplicates`, não `insert`: como a lista é compartilhada,
  outra pessoa pode favoritar o mesmo Pokémon antes, e um `insert` daria conflito de chave
  primária em algo que já é o resultado desejado.
- A alternância é otimista e é desfeita se a requisição falhar.
- Projetos gratuitos do Supabase são pausados após uma semana sem uso. Se isso acontecer, a
  Pokédex segue funcionando sem os favoritos.

## Testes e verificação

**Backend:** 19 testes (parser do SQL, endpoints, validação, erros e CORS). Os testes usam o
banco `pokedex-test` do MongoDB local, nunca o de desenvolvimento nem o Atlas, então o Docker
precisa estar rodando.

```bash
docker compose up -d
cd backend
./mvnw test
```

**Frontend**

```bash
cd frontend
npm run typecheck   # tsc --noEmit
npm run lint        # oxlint
npm run build       # typecheck + build de produção em dist/
npm run preview     # serve o build de produção
```

## Organização

```text
pokedex/
├── Script_Pokedex.sql          # dados da atividade (fonte do seed)
├── compose.yaml                # MongoDB local
├── backend/                    # Spring Boot + MongoDB
│   ├── pom.xml
│   ├── requests.http           # chamadas prontas para testar a API
│   └── src/main/java/br/pucminas/diaw/pokedex/
│       ├── controller/         # endpoints REST (Pokémon, tipos, treinadores)
│       ├── service/            # regras de negócio
│       ├── repository/         # interfaces MongoRepository
│       ├── model/              # documentos: Pokemon, PokemonStats, PokemonType, Trainer
│       ├── dto/                # PokemonRequest (corpo do POST/PUT, com validação)
│       ├── exception/          # 404 / 409 / 400 e respostas ProblemDetail
│       ├── seed/               # leitura do Script_Pokedex.sql e carga inicial
│       └── config/             # CORS
└── frontend/                   # React + Vite + TypeScript
    └── src/
        ├── components/
        │   ├── console/ConsoleLayout.tsx  # carcaça do DS: duas telas e dobradiça
        │   ├── PokemonDetails.tsx         # tela superior: detalhes + descrição da PokéAPI
        │   ├── PokemonActions.tsx         # botões Edit / Release e confirmação
        │   ├── PokemonPreview.tsx         # tela superior durante o cadastro/edição
        │   ├── EditorPanel.tsx            # aba Edit
        │   ├── PokemonForm.tsx            # formulário de cadastro/edição
        │   ├── PokemonList.tsx            # map() da lista + estado "nenhum encontrado"
        │   ├── PokedexStatus.tsx          # carregando / erro ao falar com a API
        │   ├── TrainerPanel.tsx           # área de treinadores
        │   └── ...                        # busca, filtros, sprites, tipos, atributos
        ├── hooks/
        │   ├── usePokedexData.ts          # dados da API + cadastrar/editar/excluir
        │   ├── usePokemonDescription.ts   # descrição da PokéAPI
        │   └── useFavorites.ts            # favoritos no Supabase
        ├── services/
        │   ├── api.ts                     # cliente da API Spring Boot
        │   ├── pokeapi.ts                 # sprites e descrições
        │   └── supabase.ts                # cliente do Supabase
        ├── types/pokedex.ts               # Pokemon, PokemonType, Trainer, PokemonRequest
        ├── utils/
        │   ├── pokemon.ts                 # pesquisa, filtro, ordenação, formatação
        │   ├── draft.ts                   # rascunho do formulário e prévia
        │   └── relations.ts               # aba Related
        └── App.tsx                        # estado da aplicação e composição das telas
```

## Funcionalidades

**Requisitos da Atividade 04**

- Backend Spring Boot com Controller, Service, Repository e Model, usando Spring Web e Spring
  Data MongoDB.
- MongoDB populado a partir do `Script_Pokedex.sql`, com as coleções `pokemons`, `types` e
  `trainers`.
- API REST com listagem, consulta por número, cadastro, edição e exclusão de Pokémon.
- Pokédex da Atividade 03 consumindo a API: pesquisa, filtro por tipo, detalhes e atributos.
- Cadastro, edição e exclusão pela interface, persistidos no MongoDB.
- Credenciais do banco fora do repositório.

**Desafios opcionais atendidos:** treinadores persistidos no MongoDB e relação entre
treinadores e Pokémon.

**Da Atividade 03, mantidos**

- Pesquisa por nome ou número, conforme a digitação. Aceita `Bulba`, `25`, `#25` e `#025`;
  ignora maiúsculas, acentos e espaços nas pontas.
- Filtro por tipo, ordenação por número, nome, cada atributo ou total, e sorteio.
- Área de treinadores com insígnias e times; aba **Related** com Pokémon relacionados.
- Sprites shiny, tema claro e escuro, favoritos e layout responsivo.

## Tecnologias

**Backend**

- [Spring Boot 4](https://spring.io/projects/spring-boot) com Java 21: Spring Web MVC, Spring
  Data MongoDB e Bean Validation
- [MongoDB 8](https://www.mongodb.com) (Docker) ou [MongoDB Atlas](https://www.mongodb.com/atlas)
- Maven Wrapper

**Frontend**

- [React 19](https://react.dev)
- [Vite 8](https://vite.dev)
- [TypeScript](https://www.typescriptlang.org) em modo `strict`
- [Tailwind CSS 4](https://tailwindcss.com/docs/installation/using-vite) pelo plugin
  `@tailwindcss/vite`, com CSS complementar para a carcaça do console, as cores dos tipos e as
  animações retrô
- [oxlint](https://oxc.rs) para análise estática
