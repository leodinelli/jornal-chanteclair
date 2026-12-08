# The Chanteclair · Editor de edições

Site para montar as edições do jornal **The Chanteclair** no modelo padrão e exportar o resultado para o e-mail ou para o SharePoint.
Não tem servidor nem banco de dados: o site inteiro roda no navegador de quem está editando.

## O que dá para fazer

A faixa de botões foi pensada para quem está acostumado com Word e Excel: botões grandes, com nome, divididos em Arquivo, Inserir, Texto, Página e Enviar. O manual completo fica em `ajuda.html` (botão **Ajuda**, no canto superior direito).

- **Editar qualquer texto** clicando nele (o cabeçalho com o nome "The Chanteclair News" é uma imagem fixa): data, frase, número da edição, manchete, subtítulo, matérias e rodapé.
- **Matérias:** adicionar (**+ Matéria**), duplicar, excluir, subir ou descer na coluna e arrastar pela alça ⠿ para outra coluna.
- **Colunas e papel:** escolher 1, 2 ou 3 colunas e a cor do papel (creme, envelhecido ou branco).
- **Modo livre:** arrastar as matérias para qualquer lugar da página e mudar a largura de cada uma pela borda direita. **Voltar às colunas** retorna ao layout em colunas.
- **Imagens:** foto no alto de cada matéria e imagens no meio do texto, que podem entrar pelo botão **Imagem**, colando um print com Ctrl+V ou arrastando o arquivo para a matéria. Cada imagem tem três tamanhos: pequena, média e grande. O logo é trocado passando o mouse por cima dele. As imagens grandes são reduzidas sozinhas.
- **Formatação do texto da matéria:** negrito, itálico, sublinhado, link, lista, justificar e **Quadro**, um bloco destacado como o de "Rotas".
- **Desfazer** (ou Ctrl+Z fora do texto) volta a última mudança de layout.
- **Exportar:**
  - **Copiar para o e-mail**: copia a página pronta para colar (Ctrl+V) no e-mail ou no SharePoint.
  - **Baixar imagem**: baixa a imagem em PNG.
  - **PDF / Imprimir**: abre a impressão do navegador; escolha "Salvar como PDF".

### Onde fica salvo

- **Rascunho:** fica salvo **automaticamente no navegador** de quem está editando.
- **Guardar uma edição ou passar para outra pessoa:** use **Salvar arquivo**, que gera um `.json`, e depois **Abrir**.
- **Nova** começa a próxima edição. Ela já vem com a data de hoje e o número da edição +1, e mantém o nome, a frase e o logo.

## Publicar no GitHub Pages

1. No GitHub, crie um repositório novo (por exemplo, `jornal-chanteclair`).
2. Envie **todos os arquivos desta pasta**, mantendo a pasta `assets` do jeito que está. Pelo site, use **Add file › Upload files** e arraste o conteúdo da pasta.
3. Vá em **Settings › Pages**. Em **Build and deployment**, escolha **Deploy from a branch**, a branch **main** e a pasta **/ (root)**. Clique em **Save**.
4. Depois de um ou dois minutos, o link aparece no topo dessa mesma página, no formato `https://SEU-USUARIO.github.io/jornal-chanteclair/`.

Para atualizar o site depois, basta enviar os arquivos alterados para o repositório. O Pages publica sozinho.

> GitHub Pages em repositório **privado** só funciona em planos pagos do GitHub (Pro, Team ou Enterprise). Em conta gratuita, o repositório precisa ser público. O site não tem senha nem dados sensíveis: as edições ficam no navegador de quem edita.

## Colocar no SharePoint

- **Como link:** numa página do SharePoint, adicione a web part **Link** ou **Links rápidos** com o endereço do GitHub Pages.
- **Embutido na página:** use a web part **Incorporar** com o endereço. Para isso funcionar, um administrador do SharePoint precisa liberar o domínio `github.io` em **Configurações do site › Segurança do campo HTML**. Sem essa liberação, use o link.
- **Publicar a edição pronta:** clique em **Copiar imagem** e cole na página ou na notícia do SharePoint, ou suba o PNG ou o PDF.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | A página do editor e o estilo do jornal |
| `ajuda.html` | Manual de uso, com prints e contato (botão **Ajuda** no editor) |
| `assets/ajuda/` | Prints usados no manual |
| `app.js` | O funcionamento do editor |
| `assets/logo-chanteclair.png` | Logo do cabeçalho. Para usar o logo original, troque por outro arquivo com o **mesmo nome** |
| `assets/exemplo-aviao.png` | Foto da edição de exemplo |
| `assets/vendor/html-to-image.js` | Biblioteca que gera a imagem (licença MIT, em `html-to-image-LICENSE`) |

## Bom saber

- Abra sempre pelo **link do GitHub Pages**. Se abrir o `index.html` direto do computador, a exportação de imagem pode falhar.
- As fontes (Playfair Display e Nunito) vêm do Google Fonts. Se a rede da empresa bloquear o Google Fonts, o jornal aparece com fontes parecidas do sistema.
- Ao colar texto do Word ou do Outlook, ele entra sem formatação, para não bagunçar o modelo.
- O rascunho no navegador tem limite de espaço, de uns 5 MB. Se aparecer o aviso "Não coube no navegador", use **Salvar arquivo**.
