import { Stage } from './stage.js';
const s = new Stage(document.querySelector('canvas')); s.resize(innerWidth, innerHeight); window.S = s; s.frame(0.016); window.ready = true;
