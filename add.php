<?php
declare(strict_types=1);
require_once __DIR__ . '/functions.php';

exigirMetodo('POST');
executarEndpoint(static function (): void {
    $produto = validarProduto(lerEntrada());
    $id = cadastrarProduto(conectarBanco(), $produto);
    responder(201, [
        'sucesso' => true,
        'mensagem' => 'Produto cadastrado com sucesso.',
        'id' => $id,
    ]);
});
