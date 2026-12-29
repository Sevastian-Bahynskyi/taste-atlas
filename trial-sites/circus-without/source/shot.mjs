import { createRequire } from 'module';
const pw = createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
export const launch = () => pw.chromium.launch({ headless: true, args: ['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--allow-file-access-from-files'] });
