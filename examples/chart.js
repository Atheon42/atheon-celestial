import {renderSvg} from '../src/index.js';
import {field,setup} from './field.js';
process.stdout.write(renderSvg(field(),setup()));
