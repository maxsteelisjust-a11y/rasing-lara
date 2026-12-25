// Something new is open: said once, as a message and a line in the Diary (systems/openings.js, ui/openingNews.js). when = the conditions of data/nextSteps.js, all of them; told in this order. place = a new place: it gets a big moment with its picture (ui/bigMoment.js).
// Places that appear on the Map say it themselves (`opens.appear` in data/zones.js), and so do the Noodle Bar, get-togethers and the Card Cup.
export const OPENINGS = {
  town: { place: 'town', icon: '🏘️', text: 'The town is open! Take the path on the left of the park.', when: { open: 'town' } },
  bakery: { place: 'bakery', icon: '🥐', text: 'The bakery in town is looking for help. Tap Jobs in town.', when: { hiring: true } },
  bow_shop: { icon: '🎀', text: 'The Bow Shop in town is open! Tap its window.', when: { shifts: 1 } },
  curio: { icon: '🔮', text: 'The Curio Shop in town is open: it buys what Lara digs up.', when: { curio: true, open: 'town' } },
  scents: { icon: '👃', text: 'Her nose works now! Once a day there are paw prints to follow somewhere.', when: { skill: { skill: 'track', level: 1 } } },
  cups: { icon: '🏆', text: 'She is good enough for the dog show! Tap Cups in the park.', when: { show: true } },
  acts: { icon: '🎪', text: 'Lara may join the circus show now. Tap Circus acts on the stage.', when: { acts: true } },
  puppets: { icon: '🎭', text: 'Pierrot has more puppet stories: a new one every day on the circus stage.', when: { quest: ['pierrot', 4] } },
};
