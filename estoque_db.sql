-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Tempo de geração: 25/11/2026 às 18:52
-- Versão do servidor: 10.4.32-MariaDB
-- Versão do PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Banco de dados: `estoque_db`
--
CREATE DATABASE IF NOT EXISTS `estoque_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `estoque_db`;

-- --------------------------------------------------------

--
-- Estrutura para tabela `historico_alteracoes`
--

DROP TABLE IF EXISTS `historico_alteracoes`;
CREATE TABLE `historico_alteracoes` (
  `id` int(11) NOT NULL,
  `id_produto` int(11) NOT NULL,
  `data_alteracao` datetime NOT NULL DEFAULT current_timestamp(),
  `campo_alterado` varchar(255) NOT NULL,
  `valor_antigo` text DEFAULT NULL,
  `valor_novo` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `produtos`
--

DROP TABLE IF EXISTS `produtos`;
CREATE TABLE `produtos` (
  `id` int(11) NOT NULL,
  `nome` varchar(255) NOT NULL,
  `descricao` text DEFAULT NULL,
  `preco` decimal(10,2) NOT NULL,
  `quantidade` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Acionadores `produtos`
--
DROP TRIGGER IF EXISTS `trg_produto_update`;
DELIMITER $$
CREATE TRIGGER `trg_produto_update` AFTER UPDATE ON `produtos` FOR EACH ROW BEGIN
	IF OLD.nome <> NEW.nome THEN
    	INSERT INTO historico_alteracoes (id_produto, campo_alterado, valor_antigo, valor_novo)
    	VALUES (NEW.id, 'nome', OLD.nome, NEW.nome);
	END IF;
    IF OLD.descricao <> NEW.descricao THEN
    	INSERT INTO historico_alteracoes (id_produto, campo_alterado, valor_antigo, valor_novo)
        VALUES (NEW.id, 'descricao', OLD.descricao, NEW.descricao);
    END IF;
    IF OLD.preco <> NEW.preco THEN
    	INSERT INTO historico_alteracoes (id_produto, campo_alterado, valor_antigo, valor_novo)
        VALUES (NEW.id, 'preco', OLD.preco, NEW.preco);
    END IF;
    IF OLD.quantidade <> NEW.quantidade THEN
    	INSERT INTO historico_alteracoes (id_produto, campo_alterado, valor_antigo, valor_novo)
        VALUES (NEW.id, 'quantidade', OLD.quantidade, NEW.quantidade);
    END if;
END
$$
DELIMITER ;

--
-- Índices para tabelas despejadas
--

--
-- Índices de tabela `historico_alteracoes`
--
ALTER TABLE `historico_alteracoes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_historico_produto` (`id_produto`);

--
-- Índices de tabela `produtos`
--
ALTER TABLE `produtos`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT para tabelas despejadas
--

--
-- AUTO_INCREMENT de tabela `historico_alteracoes`
--
ALTER TABLE `historico_alteracoes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de tabela `produtos`
--
ALTER TABLE `produtos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Restrições para tabelas despejadas
--

--
-- Restrições para tabelas `historico_alteracoes`
--
ALTER TABLE `historico_alteracoes`
  ADD CONSTRAINT `fk_historico_produto` FOREIGN KEY (`id_produto`) REFERENCES `produtos` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
