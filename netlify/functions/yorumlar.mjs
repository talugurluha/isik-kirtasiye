import {oku, json} from '../lib/ortak.mjs';

/* Yalnızca onaylanmış yorumlar */
export default async () => json({yorumlar: await oku('onayli')});
export const config = {path: '/api/yorumlar', method: 'GET'};
