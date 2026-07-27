# PetWIZ Cadastro — GitHub + Vercel

A PWA chama `/api` no mesmo domínio da Vercel. As funções serverless encaminham as requisições ao n8n e adicionam o header do ngrok. Assim, o navegador não chama o ngrok diretamente e não sofre bloqueio CORS.

## Variável obrigatória na Vercel

Nome:
`N8N_API_BASE_URL`

Valor:
`https://tourmalinic-supportlessly-cletus.ngrok-free.dev/webhook/petwiz`

Marque Production, Preview e Development.

## Desenvolvimento local

```powershell
npm.cmd install
npm.cmd run dev -- --host 0.0.0.0
```

Teste:
`http://localhost:5173/?token=TESTE123`

O Vite encaminha `/api` para o n8n durante o desenvolvimento.

## Build

```powershell
npm.cmd run build
```
