<?php
declare(strict_types=1);
require_once __DIR__ . '/functions.php';

exigirMetodo('GET');
executarEndpoint(static function (): void {
    if (array_key_exists('id', $_GET)) {
        $id = validarId($_GET['id']);
        $produto = buscarProduto(conectarBanco(), $id);
        if ($produto === false) {
            responder(404, ['sucesso' => false, 'erro' => 'Produto nao encontrado.']);
        }
        responder(200, ['sucesso' => true, 'produto' => $produto]);
    }
    responder(200, ['sucesso' => true, 'produtos' => listarProdutos(conectarBanco())]);
});
