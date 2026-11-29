import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { auditHtml } from '../src/lib/html-audit.ts';

const rules = (html: string) => auditHtml(html).findings.map((f) => f.rule);

describe('audit_html', () => {
  it('documento sem lang, title, main e h1', () => {
    const r = rules('<!doctype html><html><head></head><body><p>oi</p></body></html>');
    for (const rule of ['html-lang', 'document-title', 'landmark-main', 'page-has-h1']) assert.ok(r.includes(rule), rule);
  });

  it('fragmento não roda regras de documento', () => {
    assert.deepEqual(rules('<p>Olá</p>'), []);
  });

  it('documento correto passa limpo', () => {
    const html = `<!doctype html><html lang="pt-BR"><head><title>Início</title>
      <meta name="viewport" content="width=device-width, initial-scale=1"></head>
      <body><main><h1>Olá</h1><h2>Seção</h2>
      <img src="a.png" alt="Gráfico de vendas subindo">
      <label for="e">E-mail</label><input id="e" type="email" autocomplete="email">
      <button type="button" aria-label="Fechar"><svg aria-hidden="true"></svg></button>
      <a href="/planos">Ver planos</a></main></body></html>`;
    assert.deepEqual(auditHtml(html).findings, []);
  });

  it('imagens', () => {
    assert.ok(rules('<img src="x.png">').includes('image-alt'));
    assert.ok(rules('<img src="x.png" alt="x.png">').includes('image-alt-filename'));
    assert.ok(rules('<img src="x.png" alt="Imagem de um gato">').includes('image-alt-redundant'));
    assert.deepEqual(rules('<img src="x.png" alt="">'), []);
  });

  it('formulários', () => {
    assert.ok(rules('<input type="text" placeholder="Nome">').includes('form-label'));
    assert.ok(!rules('<label>Nome <input type="text" autocomplete="name"></label>').includes('form-label'));
    assert.ok(!rules('<input type="hidden" name="x">').includes('form-label'));
    assert.ok(rules('<label for="m">Mail</label><input id="m" type="email">').includes('autocomplete'));
  });

  it('botões e links', () => {
    assert.ok(rules('<button><svg></svg></button>').includes('button-name'));
    assert.ok(!rules('<button><img src="x.png" alt="Buscar"></button>').includes('button-name'));
    assert.ok(rules('<a href="/x">Clique aqui</a>').includes('link-purpose'));
    assert.ok(rules('<a href="/x"></a>').includes('link-name'));
    assert.ok(rules('<a href="#" onclick="go()">Excluir</a>').includes('link-as-button'));
    assert.ok(rules('<a href="/x" target="_blank">Documentação</a>').includes('link-new-window'));
  });

  it('teclado e foco', () => {
    assert.ok(rules('<div onclick="x()">Abrir</div>').includes('click-without-keyboard'));
    assert.ok(rules('<div @click="x">Abrir</div>').includes('click-without-keyboard'));
    assert.ok(!rules('<div role="button" tabindex="0" onclick="x()">Abrir</div>').includes('click-without-keyboard'));
    assert.ok(rules('<input tabindex="2" aria-label="x">').includes('tabindex-positive'));
    assert.ok(rules('<div aria-hidden="true"><a href="/x">x</a></div>').includes('aria-hidden-focus'));
    assert.ok(rules('<style>button:focus{outline:none}</style>').includes('focus-outline-removed'));
    assert.ok(!rules('<style>*{outline:none} :focus-visible{outline:2px solid}</style>').includes('focus-outline-removed'));
  });

  it('títulos', () => {
    assert.ok(rules('<h1>A</h1><h3>B</h3>').includes('heading-order'));
    assert.ok(rules('<h2></h2>').includes('heading-empty'));
  });

  it('viewport, mídia, iframe, ids e tabelas', () => {
    assert.ok(rules('<meta name="viewport" content="width=device-width, user-scalable=no">').includes('meta-viewport-zoom'));
    assert.ok(rules('<video src="a.mp4" autoplay></video>').includes('media-autoplay'));
    assert.ok(rules('<video src="a.mp4" controls></video>').includes('video-captions'));
    assert.ok(rules('<iframe src="/m"></iframe>').includes('frame-title'));
    const dup = auditHtml('<label for="a">A</label><input id="a"><input id="a" aria-label="b">').findings.find(
      (f) => f.rule === 'duplicate-id',
    );
    assert.equal(dup?.severity, 'error');
    assert.ok(rules('<table><tr><td>a</td></tr><tr><td>b</td></tr></table>').includes('table-headers'));
  });

  it('erros vêm antes de avisos', () => {
    const f = auditHtml('<h1>a</h1><h3>b</h3><img src="x">').findings;
    assert.equal(f[0]?.severity, 'error');
  });
});
