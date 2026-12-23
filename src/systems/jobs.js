// Every job in town by its place (data/zones.js): the shift screen, the shop floor and the pay-out ask here which one Lara is working in.
import { bakery } from './bakery.js';
import { noodleBar } from './noodleBar.js';

export const JOBS = Object.fromEntries([bakery, noodleBar].map((job) => [job.def.id, job]));
export const jobAt = (place) => JOBS[place] || null;
