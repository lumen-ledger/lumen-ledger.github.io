/* W-2 box 14b Treasury Tipped Occupation Code lookup - Lumen & Ledger - MIT License
   Data: IRS, Occupations that customarily and regularly received tips on or before Dec. 31, 2024
   (irs.gov/ttoc, updated 28-Jun-2026). Box 14b rules: IRS General Instructions for Forms W-2 and W-3 (2026). */
(function (root) {
  'use strict';
  var CODES = [["101", "Bartenders", "Beverage and food service", "35-3011"], ["102", "Wait staff", "Beverage and food service", "35-3031"], ["103", "Food or beverage servers, non-restaurant", "Beverage and food service", "35-3041"], ["104", "Dining room and cafeteria attendants and bartender helpers", "Beverage and food service", "35-9011"], ["105", "Chefs and cooks", "Beverage and food service", "35-1011, 35-2011, 35-2013, 35-2014, 35-2019"], ["106", "Food preparation workers", "Beverage and food service", "35-1012, 35-2021, 35-9099"], ["107", "Fast food and counter workers", "Beverage and food service", "35-3023"], ["108", "Dishwashers", "Beverage and food service", "35-9021"], ["109", "Host staff, restaurant, lounge, and coffee shop", "Beverage and food service", "35-9031"], ["110", "Bakers", "Beverage and food service", "51-3011"], ["201", "Gambling dealers", "Entertainment and events", "39-3011, 39-1013"], ["202", "Gambling change persons and booth cashiers", "Entertainment and events", "41-2012"], ["203", "Gambling cage workers", "Entertainment and events", "43-3041"], ["204", "Gambling and sports book writers and runners", "Entertainment and events", "39-3012"], ["205", "Dancers", "Entertainment and events", "27-2031"], ["206", "Musicians and singers", "Entertainment and events", "27-2042"], ["207", "Disc jockeys, except radio", "Entertainment and events", "27-2091"], ["208", "Entertainers and performers", "Entertainment and events", "27-2099"], ["209", "Digital content creators", "Entertainment and events", "27-2099"], ["210", "Ushers, lobby attendants, and ticket takers", "Entertainment and events", "39-3031"], ["211", "Locker room, coatroom, and dressing room attendants", "Entertainment and events", "39-3093"], ["301", "Baggage porters and bellhops", "Hospitality and guest services", "39-6011"], ["302", "Concierges", "Hospitality and guest services", "39-6012"], ["303", "Hotel, motel, and resort desk clerks", "Hospitality and guest services", "43-4081"], ["304", "Maids and housekeeping cleaners", "Hospitality and guest services", "37-2012"], ["401", "Home maintenance and repair workers", "Home services", "49-9071, 49-9098, 49-9099, 49-9063, 49-2097, 51-7021"], ["402", "Home landscaping and groundskeeping workers", "Home services", "37-3011"], ["403", "Home electricians", "Home services", "47-2111"], ["404", "Home plumbers", "Home services", "47-2152"], ["405", "Home heating and air conditioning mechanics and installers", "Home services", "49-9021"], ["406", "Home appliance installers and repairers", "Home services", "49-9031"], ["407", "Home cleaning service workers", "Home services", "37-2012"], ["408", "Locksmiths", "Home services", "49-9094"], ["409", "Roadside assistance workers", "Home services", "49-3023, 53-3032"], ["501", "Personal care and service workers", "Personal services", "31-1122, 39-9099"], ["502", "Private event planners", "Personal services", "13-1121"], ["503", "Private event and portrait photographers", "Personal services", "27-4021"], ["504", "Private event videographers", "Personal services", "27-4031"], ["505", "Event officiants", "Personal services", "21-2011"], ["506", "Pet and show animal caretakers", "Personal services", "39-2021"], ["507", "Tutors", "Personal services", "25-3041"], ["508", "Nannies and babysitters", "Personal services", "39-9011"], ["509", "Visual artists", "Personal services", "27-1013"], ["510", "Floral designers", "Personal services", "27-1023"], ["601", "Skincare specialists", "Personal appearance and wellness", "39-5094"], ["602", "Massage therapists", "Personal appearance and wellness", "31-9011"], ["603", "Barbers, hairdressers, hairstylists, and cosmetologists", "Personal appearance and wellness", "39-5012, 39-5011"], ["604", "Shampooers", "Personal appearance and wellness", "39-5093"], ["605", "Manicurists and pedicurists", "Personal appearance and wellness", "39-5092"], ["606", "Eyebrow and eyelash technicians", "Personal appearance and wellness", "39-5012"], ["607", "Makeup artists", "Personal appearance and wellness", "39-5091"], ["608", "Exercise trainers and group fitness instructors", "Personal appearance and wellness", "39-9031"], ["609", "Tattoo artists and piercers", "Personal appearance and wellness", "27-1019"], ["610", "Tailors", "Personal appearance and wellness", "51-6052"], ["611", "Shoe and leather workers and repairers", "Personal appearance and wellness", "51-6041"], ["701", "Golf caddies", "Recreation and instruction", "39-3091"], ["702", "Self-enrichment teachers", "Recreation and instruction", "25-3021"], ["703", "Recreational and tour pilots", "Recreation and instruction", "53-2012"], ["704", "Tour guides", "Recreation and instruction", "39-7011"], ["705", "Travel guides", "Recreation and instruction", "39-7012"], ["706", "Sports and recreation instructors", "Recreation and instruction", "25-3021"], ["801", "Parking and valet attendants", "Transportation and delivery", "53-6021"], ["802", "Taxi and rideshare drivers and chauffeurs", "Transportation and delivery", "53-3054"], ["803", "Shuttle drivers", "Transportation and delivery", "53-3053"], ["804", "Goods delivery people", "Transportation and delivery", "53-3031"], ["805", "Personal vehicle and equipment cleaners", "Transportation and delivery", "53-7061"], ["806", "Private and charter bus drivers", "Transportation and delivery", "53-3052"], ["807", "Water taxi operators and charter boat workers", "Transportation and delivery", "53-5022"], ["808", "Rickshaw, pedicab, and carriage drivers", "Transportation and delivery", "53-6099"], ["809", "Home movers", "Transportation and delivery", "53-7062"], ["810", "Gas pump attendant", "Transportation and delivery", "53-6031"]];
  var BY = {};
  CODES.forEach(function (c) { BY[c[0]] = { code: c[0], title: c[1], cat: c[2], soc: c[3] }; });
  function parse(s) {
    var out = [], seen = {};
    String(s || '').replace(/\d+/g, function (m) {
      if (!seen[m]) { seen[m] = 1; out.push(m); }
      return m;
    });
    return out;
  }
  function look(code) {
    if (code === '000') return { code: '000', kind: 'nonq' };
    if (BY[code]) return { code: code, kind: 'ok', info: BY[code] };
    var hint = null;
    if (code.length < 3 && BY[('000' + code).slice(-3)]) hint = ('000' + code).slice(-3);
    return { code: code, kind: 'bad', hint: hint, len: code.length };
  }
  function explain(codes) {
    var items = codes.map(look), ok = items.filter(function (i) { return i.kind === 'ok'; }).length,
      nonq = items.some(function (i) { return i.kind === 'nonq'; }), bad = items.filter(function (i) { return i.kind === 'bad'; }).length, msg = [];
    if (!items.length) return { items: items, msg: msg };
    if (items.length > 2) msg.push('too_many');
    if (bad) msg.push('bad');
    if (nonq && ok) msg.push('mixed');
    else if (nonq) msg.push('only_nonq');
    else if (ok === 1 && items.length === 1) msg.push('one');
    else if (ok >= 2) msg.push('two');
    return { items: items, msg: msg };
  }
  function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function search(q) {
    var w = norm(q).split(' ').filter(function (x) { return x.length > 1; });
    if (!w.length) return [];
    return CODES.filter(function (c) {
      var t = norm(c[1] + ' ' + c[2] + ' ' + c[0] + ' ' + c[3]);
      return w.every(function (x) { return t.indexOf(x.replace(/s$/, '')) >= 0; });
    }).map(function (c) { return BY[c[0]]; });
  }
  var API = { CODES: CODES, parse: parse, look: look, explain: explain, search: search };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.TTOC = API;
})(this);
