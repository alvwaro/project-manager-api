# Project Manager API

API REST em NestJS e MongoDB para gerenciar usuários e tarefas de um quadro Kanban.

## Como rodar

Com o Docker instalado, rode:

```bash
git clone https://github.com/alvwaro/project-manager-api
cd project-manager-api
docker compose up --build
```

A API vai subir em `http://localhost:3000`. A raiz (`/`) responde 404, porque a API não tem rota ali. Para conferir, abra `http://localhost:3000/users` (`GET /users`), que responde 200 com a lista de usuários.

## Rotas

| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/users` | Cadastra um usuário |
| GET | `/users` | Lista os usuários |
| GET | `/users/:id` | Consulta um usuário |
| PATCH | `/users/:id` | Atualiza um usuário |
| POST | `/tasks` | Cria uma tarefa |
| GET | `/tasks` | Lista as tarefas |
| GET | `/tasks/:id` | Consulta uma tarefa |
| PATCH | `/tasks/:id` | Atualiza uma tarefa |
| DELETE | `/tasks/:id` | Remove uma tarefa |
| PATCH | `/tasks/:id/status` | Altera o status |
| PATCH | `/tasks/:id/progress` | Atualiza o progresso |
| POST | `/tasks/:id/participants` | Associa participantes |