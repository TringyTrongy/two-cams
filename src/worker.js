import { build } from './machine.js';
onmessage = ({ data }) => postMessage({ id: data.id, made: build(data.strokes, data.how) });
