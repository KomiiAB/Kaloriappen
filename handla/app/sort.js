/* Avdelningar och gissning från varans namn. Körs i webbläsaren och i test. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.Sort = make(); })(this, function () {
  'use strict';
  const SECTIONS = ['Frukt och grönt', 'Bröd', 'Mejeri och ägg', 'Kött, fisk och chark', 'Frys', 'Skafferi', 'Dryck', 'Snacks och godis', 'Hushåll', 'Hygien', 'Apotek', 'Djur', 'Hem och bygg', 'Övrigt'];
  const ascii = x => String(x).toLowerCase().replace(/[åä]/g, 'a').replace(/ö/g, 'o').replace(/[éè]/g, 'e');
  /* Första träffen gäller, så sammansatta ord som diskmedel och kattmat ligger före maten */
  const RULES = [
    ['Djur', /katt(mat|sand|godis)|hund(mat|foder|godis|ben)|\bfoder|fagelfro|djurmat/],
    ['Hem och bygg', /batteri|glodlamp|lampa\b|\bled\b|skruv|spik|\btejp|silvertejp|\blim\b|malarfarg|pensel|sladd|kabel|forlangning|verktyg|borr\b|plugg|sandpapper|blomjord|krukor|\bkruka|varmeljus|stearinljus|tandstick|glodljus|present(papper|snore)|kuvert|frimarke|\bpenn/],
    ['Hygien', /scham?poo?|shampo|balsam(?!vin|ico)|duschkram|duschtval|\btval|tandkram|tandborst|tandtrad|munskolj|deo(dorant)?\b|rakblad|rakhyv|raklodder|rakgel|harvax|hargele|harspray|bindor|tampong|trosskydd|topz|bomull|hudkram|handkram|ansiktskram|solkram|lappbalsam|cerat|bloj|vatservett|naglack|parfym|kondom/],
    ['Hushåll', /toa(lett)?papper|hushallspapper|koksrulle|diskmedel|disktablett|maskindisk|diskborst|disksvamp|disktras|skoljmedel|tvattmedel|tvattkaps|tvattpase|flackbort|rengoring|allrent|fonsterputs|klorin|avkalk|propplos|wc|soppas|sopsack|plastpas|fryspas|brodpas|zippas|platspas|aluminiumfolie|\bfolie|plastfilm|bakplatspapper|bakpapper|smorgaspapper|servett|kaffefilter|\bdammsug|mopp|svabb|stalull|engangs|muffinsform/],
    ['Apotek', /alvedon|ipren|panodil|treo|aspirin|varktablett|plaster|nasspray|nasdropp|halstablett|vitamin(er)?\b|d-vitamin|omega|magnesium|kreatin|allergi|sarsalva|bandage|termometer|resorb|ogondropp/],
    ['Snacks och godis', /chips|godis|choklad(?!dryck|sas)|popcorn|ostbag|\blosgodis|kex(?!choklad)|kaka\b|kakor\b|\bbullar?\b|kanelbull|notmix|jordnotter|salta pinnar|proteinbar|\bbars?\b|tuggummi|lakrits/],
    ['Frys', /fryst?\b|frysta|glass\b|isglass|pommes|fiskpinn|\bpiroger|billys|fryspizza|is(bitar|kuber)/],
    ['Dryck', /juice|lask\b|cola|pepsi|fanta|sprite|nocco|celsius|red ?bull|monster|energidryck|sportdryck|funktionsdryck|\bdryck|mineralvatten|ramlosa|loka\b|bubbelvatten|\bvatten\b|saft\b|cider|\bol\b|folkol|lattol|\bvin\b|glogg|julmust|\bmust\b/],
    ['Mejeri och ägg', /\b(mellan|latt|standard|havre|soja|lakto\w*)?mjolk\b|filmjolk|\bfil\b|yoghurt|kvarg|gradde|graddfil|creme fraiche|keso|cottage|\b(prast|hushalls|herrgards|gradd|far|get|riven |farsk|skiv|mogel)?ost\b|halloumi|mozzarella|parmesan|\bsmor\b|margarin|bregott|\bagg\b|kesella|skyr|havregurt|smor eller margarin/],
    ['Skafferi', /krossade|tomatpure|passerade|pasta\b|spag|makaron|nudl|\bris\b|jasminris|basmati|couscous|bulgur|quinoa|linser|kikart|bonor|havregryn|\bgryn|mjol\b|socker|\bsalt\b|(svart|vit|cayenne)?peppar\b|krydd|buljong|olja\b|vinager|balsamvin|soja|sas\b|ketchup|senap|majonn|pesto|curry|kokosmjolk|jordnotssmor|notter|granola|musli|flingor|honung|sirap|sylt|\blingon|marmelad|kaffe|\bte\b|kakao|proteinpulver|gainer|konserv|tonfisk|jast\b|bakpulver|vaniljsocker|oliver|torkad|mandel|russin|salsa|pulver\b/],
    ['Kött, fisk och chark', /kyckling|fars\b|kott|biff|\blax|torsk|\bfisk|rakor|korv|skinka|bacon|salami|flask|karre|kotlett|kalkon|leverpastej|palagg|\bsill|kassler|revben|entrecote|chark|tofu/],
    ['Bröd', /brod|toast|tortilla|\bfralla|frallor|baguette|bagel|pita|hamburgerbrod|korvbrod|limpa|knacke|polarkaka|croissant/],
    ['Frukt och grönt', /banan|apple|applen|paron|apelsin|clementin|citron|lime|druv|melon|\bbar\b|blabar|jordgubb|hallon|mango|ananas|kiwi|avokado|tomat|gurka|sallad|spenat|paprika|\blok|lok\b|vitlok|purjo|potatis|morot|morotter|broccoli|blomkal|\bkal\b|vitkal|zucchini|aubergine|champinjon|svamp|ingefara|chili|basilika|persilja|koriander|dill|graslok|gronsak|frukt|ruccola|majs|rodbet|sparris|granatapple/]
  ];
  const BREAD = /(brod|tortilla|baguette)/;
  /* "Mjölk 3 %, 2 × 1,5 l" -> namn och mängd var för sig */
  function split(text) {
    const m = String(text).match(/^(.*?),\s*(\d.*)$/) || String(text).match(/^(.*\S)\s+(\d+(?:[.,]\d+)?\s*(?:st|x|kg|g|l|dl|cl|ml|pkt|paket|burkar|rullar|förp)\.?)$/i);
    return m ? { n: m[1].trim(), q: m[2].trim() } : { n: String(text).trim(), q: '' };
  }
  const key = text => ascii(split(text).n).replace(/^\d+\s*(st|x|kg|g|l|dl|paket|pkt)?\s+/, '').replace(/\s+/g, ' ').trim();
  function section(text, own) {
    const k = key(text); if (own && own[k] && SECTIONS.includes(own[k])) return own[k];
    if (BREAD.test(k) && !/pas|kniv|smul/.test(k)) return 'Bröd';
    for (const [s, re] of RULES) if (re.test(k)) return s;
    return 'Övrigt';
  }
  /* Flera varor på en gång, utan att dela 1,5 l */
  const many = text => String(text).split(/,(?!\d)|\n|;/).map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean).map(x => (x[0].toUpperCase() + x.slice(1)).slice(0, 80)).slice(0, 40);
  return { SECTIONS, ascii, split, key, section, many };
});
