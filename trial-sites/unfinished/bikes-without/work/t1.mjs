import { open } from './shot.mjs';
const { b, p } = await open(1440, 900); await p.goto('file://' + process.cwd() + '/test.html'); await p.waitForFunction('window.ready');
console.log(await p.evaluate(() => { const g = S.r.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); let t = performance.now(); for (let i = 0; i < 20; i++) { S.frame(0.016); g.finish(); } return [g.getParameter(e.UNMASKED_RENDERER_WEBGL), (performance.now() - t) / 20, S.r.info.render.calls, S.r.info.render.triangles] }));
await p.evaluate(() => S.frame(0.016)); await p.screenshot({ path: 's1.png' });
await p.evaluate(() => { Object.assign(S.goal, { x: 1.6, y: -0.2, w: 9, yaw: 0.35, pitch: 0.12 }); S.hotName = ['chain', 'cassette']; for (let i = 0; i < 200; i++) S.frame(0.05) }); await p.screenshot({ path: 's2.png' });
await b.close();
