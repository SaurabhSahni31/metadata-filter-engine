import { createFilterEngine } from '../src/index.ts';
const engine = createFilterEngine([{ key: 'owner', defaultValues: ['me'] }, { key: 'status', allowedValues: ['draft', 'live'] }, { key: 'tags' }], 'inventory');
let filters = engine.load();
filters = engine.update(filters, 'status', ['live']);
console.log('Applied:', filters);
console.log('Matches:', engine.matches({ owner: 'me', status: 'live' }, filters));
console.log('Cleared:', engine.clearAll());
