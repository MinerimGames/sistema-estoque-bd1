(function () {
    const formulario = document.getElementById('produto');
    const id = new URLSearchParams(location.search).get('id'); // produto.html?id=3 => edição
    const editando = id !== null;

    function modoEdicao() {
        formulario.dataset.modo = 'edicao';
        document.title = 'Editar produto - Estoque';
        document.getElementById('tituloPagina').textContent = 'Editar produto';
        document.getElementById('migalha').textContent = 'Editar produto';
        document.getElementById('tituloSecao').textContent = 'Editar produto';
        document.getElementById('menuCadastro').classList.remove('active');
        document.getElementById('menuLista').classList.add('active');
        document.getElementById('id').disabled = false;
        document.getElementById('campos').disabled = true; // libera depois de carregar os dados
    }

    async function carregarProduto() {
        try {
            if (!id) throw new Error('ID do produto não informado.');
            const dados = await api('index.php?id=' + encodeURIComponent(id));
            for (const campo of ['id', 'nome', 'descricao', 'preco', 'quantidade']) {
                document.getElementById(campo).value = dados.produto[campo] ?? '';
            }
            document.getElementById('campos').disabled = false;
        } catch (erro) {
            mostrarMensagem(erro.message);
        }
    }

    if (editando) {
        modoEdicao();
        configurarFormulario('edit.php', 'edicao');
        carregarProduto();
    } else {
        configurarFormulario('add.php', 'cadastro');
    }
})();
