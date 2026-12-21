# Doase.ja

**Transformando o que você não utiliza mais em novas oportunidades.**

Plataforma web desenvolvida para facilitar a conexão entre pessoas interessadas em realizar e receber doações, incentivando a solidariedade, a sustentabilidade e o reaproveitamento de recursos.

## Sobre o projeto

O Doase.ja é um projeto acadêmico desenvolvido com o objetivo de aplicar conhecimentos de Engenharia de Software, desenvolvimento web, banco de dados, segurança da informação e controle de versão.

A plataforma centraliza oportunidades de doação, permitindo que os usuários publiquem, pesquisem e consultem anúncios de maneira organizada e intuitiva.

## Objetivos

- Facilitar a divulgação de doações.
- Conectar doadores e pessoas interessadas.
- Incentivar o reaproveitamento de objetos.
- Reduzir o desperdício de recursos.
- Incentivar a adoção responsável de animais.

## Funcionalidades do MVP

- Cadastro de usuários.
- Login e autenticação JWT.
- Proteção de senhas com Bcrypt.
- Publicação de doações.
- Upload de fotografias.
- Listagem de doações disponíveis.
- Pesquisa por palavras-chave.
- Filtros por categoria, cidade, estado e bairro.
- Visualização dos detalhes das doações.
- Contato direto com o doador.
- Gerenciamento das próprias publicações.
- Interface responsiva.

## Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| HTML5 | Estrutura da interface |
| CSS3 | Estilização e responsividade |
| JavaScript | Interatividade e comunicação com a API |
| Node.js | Ambiente de execução do back-end |
| Express.js | Servidor e API REST |
| MySQL 8.0 | Banco de dados relacional |
| MySQL2 | Comunicação com o banco de dados |
| Bcrypt | Proteção das senhas |
| JWT | Autenticação de usuários |
| Multer | Upload de imagens |
| Dotenv | Variáveis de ambiente |
| Git | Controle de versão |
| GitHub | Hospedagem do código-fonte |

## Arquitetura

O sistema utiliza uma arquitetura cliente-servidor organizada em três camadas:

- **Apresentação:** interface desenvolvida com HTML, CSS e JavaScript.
- **Aplicação:** servidor Node.js e Express, responsável pela API REST e pelas regras de negócio.
- **Persistência:** banco de dados MySQL e armazenamento local das fotografias.

## Estrutura do projeto

- `public/` — Interface e recursos visuais.
- `src/config/` — Configuração do banco de dados.
- `src/controllers/` — Regras de negócio.
- `src/routes/` — Rotas da API REST.
- `src/middlewares/` — Autenticação e upload.
- `database/` — Script SQL.
- `uploads/` — Fotografias enviadas pelos usuários.
- `docs/` — Documentação do projeto.
- `server.js` — Inicialização do servidor.
- `.env.example` — Modelo de configuração do ambiente.
- `package.json` — Dependências e comandos de execução.

## Instalação e execução

### Pré-requisitos

- Node.js e NPM.
- MySQL 8.0.
- Git.
- Navegador atualizado.
- MySQL Workbench (opcional).

### 1. Clonar o repositório

```bash
git clone https://github.com/guga8779-MasterHunter/doaseja.git
cd doaseja
```

### 2. Instalar as dependências

```bash
npm install
```

No PowerShell, caso necessário, utilize `npm.cmd install`.

### 3. Configurar o banco de dados

Execute o arquivo `database/doaseja.sql` em uma instalação nova do banco de dados MySQL.

Crie um usuário específico para a aplicação utilizando uma conta administrativa:

```sql
CREATE USER 'doaseja_app'@'localhost'
IDENTIFIED BY 'SUA_SENHA_FORTE';

GRANT SELECT, INSERT, UPDATE, DELETE
ON doaseja.*
TO 'doaseja_app'@'localhost';
```

### 4. Configurar as variáveis de ambiente

Crie um arquivo `.env` utilizando o arquivo `.env.example` como referência.

```ini
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=doaseja_app
DB_PASSWORD="SUA_SENHA_FORTE"
DB_NAME=doaseja
JWT_SECRET=SUA_CHAVE_SECRETA
JWT_EXPIRES_IN=2h
```

Para gerar a chave secreta JWT:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Substitua os valores demonstrativos pela senha e pela chave geradas localmente.

### 5. Inicializar o servidor

```bash
npm start
```

No PowerShell, caso necessário, utilize `npm.cmd start`.

### 6. Acessar o sistema

Abra o navegador e acesse:

http://localhost:3000

Para testar o login, cadastre um novo usuário pela interface.

## Banco de dados

O sistema utiliza o banco de dados `doaseja`, composto pelas seguintes tabelas:

- usuario
- categoria
- doacao
- imagem_doacao

A estrutura foi implementada utilizando chaves primárias, chaves estrangeiras e restrições de integridade.

## Regras de negócio

- O endereço de e-mail deve ser único.
- As senhas devem possuir pelo menos oito caracteres.
- Somente usuários autenticados podem publicar doações.
- Cada usuário pode gerenciar apenas suas próprias publicações.
- Novas publicações são cadastradas com status pendente.
- Somente doações aprovadas e disponíveis são exibidas publicamente.

No MVP, a aprovação das publicações é realizada manualmente no MySQL por uma pessoa autorizada. O painel administrativo será apresentado na versão 1.0.

## Segurança

- Senhas armazenadas por meio de hashes Bcrypt.
- Autenticação utilizando tokens JWT.
- Consultas SQL parametrizadas.
- Validação dos dados recebidos.
- Controle de acesso às operações privadas.
- Proteção das credenciais por meio de variáveis de ambiente.

## Versionamento

| Versão | Descrição |
|---|---|
| v0.9.0 | MVP funcional — terceira entrega acadêmica. |
| v1.0.0 | Versão final com painel administrativo e moderação de publicações — entrega prevista. |

## Histórico de desenvolvimento

1. Levantamento de requisitos e prototipação.
2. Modelagem técnica e estruturação do banco de dados.
3. Desenvolvimento do servidor Express.
4. Integração com MySQL.
5. Desenvolvimento da interface responsiva.
6. Implementação do cadastro e autenticação.
7. Publicação e gerenciamento de doações.
8. Implementação da pesquisa e dos filtros.
9. Evolução para a versão final com painel administrativo.

## Finalidade acadêmica

Este projeto foi desenvolvido para fins acadêmicos, demonstrando a aplicação prática dos conhecimentos adquiridos durante o curso.

## Autor

Gustavo Rodrigues

GitHub: https://github.com/guga8779-MasterHunter

---

**Doase.ja — Pequenas atitudes, grandes transformações.**