# Saturno Burger — website

Website estático e responsivo em HTML, CSS e JavaScript, preparado para publicação no GitHub Pages ou Cloudflare Pages.

## Estrutura
- `index.html` — site, estilos e interações.
- `README.md` — instruções de configuração e publicação.

## Configurar WhatsApp
No `index.html`, procura por:

```js
const phone="351XXXXXXXXX";
```

Substitui pelo número oficial de WhatsApp em formato internacional, apenas algarismos (ex.: `351912345678`). Enquanto não for configurado, o site não abre uma conversa de encomenda.

## Publicação
- **Cloudflare Pages:** ligar este repositório, selecionar a branch `main` e definir a pasta de saída como `/`. Não é necessário comando de build.
- **GitHub Pages:** em Settings → Pages, escolher Deploy from a branch, branch `main` e pasta `/ (root)`.

## Antes de divulgar
- Confirmar preços, ingredientes, disponibilidade e horários com o estabelecimento.
- Substituir fotografias ilustrativas por fotografias próprias autorizadas.
- Adicionar o logótipo oficial e o número WhatsApp correto.
- Acrescentar política de privacidade e informação legal aplicável, se forem recolhidos dados pessoais.

Os preços e descrições são indicativos e devem ser validados pelo estabelecimento. O site não processa pagamentos nem confirma automaticamente stock ou entregas.
