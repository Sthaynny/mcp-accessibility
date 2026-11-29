import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { checkContrast, contrastRatio, isLargeText, parseColor } from '../src/lib/contrast.ts';

describe('contraste', () => {
  it('preto no branco = 21:1', () => {
    assert.equal(Math.round(contrastRatio(parseColor('#000'), parseColor('#fff')) * 100) / 100, 21);
  });

  it('mesma cor = 1:1', () => {
    assert.equal(contrastRatio(parseColor('#777777'), parseColor('rgb(119, 119, 119)')), 1);
  });

  it('#767676 em branco passa AA (4.54:1) e #777 não (4.48:1)', () => {
    assert.equal(checkContrast('#767676', '#ffffff').results.textAA.pass, true);
    assert.equal(checkContrast('#777777', '#ffffff').results.textAA.pass, false);
    assert.equal(checkContrast('#777777', '#ffffff').results.largeTextAA.pass, true);
  });

  it('texto grande: 24px, ou 18.66px negrito', () => {
    assert.equal(isLargeText(24, false), true);
    assert.equal(isLargeText(19, false), false);
    assert.equal(isLargeText(19, true), true);
  });

  it('veredito considera tamanho da fonte', () => {
    assert.match(checkContrast('#777', '#fff', { fontSizePx: 24 }).verdict, /^Passa/);
    assert.match(checkContrast('#777', '#fff', { fontSizePx: 16 }).verdict, /^Reprova/);
  });

  it('rejeita cor inválida', () => {
    assert.throws(() => parseColor('azulzinho'), /Cor inválida/);
  });
});
