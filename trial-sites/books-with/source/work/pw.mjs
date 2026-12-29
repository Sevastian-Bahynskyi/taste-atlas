import {createRequire} from 'node:module';
export const pw=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
export const launch=()=>pw.chromium.launch({headless:true,channel:'chromium',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
