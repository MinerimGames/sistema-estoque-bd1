<?php
declare(strict_types=1);
require_once __DIR__ . '/functions.php';

exigirMetodo('POST');
executarEndpoint(static function (): void {
    $entrada = lerEntrada();
    $id = validarId($entrada['id'] ?? null);
    $produto = validarProduto($entrada);
    if (!atualizarProduto(conectarBanco(), $id, $produto)) {
        responder(404, ['sucesso' => false, 'erro' => 'Produto nao encontrado.']);
    }
    responder(200, [
        'sucesso' => true,
        'mensagem' => 'Produto atualizado com sucesso.',
        'id' => $id,
    ]);
});
