<?php
declare(strict_types=1);

require_once __DIR__ . '/init.php';

function responder(int $status, array $conteudo): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($conteudo, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function exigirMetodo(string $metodo): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== $metodo) {
        header('Allow: ' . $metodo);
        responder(405, ['sucesso' => false, 'erro' => 'Metodo HTTP nao permitido.']);
    }
}

function lerEntrada(): array
{
    $tipo = strtolower($_SERVER['CONTENT_TYPE'] ?? '');
    if (str_contains($tipo, 'application/json')) {
        $conteudo = file_get_contents('php://input');
        $dados = json_decode($conteudo === false ? '' : $conteudo, true);
        if (!is_array($dados) || array_is_list($dados)) {
            throw new InvalidArgumentException('Envie um objeto JSON valido.');
        }
        return $dados;
    }
    return $_POST;
}

function validarId(mixed $id): int
{
    if (!is_int($id) && !is_string($id)) {
        throw new InvalidArgumentException('ID invalido.');
    }
    $validado = filter_var($id, FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1, 'max_range' => 2147483647],
    ]);
    if ($validado === false) {
        throw new InvalidArgumentException('ID invalido.');
    }
    return (int) $validado;
}

function validarProduto(array $dados): array
{
    foreach (['nome', 'descricao', 'preco', 'quantidade'] as $campo) {
        if (!array_key_exists($campo, $dados) || !is_string($dados[$campo]) && !is_int($dados[$campo]) && !is_float($dados[$campo])) {
            throw new InvalidArgumentException("Campo obrigatorio ou invalido: {$campo}.");
        }
    }

    if (!is_string($dados['nome']) || !is_string($dados['descricao'])) {
        throw new InvalidArgumentException('Nome e descricao devem ser textos.');
    }

    $nome = trim($dados['nome']);
    $descricao = trim((string) $dados['descricao']);
    $preco = str_replace(',', '.', trim((string) $dados['preco']));
    $quantidade = trim((string) $dados['quantidade']);

    $tamanhoNome = preg_match_all('/./us', $nome);
    if ($tamanhoNome === false || !preg_match('//u', $descricao)) {
        throw new InvalidArgumentException('Nome ou descricao com codificacao invalida.');
    }
    if ($nome === '' || $tamanhoNome > 255) {
        throw new InvalidArgumentException('O nome deve ter entre 1 e 255 caracteres.');
    }
    if (strlen($descricao) > 65535) {
        throw new InvalidArgumentException('A descricao ultrapassa o limite de 65535 bytes.');
    }
    if (!preg_match('/^\d{1,8}(?:\.\d{1,2})?$/D', $preco)) {
        throw new InvalidArgumentException('Preco invalido. Use 0 a 99999999,99, com ate 2 casas decimais.');
    }
    $qtd = filter_var($quantidade, FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 0, 'max_range' => 2147483647],
    ]);
    if ($qtd === false) {
        throw new InvalidArgumentException('Quantidade deve ser um inteiro nao negativo.');
    }

    return [
        'nome' => $nome,
        'descricao' => $descricao,
        'preco' => $preco,
        'quantidade' => (int) $qtd,
    ];
}

function listarProdutos(PDO $pdo): array
{
    return $pdo->query('SELECT id, nome, descricao, preco, quantidade FROM produtos ORDER BY id DESC')->fetchAll();
}

function buscarProduto(PDO $pdo, int $id): array|false
{
    $comando = $pdo->prepare('SELECT id, nome, descricao, preco, quantidade FROM produtos WHERE id = :id');
    $comando->execute(['id' => $id]);
    return $comando->fetch();
}

function cadastrarProduto(PDO $pdo, array $produto): int
{
    $comando = $pdo->prepare(
        'INSERT INTO produtos (nome, descricao, preco, quantidade)
         VALUES (:nome, :descricao, :preco, :quantidade)'
    );
    $comando->execute($produto);
    return (int) $pdo->lastInsertId();
}

function atualizarProduto(PDO $pdo, int $id, array $produto): bool
{
    $pdo->beginTransaction();
    try {
        $existe = $pdo->prepare('SELECT id FROM produtos WHERE id = :id FOR UPDATE');
        $existe->execute(['id' => $id]);
        if (!$existe->fetch()) {
            $pdo->rollBack();
            return false;
        }

        $comando = $pdo->prepare(
            'UPDATE produtos SET
                 nome = :nome,
                 descricao = :descricao,
                 preco = :preco,
                 quantidade = :quantidade
             WHERE id = :id'
        );
        $comando->execute($produto + ['id' => $id]);
        $pdo->commit();
        return true;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
}

function excluirProduto(PDO $pdo, int $id): bool
{
    $comando = $pdo->prepare('DELETE FROM produtos WHERE id = :id');
    $comando->execute(['id' => $id]);
    return $comando->rowCount() > 0;
}

function consultarHistorico(PDO $pdo, int $idProduto): array
{
    $comando = $pdo->prepare(
        'SELECT id, id_produto, data_alteracao, campo_alterado, valor_antigo, valor_novo
         FROM historico_alteracoes
         WHERE id_produto = :id_produto
         ORDER BY data_alteracao DESC, id DESC'
    );
    $comando->execute(['id_produto' => $idProduto]);
    return $comando->fetchAll();
}

function executarEndpoint(callable $acao): void
{
    try {
        $acao();
    } catch (InvalidArgumentException $e) {
        responder(422, ['sucesso' => false, 'erro' => $e->getMessage()]);
    } catch (Throwable $e) {
        error_log('Erro no backend de produtos: ' . $e->getMessage());
        responder(500, ['sucesso' => false, 'erro' => 'Erro interno ao processar a solicitacao.']);
    }
}
