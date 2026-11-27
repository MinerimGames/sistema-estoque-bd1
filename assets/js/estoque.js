// Chama um endpoint PHP e devolve o JSON; lança Error com a mensagem do servidor se falhar.
async function api(url, opcoes = {}) {
    let resposta;
    try {
        resposta = await fetch(url, { cache: 'no-store', ...opcoes });
    } catch {
        throw new Error('Não foi possível falar com o servidor. Ligue o Apache e o MySQL no XAMPP e abra o site por http://localhost/ (não clicando duas vezes no arquivo).');
    }
    let dados;
    try { dados = await resposta.json(); }
    catch { throw new Error('Resposta inválida do servidor. Confira o Apache e o PHP.'); }
    if (!resposta.ok || dados.sucesso !== true) {
        throw new Error(dados.erro || 'Não foi possível concluir a operação.');
    }
    return dados;
}

// Mostra um aviso no canto da tela. tipo: 'success', 'danger', 'warning'...
function mostrarMensagem(texto, tipo = 'danger') {
    const toast = document.getElementById('toast');
    toast.className = 'toast align-items-center border-0 text-white bg-' + tipo;
    document.getElementById('toastMsg').textContent = texto;
    bootstrap.Toast.getOrCreateInstance(toast, { delay: 4000 }).show();
}

// Envia o formulário (#produto) para o endpoint e volta para a lista em caso de sucesso.
function configurarFormulario(endpoint, acao) {
    const formulario = document.getElementById('produto');
    const salvar = document.getElementById('salvar');
    formulario.addEventListener('submit', async (e) => {
        e.preventDefault();
        salvar.disabled = true;
        try {
            await api(endpoint, { method: 'POST', body: new URLSearchParams(new FormData(formulario)) });
            location.href = 'produtos.html?acao=' + acao;
        } catch (erro) {
            mostrarMensagem(erro.message);
            salvar.disabled = false;
        }
    });
}
