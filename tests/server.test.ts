import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { DataRepository } from '../src/data/repository.ts';
import { createServer } from '../src/server.ts';

/** Testes ponta a ponta pelo protocolo MCP, sem processo filho. */
describe('servidor MCP', () => {
  const server = createServer(new DataRepository({ strict: true, extraDirs: [] }));
  const client = new Client({ name: 'test', version: '0.0.0' });

  before(async () => {
    const [clientT, serverT] = InMemoryTransport.createLinkedPair();
    await Promise.all([server.connect(serverT), client.connect(clientT)]);
  });
  after(async () => {
    await client.close();
    await server.close();
  });

  const call = async (name: string, args: Record<string, unknown> = {}) => {
    const res = await client.callTool({ name, arguments: args });
    const content = res.content as { type: string; text: string }[];
    return { text: content[0]!.text, isError: res.isError === true };
  };

  it('expõe as tools esperadas', async () => {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((t) => t.name).sort(), [
      'audit_html',
      'check_color_contrast',
      'get_accessibility_checklist',
      'get_mobile_guidelines',
      'get_nbr17225_requirements',
      'get_technology_guide',
      'get_wcag_criterion',
      'list_technologies',
      'search_wcag',
    ]);
    assert.ok(tools.every((t) => t.annotations?.readOnlyHint === true));
  });

  it('get_wcag_criterion', async () => {
    const ok = await call('get_wcag_criterion', { id: '1.4.3' });
    assert.match(ok.text, /Contrast \(Minimum\)/);
    const missing = await call('get_wcag_criterion', { id: '9.9.9' });
    assert.equal(missing.isError, true);
  });

  it('search_wcag', async () => {
    const { text } = await call('search_wcag', { query: 'teclado', conformance: 'A' });
    assert.match(text, /2\.1\.1/);
    assert.doesNotMatch(text, /2\.1\.3/); // AAA fica de fora
  });

  it('get_technology_guide por alias', async () => {
    const { text } = await call('get_technology_guide', { technology: 'nextjs', category: 'forms' });
    assert.match(text, /React/);
    assert.match(text, /useId/);
    const err = await call('get_technology_guide', { technology: 'cobol' });
    assert.equal(err.isError, true);
  });

  it('get_accessibility_checklist em mobile inclui regras mobile', async () => {
    const { text } = await call('get_accessibility_checklist', { technology: 'flutter' });
    assert.match(text, /Regras mobile/);
    assert.match(text, /TalkBack/);
  });

  it('get_mobile_guidelines filtra plataforma', async () => {
    const { text } = await call('get_mobile_guidelines', { platform: 'ios', category: 'touch' });
    assert.match(text, /44x44 pt/);
    assert.doesNotMatch(text, /\*\*Android:\*\*/);
  });

  it('get_nbr17225_requirements', async () => {
    const section = await call('get_nbr17225_requirements', { section: 'formulários', type: 'requisito' });
    assert.match(section.text, /NBR 5\.9\.1 Rótulo de campo/);
    assert.doesNotMatch(section.text, /NBR 5\.9\.11 /); // recomendação fica de fora
    const byWcag = await call('get_nbr17225_requirements', { wcag: '2.4.7' });
    assert.match(byWcag.text, /NBR 5\.1\.1 /);
    assert.match((await call('get_nbr17225_requirements')).text, /5\.16 Tempo/);
    assert.equal((await call('get_nbr17225_requirements', { section: 'xyz' })).isError, true);
    assert.match((await call('get_wcag_criterion', { id: '2.4.7' })).text, /NBR 5\.1\.1/);
  });

  it('check_color_contrast e audit_html', async () => {
    assert.match((await call('check_color_contrast', { foreground: '#000', background: '#fff' })).text, /21:1/);
    assert.equal((await call('check_color_contrast', { foreground: 'xyz', background: '#fff' })).isError, true);
    assert.match((await call('audit_html', { html: '<img src="a.png">' })).text, /image-alt/);
  });

  it('resources e prompts', async () => {
    const { resources } = await client.listResources();
    assert.ok(resources.some((r) => r.uri === 'a11y://wcag'));
    const guide = await client.readResource({ uri: 'a11y://technologies/vue' });
    assert.match((guide.contents[0] as { text: string }).text, /Vue/);

    const { prompts } = await client.listPrompts();
    assert.deepEqual(prompts.map((p) => p.name).sort(), ['build-accessible-component', 'review-accessibility']);
    const p = await client.getPrompt({ name: 'build-accessible-component', arguments: { technology: 'react', component: 'modal' } });
    assert.match((p.messages[0]!.content as { text: string }).text, /get_accessibility_checklist/);
  });
});
