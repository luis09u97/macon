# MAÇON

**“Nem todos sairão vivos.”**

MAÇON é um protótipo de jogo multiplayer online de terror cooperativo em Pixel Art 2D. O projeto usa React para a interface, Phaser para a cena jogável, Socket.IO para comunicação em tempo real e Firebase como base para autenticação/salvamento em nuvem.

## Stack

- React + Vite
- Phaser
- Firebase
- Socket.IO Client
- Node.js + Express
- Socket.IO Server
- JWT-ready backend structure

## Estrutura

```text
macon/
├── client/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── scenes/
│       ├── multiplayer/
│       ├── firebase/
│       ├── hooks/
│       ├── ui/
│       └── App.jsx
├── server/
│   ├── socket/
│   ├── rooms/
│   ├── auth/
│   ├── game/
│   └── index.js
├── package.json
└── README.md
```

## Como rodar

1. Instale Node.js 20+.
2. Copie os arquivos de ambiente:

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

3. Instale as dependências:

```bash
npm run install:all
```

4. Inicie client e server:

```bash
npm run dev
```

Por padrão:

- Client: `http://localhost:5173`
- Server: `http://localhost:3001`

## MVP atual

- Tela splash/login/lobby.
- Criação e entrada em salas públicas.
- Matchmaking automático quando há 4 a 6 jogadores.
- Sorteio automático de 1 monstro por sala.
- Cena Phaser 2D escura com neblina, lanterna, sobreviventes e monstro.
- Sincronização básica de movimento via Socket.IO.
- Estrutura preparada para Firebase Auth/Firestore/Storage.

## Próximos passos sugeridos

- Conectar Firebase real e salvar perfil/progresso.
- Adicionar mapas tilemap, colisões e puzzles.
- Implementar validação autoritativa no servidor.
- Criar chat, voz online e inventário persistente.
- Adicionar pipeline PWA com service worker.

## Como publicar para seus colegas

O projeto agora esta preparado para rodar em producao com um unico link publico:

- o React/Phaser e gerado em `client/dist`;
- o Express serve esse build como site;
- o Socket.IO roda no mesmo dominio do jogo.

### Opcao recomendada: Render

1. Crie um repositorio no GitHub e envie este projeto.
2. Acesse Render e crie um novo **Web Service** usando o repositorio.
3. Use estas configuracoes:

```text
Build Command: npm install && npm run build
Start Command: npm start
```

4. Variaveis de ambiente:

```text
NODE_ENV=production
JWT_SECRET=crie-uma-chave-grande-e-secreta
```

5. Depois do deploy, o Render vai gerar um link publico. Esse e o link que voce compartilha com seus colegas.

Tambem deixei um `render.yaml` no projeto, entao o Render pode detectar a configuracao automaticamente.

### Importante

Nao use `npm run dev` para compartilhar pela internet. Esse comando e apenas para desenvolvimento local. Para publicar, use sempre:

```bash
npm run build
npm start
```

### Firebase em producao

Quando for ativar login real, preencha as variaveis em `client/.env` antes do build:

```text
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Se o client e o server estiverem no mesmo dominio, deixe `VITE_SOCKET_URL` vazio. Se publicar o server separado do client, configure `VITE_SOCKET_URL` com a URL publica do backend e `CLIENT_ORIGIN` no server com a URL publica do frontend.
