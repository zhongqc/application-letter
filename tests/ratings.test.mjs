import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createServer } from 'vite';

const server = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, ws: false },
});
after(() => server.close());
const { generateText } = await server.ssrLoadModule('/src/utils/excelParser.ts');
const { findCreditRating } = await server.ssrLoadModule('/src/utils/ratingLoader.ts');

const bond = {
  主体名称: '测试（集团）有限公司', 债券代码: '123456',
  债券简称: '测试债（一期）', 申购金额: '', 期限: '5',
  有无担保: '担保（集团）有限公司',
};
const ratings = new Map([
  ['测试(集团)有限公司', 'B（稳定）'],
  ['担保(集团)有限公司', 'A'],
]);

test('guaranteed bonds include both ratings and use English parentheses throughout', () => {
  const text = generateText(bond, ratings);
  assert.ok(text.includes('主体:测试(集团)有限公司B(稳定)'));
  assert.ok(text.includes('担保人担保(集团)有限公司A'));
  assert.ok(text.includes('测试债(一期)'));
  assert.doesNotMatch(text, /[（）]/);
});

test('lookup accepts Chinese parentheses in rating keys and ignores spaces', () => {
  assert.equal(findCreditRating(' 测试 (集团) 有限公司 ', new Map([
    ['测试（集团）有限公司', 'B（稳定）'],
  ])), 'B(稳定)');
});

test('unguaranteed bonds retain entity rating and default amount', () => {
  const text = generateText({ ...bond, 有无担保: '0' }, ratings);
  assert.ok(text.includes('主体:测试(集团)有限公司B(稳定)'));
  assert.ok(text.includes('申购金额不超15%'));
  assert.ok(!text.includes('担保人'));
});

test('missing guarantor rating does not suppress the entity rating', () => {
  const text = generateText(bond, new Map([['测试(集团)有限公司', 'B']]));
  assert.ok(text.includes('主体:测试(集团)有限公司B'));
  assert.ok(text.includes('担保人担保(集团)有限公司，'));
});
