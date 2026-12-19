# Site da Contabilidade e Assessoria Nunes

Site institucional estático (HTML, CSS e JavaScript puros, sem build) para
https://contabilassessorianunes.com.br

## Arquivos

- `index.html` — página principal: serviços, para quem, como funciona, simulador do Simples Nacional, tecnologia, sobre, dúvidas e contato.
- `privacidade.html` — política de privacidade (LGPD).
- `cliente/` — área do cliente reservada (portal futuro ligado ao Sistema Nunes).
- `404.html`, `robots.txt`, `sitemap.xml`, `CNAME`, `.nojekyll` — arquivos do GitHub Pages.
- `css/site.css`, `js/site.js`, `fonts/` (Manrope e Saira, servidas pelo próprio site), `img/` (emblema recortado da logo, ícones e imagem de compartilhamento `og.jpg`).

## Como ver localmente

    cd site && python3 -m http.server 8000
    # abrir http://localhost:8000

## Hospedagem (custo zero)

GitHub Pages em um repositório **público** separado (`elienai461-bit/site`), porque o
Pages não funciona em repositório privado no plano grátis. Este repositório continua
sendo a fonte; o público recebe só a pasta `site/`:

    site/publicar.sh

DNS no Registro.br (modo avançado), sem mexer nos registros MX/TXT do e-mail:

| Tipo  | Nome | Valor |
|-------|------|-------|
| A     | (em branco) | 185.199.108.153 |
| A     | (em branco) | 185.199.109.153 |
| A     | (em branco) | 185.199.110.153 |
| A     | (em branco) | 185.199.111.153 |
| CNAME | www  | elienai461-bit.github.io |

## Formulários (contato e avaliação)

Os dois enviam pelo FormSubmit (grátis, sem conta) para contato@contabilassessorianunes.com.br.
O primeiro envio dispara um e-mail "Activate Form": é preciso clicar uma vez para ativar.
Se o envio falhar, o site oferece o WhatsApp e o e-mail.

## Pendências de conteúdo

- Fotos reais do escritório e do contador (opcional).
- Avaliações autorizadas pelos clientes: publicar na seção Avaliações quando chegarem.
- Perfil da Empresa no Google (grátis) para receber avaliações também no Google.
