# 🌐 Minha História na Web

Aplicação web desenvolvida para apresentar minha trajetória pessoal, profissional e técnica de forma interativa e moderna. O projeto funciona como um portfólio dinâmico, reunindo experiências, valores, habilidades e visão de carreira na área de tecnologia.

O objetivo é centralizar minha presença digital em uma aplicação própria, construída com tecnologias modernas do ecossistema web.

🚀 Tecnologias Utilizadas
Frontend

- Angular CLI 20.0.4

- Angular Standalone Components

- TypeScript

- HTML5

- CSS3

- Runtime

- Node.js 24.3.0

- UI e Estilização

- FontAwesome (ícones)

- Layout responsivo

- Integração direta com a API de clima da API Utilidades

### JWT da API de clima

O JWT é mantido no servidor e não é incluído no bundle do frontend. Na Vercel,
acesse **Project > Settings > Environment Variables** e adicione
`API_UTILIDADES_JWT`. A função serverless [api/weather.ts](api/weather.ts) usa
essa variável para encaminhar `/api/weather` à API de clima e interrompe a
consulta após 60 segundos.

O build (`npm run build`) não precisa do JWT. A configuração de build e de
rotas fica em [vercel.json](vercel.json). Para rodar localmente, copie
[.env.example](.env.example) para `.env` e preencha `API_UTILIDADES_JWT`; o
`npm start` lê o arquivo via [proxy.conf.js](proxy.conf.js) e encaminha
`/api/weather`. O `.env` não é versionado. Em produção, cadastre a variável na
Vercel (ou `npx vercel env add API_UTILIDADES_JWT`).

### Integração League of Legends

A seção "Sobre mim" carrega o perfil Azazel#BRAA (BR1) pelas rotas locais
`/api/riot/conta` e `/api/riot/partidas`. No modal "Veja o seu", o visitante
pode consultar outro Riot ID, incluindo `/api/riot/desafios` e
`/api/riot/partida-atual`. O frontend não recebe nem envia `X-API-KEY`:
o proxy local [proxy.conf.js](proxy.conf.js) e a função serverless
[api/riot/[endpoint].ts](api/riot/[endpoint].ts) usam a variável protegida
`API_UTILIDADES_JWT` no servidor.

Em desenvolvimento, copie `.env.example` para `.env` e execute `npm start`.
A API Utilidades local pode ser configurada na porta padrão `8080`. Em
produção, a chave deve existir como variável de ambiente da Vercel. Configure
opcionalmente `API_UTILIDADES_URL` no servidor; o padrão é
`https://api-utilidades.onrender.com`. A função em produção exige HTTPS, não
segue redirecionamentos e interrompe consultas após 60 segundos. Para usar a API
local via `npm start`, configure `API_UTILIDADES_URL=http://localhost:8080` no
`.env`; essa URL HTTP é usada somente pelo proxy de desenvolvimento.

Não exponha `JWT_SECRET`, `RIOT_API_KEY` ou credenciais no código Angular,
variáveis de build, `localStorage` ou URLs. O perfil principal é carregado ao
abrir a página; a consulta no modal é feita somente quando solicitada. As estatísticas exibidas são
referentes às últimas até 10 partidas disponíveis, não a um histórico completo.
As rotas são públicas. No projeto da Vercel, o Firewall aplica um limite
compartilhado de 60 requisições por IP em uma janela fixa de 60 segundos para
`/api/weather` e caminhos iniciados por `/api/riot/`, respondendo com HTTP 429
quando o limite é excedido. A contagem é regional, não um limite global, e é
independente do limite da API Utilidades. O proxy local não aplica essa regra.
Execute `node --test tests/riot-proxy.test.mjs tests/weather-proxy.test.mjs`
para testar as funções serverless com dados fictícios.
League of Legends, Riot Games e seus respectivos nomes são marcas da Riot Games,
Inc. Esta aplicação não é afiliada à Riot Games.
Em estudo para evolução do projeto

- Melhorias de performance e otimização

- Novos recursos de UI/UX

🎯 Objetivos do Projeto

- Apresentar minha trajetória profissional e acadêmica

- Servir como portfólio interativo

- Demonstrar habilidades com Angular moderno

- Evoluir continuamente com novas tecnologias

- Consolidar identidade digital como desenvolvedor

⚙️ Pré-requisitos

Antes de executar o projeto, é necessário ter instalado:

Node.js 24 ou superior

Angular CLI 20 ou superior

Gerenciador de pacotes npm

Para verificar se estão instalados:

node -v
npm -v
ng version


▶️ Como Executar o Projeto

1️⃣ Clonar o repositório
git clone https://github.com/AlexandreLanga/minha-historia-na-web.git

2️⃣ Acessar a pasta do projeto
cd minha-historia-na-web

3️⃣ Instalar dependências
npm install

4️⃣ Executar em ambiente de desenvolvimento
ng serve

A aplicação estará disponível em: http://localhost:4200

📱 Responsividade

O projeto foi desenvolvido para funcionar em:

- Web (desktop ou mobile)

🧩 Funcionalidades

- Apresentação pessoal e profissional

- Navegação por seções do portfólio

- Layout moderno e minimalista

- Estrutura escalável para novas páginas

- Integração com ícones e recursos visuais

👨‍💻 Autor

Alexandre Langa
Desenvolvedor Fullstack em formação
Foco em C#, .NET, Angular e sistemas web escaláveis
