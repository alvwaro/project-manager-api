# Project Manager API

API REST em NestJS e MongoDB para gerenciar usuários e tarefas de um quadro Kanban.

## Como rodar

Com o Docker instalado, rode:

```bash
git clone https://github.com/alvwaro/project-manager-api
cd project-manager-api
docker compose up --build
```

A API vai subir em `http://localhost:3000`. A raiz (`/`) responde 404, porque a API não tem rota ali, para conferir, abra `http://localhost:3000/users` (`GET /users`), que responde 200 com a lista de usuários.

