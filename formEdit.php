<?php
$id = isset($_GET['id']) ? urlencode((string) $_GET['id']) : '';
header('Location: produto.html' . ($id !== '' ? '?id=' . $id : ''));
exit;
