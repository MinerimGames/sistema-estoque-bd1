<?php
declare(strict_types=1);
require_once __DIR__ . '/functions.php';

exigirMetodo('GET');
executarEndpoint(static function (): void {
    $id = validarId($_GET['id_produto'] ?? null);
    responder(200, [
        'sucesso' => true,
        'id_produto' => $id,
        'historico' => consultarHistorico(conectarBanco(), $id),
    ]);
});
