# Sistema de Controle de Estoque com Auditoria via Trigger (PHP + MySQL)

Projeto final desenvolvido para a disciplina de **Banco de Dados I** (Curso de Análise e Desenvolvimento de Sistemas — FATEC São Sebastião), ministrada pelo professor **Adriano Ricardo Ruggero**.

---

## 👥 Integrantes do Grupo

* **Daniel Barbosa**
* **Jahel Victor**
* **Matheus Conceição**

---

## 📋 Sobre o Projeto

Aplicação web completa para gerenciamento de produtos (CRUD) desenvolvida em **PHP com PDO** e banco de dados relacional **MySQL**. O foco principal da atividade é a implementação de regras de integridade e auditoria diretamente no SGBD por meio de **Triggers**, registrando automaticamente qualquer alteração realizada nos produtos em uma tabela de histórico.

### ✨ Funcionalidades Implementadas
* **Cadastro de Produtos (`add.php` / `formAdd.php`):** Inserção de novos itens com nome, descrição, preço e quantidade em estoque.
* **Listagem e Consulta (`index.php`):** Visualização geral do estoque com opções rápidas de edição e exclusão.
* **Edição de Dados (`edit.php` / `formEdit.php`):** Atualização cadastral com disparo automático da trigger de auditoria.
* **Exclusão (`delete.php`):** Remoção segura de registros utilizando *Prepared Statements* (PDO).
* **Histórico de Alterações (`historico.php`):** Tela dedicada para consulta detalhada dos logs gerados pela trigger (campo alterado, valor antigo, valor novo e data/hora).

---

## 🗄️ Estrutura do Banco de Dados (`estoque_db`)

* **`produtos`**: Armazena os dados principais (`id`, `nome`, `descricao`, `preco`, `quantidade`).
* **`historico_alteracoes`**: Armazena os registros de auditoria (`id`, `id_produto`, `data_alteracao`, `campo_alterado`, `valor_antigo`, `valor_novo`) vinculados via chave estrangeira (`FOREIGN KEY`) com `ON DELETE CASCADE`.
* **Trigger `trg_produto_update`**: Disparada `AFTER UPDATE` na tabela `produtos`. Compara os valores `OLD` e `NEW` de cada coluna e insere um registro individual na tabela `historico_alteracoes` para cada campo modificado.

---

## 🚀 Como Executar o Projeto Localmente

1. **Ambiente:** Certifique-se de ter um servidor local instalado (XAMPP, WAMP, Laragon ou LAMP) com **Apache** e **MySQL/MariaDB** ativos.
2. **Arquivos:** Clone este repositório ou extraia a pasta do projeto dentro do diretório raiz do seu servidor web (ex.: `htdocs/estoque_adriano`).
3. **Banco de Dados:**
   * Acesse o **phpMyAdmin** (`http://localhost/phpmyadmin`).
   * Crie ou importe diretamente o arquivo `estoque_db.sql` localizado na raiz deste repositório (o script já cria o banco `estoque_db`, as tabelas e a trigger `trg_produto_update`).
4. **Conexão:** Verifique se o arquivo `init.php` corresponde às credenciais do seu ambiente local (padrão: host `localhost`, usuário `root`, senha vazia `""`, banco `estoque_db`).
5. **Acesso:** Abra o navegador e acesse `http://localhost/estoque_adriano/`.
