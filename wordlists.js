// Built-in word lists for auto-selection. Levels are approximate CEFR bands
// (B2 = upper-intermediate academic, C1 = advanced / IELTS band 7-8, C2 = proficiency / band 8.5-9).
globalThis.HLX_WORDS = globalThis.HLX_WORDS || (() => {
  const LISTS = {
    B2: `abstract accommodate accumulate accurate acknowledge acquire adapt adequate adjacent advocate aggregate allocate
alter alternative ambiguous amend analogy anticipate apparent arbitrary assess assign assume attain attribute bias
capacity cease clarify coherent coincide collapse commence compatible compensate compile complement comprehensive
comprise conceive concurrent confer confine conform consent consequent considerable constitute constrain consult
contemporary contradict contrary contribute controversy convene convert cooperate coordinate correspond criteria
crucial deduce define definite demonstrate denote derive deviate devote differentiate diminish discrete discriminate
displace distinct distort diverse domain dominate duration dynamic eliminate emerge empirical enforce enhance ensure
entity equivalent erode establish ethic evaluate eventual evident evolve exceed exclude exhibit explicit exploit
facilitate finite fluctuate framework fundamental furthermore guarantee hence hierarchy hypothesis identical ideology
illustrate implement implicate implicit imply impose incentive incidence incline incorporate indicate induce inevitable
infer infrastructure inherent inhibit initiate innovate insight integral integrate integrity intermediate interpret
intervene intrinsic investigate invoke isolate justify legislate levy likewise logic manipulate margin mechanism
mediate migrate minimal modify motive mutual negate neutral nevertheless nonetheless norm notion objective obtain
occupy offset ongoing orient outcome overall overlap paradigm parallel parameter participate passive perceive persist
perspective phase phenomenon portion pose potential practitioner precede precise predict predominant preliminary
presume principal principle prior priority proceed prohibit proportion prospect protocol qualitative radical random
ratio rational refine regime regulate reinforce reject relevant reluctance rely reside resolve restrain restrict
retain revenue reverse revise rigid scenario scope simulate sole somewhat specify sphere stable statistic
straightforward subordinate subsequent subsidy substitute successor sufficient supplement suspend sustain temporary
terminate thereby thesis trace transform transit transmit trigger ultimate undergo underlie undertake uniform unify
utilise valid vary via violate virtual voluntary whereas whereby widespread`,

    C1: `acclaim accountable adverse advent affluent aftermath albeit allegation alleviate allude amass ambivalent amenity
ample anecdote anomaly apathy appease apprehensive arduous articulate ascertain aspire assert astute attest augment
austerity authentic autonomy avert backlash bolster breach brevity burgeon candid catalyst caveat censure chronic
circumvent clandestine coalesce coerce cognitive coherence collateral commensurate compelling complacent comply
concede concise condone conducive confront conjecture conscientious consensus consolidate conspicuous contend
contentious context contingent conventional converge convey corroborate credible criterion culminate cumulative
curtail cynical daunting dearth debacle debunk decimate deem deficit degrade delegate deliberate delineate demise
denounce deplete deploy deprive deter deteriorate detrimental devastate dilemma discern disclose discourse discrepancy
disparity disperse disproportionate disrupt disseminate dissent distinguish divert dubious elicit eloquent elusive
embark embody embrace eminent empathy emulate encompass endorse endeavour enduring entail entrench envisage epidemic
eradicate erratic escalate essence evoke exacerbate exaggerate exemplify exert exhaustive exorbitant expedite
explicitly extensive extract fabricate feasible fiscal flagrant flourish forge formidable foster fragile fraught
galvanise genuine grapple hamper harness hazardous heighten hinder holistic hostile hypocrisy imminent impartial
impede imperative impetus implausible impoverish incentivise incessant incite inclusive incompatible incumbent
indispensable induce inequality infringe inherently initiative innate innovative insatiable insidious instigate
intact intricate intrinsic intuitive invaluable irrational irreversible jeopardise judicious lament landmark lenient
leverage liability liable lucrative mandate mandatory marginal marginalise meticulous mitigate momentum monotonous
mundane narrative negligible notable notorious novel nuance obligatory obscure obsolete offset ominous optimal
outweigh overhaul overlook oversee overt paramount partisan pervasive pinnacle pivotal plausible pledge plight poignant
polarise posit pragmatic precarious precedent preclude predecessor predicament premise prerequisite prestigious
prevalent proficient profound prolific proliferate prominent prone propensity proponent prosecute prospective
provocative proximity prudent punitive quell ramification rampant ratify rationale realm recession reconcile
redundant refute reinstate reiterate relentless relinquish remedy render renowned repercussion replicate reputable
resilient resonate restraint resurgence retaliate retrospect revamp rhetoric rigorous robust salient sanction scarce
scrutinise scrutiny sentiment shortcoming skeptical sceptical sophisticated speculate spontaneous sporadic stagnant
stark stem stigma stimulate stringent subsidise substantial substantiate subtle succinct superficial supersede
surge surpass susceptible sustainable tangible tenacious tension threshold thrive tolerate tremendous trivial
turbulent unanimous undermine underpin unprecedented unravel uphold utmost validate versatile viable vibrant
vigilant volatile vulnerable warrant wary withstand yield`,

    C2: `abate aberration abhor abject abstain acquiesce acrimonious acumen adroit affable alacrity ameliorate anachronism
antithesis apathetic aplomb arcane ardent assiduous audacious austere avarice banal beguile belie bellicose benevolent
blatant bombastic bucolic cacophony cajole callous capricious castigate caustic chicanery cogent cognisant conciliatory
conflagration connoisseur consternation contrite convoluted copious credulous culpable cursory debilitate decorum
deference deft deleterious demagogue denigrate deprecate deride despondent diatribe dichotomy didactic diffident
dilapidated disdain disenfranchise disparate dissonance dogmatic duplicity ebullient eclectic efface effervescent
efficacy egregious elucidate emanate embellish embroil encroach endemic enervate engender enigma enigmatic enmity
ephemeral epiphany epitome equanimity equivocal erroneous erudite esoteric espouse euphemism euphoria evanescent
exasperate exemplary exonerate expedient extol extraneous facetious fallacy fallible fastidious fecund fervent
fervour fickle flout foment forbearance forgo fortuitous frugal furtive garrulous gratuitous gregarious hackneyed
harbinger hegemony heresy hubris hyperbole iconoclast idiosyncratic impasse impeccable impervious impetuous implacable
impinge incisive incongruous indelible indigenous indiscriminate indolent ineffable inept inexorable inimical
iniquity innocuous insurmountable intractable intransigent intrepid inundate inveterate irreverent irrevocable
juxtapose juxtaposition laconic largesse lethargic loquacious lucid magnanimous malevolent malleable maudlin maverick
mendacious mercurial misnomer mollify moribund munificent myriad nadir nascent nebulous nefarious nonchalant obdurate
obfuscate oblivious obsequious obstinate onerous opulent oscillate ostensibly ostentatious palpable paltry panacea
paradox parochial parsimonious paucity pejorative penchant perennial perfidious perfunctory pernicious perspicacious
peruse philanthropic placate platitude plethora precipitous precocious prerogative presumptuous pretentious pristine
proclivity prognosis propitious propriety prosaic quagmire quandary quintessential quixotic rancour rapport
recalcitrant recluse reprehensible reprisal repudiate rescind reticent retribution reverberate ruminate sagacious
sanguine scathing scrupulous secular sedentary semblance sequester serendipity solace sordid spurious spurn stoic
strident stymie subjugate subversive superfluous surmise surreptitious sycophant tacit tantamount temerity tenuous
tirade torpid transient trepidation truculent ubiquitous ubiquity unequivocal unscrupulous untenable usurp vacillate
vanguard venerable venerate veracity verbose vestige vex vicarious vilify vindicate virulent vitriolic vociferous
wane whimsical wistful zealous zenith`
  };

  const levels = {};
  for (const lv of ['B2', 'C1', 'C2']) {
    LISTS[lv].split(/\s+/).filter(Boolean).forEach(w => { if (!levels[w]) levels[w] = lv; });
  }

  // Phrases: "(a|b)" = alternatives. The first word may be inflected (play -> plays/played/playing).
  const PHRASES = `a growing body of evidence; a double-edged sword; a far cry from; a matter of urgency; a vicious (circle|cycle);
a wide (array|range|spectrum) of; a case in point; a significant proportion of; a host of; a myriad of; a plethora of;
across the board; adverse effects; all things considered; as a direct result of; as opposed to; at the expense of;
at the forefront of; at the heart of; at odds with; bear in mind; bear the brunt of; beyond the scope of;
bridge the gap; bring to light; by and large; by the same token; by no means; call into question; come under fire;
come to terms with; conventional wisdom; contrary to popular belief; cutting-edge; draw (a|the) conclusion;
draw attention to; draw on; due in part to; ease the burden; exert pressure on; fall short of; far-reaching;
first and foremost; for the foreseeable future; gain momentum; give rise to; go hand in hand; hold accountable;
in a nutshell; in accordance with; in conjunction with; in contrast to; in light of; in lieu of; in pursuit of;
in the long run; in the wake of; in terms of; in the face of; in the light of; in tandem with; in retrospect;
it is widely (believed|acknowledged|accepted) that; it could be argued that; it is worth noting that; lay the groundwork;
lead to a decline in; long-term consequences; make a concerted effort; meet the demand; mitigate the risk;
more often than not; needless to say; nip in the bud; not to mention; on the grounds that; on the verge of;
on a large scale; pave the way for; play a (key|crucial|vital|pivotal|significant|major|central) role;
pose a (threat|risk|challenge); prior to; public discourse; raise awareness; reach a consensus; root cause;
serve as a catalyst; shed light on; take into account; take into consideration; take precedence over;
the bottom line; the tip of the iceberg; the status quo; to a (large|great|certain) extent; to the detriment of;
tip the balance; turn a blind eye to; under no circumstances; under scrutiny; vested interest; with regard to;
with respect to; widen the gap; wreak havoc; a point of contention; an integral part of; a paradigm shift;
a salient feature; a sharp (rise|decline|increase|decrease) in; a steady (rise|decline|increase|decrease) in;
a staggering number of; account for; adhere to; allude to; comply with; capitalise on; contend with; cope with;
cater to; dwell on; embark on; hinge on; impinge on; lag behind; opt for; refrain from; stem from; strive for;
yield results; conducive to; detrimental to; susceptible to; vulnerable to; prone to; in essence; in effect;
in the interim; inextricably linked; strike a balance; hit the headlines; spark a debate; fuel speculation;
amid growing concerns; sound the alarm; on the brink of; behind closed doors; the lion's share; a turning point;
a stark contrast; a sweeping reform; a landmark ruling; to put it simply; to sum up; on balance; it follows that;
as a corollary; by virtue of; for all intents and purposes; in the absence of; in the event of; notwithstanding the fact`
    .split(';').map(s => s.trim().replace(/\s+/g, ' ')).filter(Boolean);

  // Writer check: weak, wordy or overused expressions with a tip.
  const WEAK = [
    ['very', 'Weak intensifier — use a stronger word (very big → enormous).'],
    ['really', 'Filler — cut it or use a precise word.'],
    ['just', 'Often filler — remove if the sentence works without it.'],
    ['actually', 'Usually unnecessary.'],
    ['basically', 'Filler — remove.'],
    ['literally', 'Often misused — remove unless meant literally.'],
    ['totally', 'Weak intensifier.'],
    ['extremely', 'Overused intensifier — choose a stronger adjective.'],
    ['quite', 'Vague — be specific.'],
    ['things', 'Vague — name the specific things.'],
    ['thing', 'Vague — name the specific thing.'],
    ['stuff', 'Informal and vague.'],
    ['a lot of', 'Informal — use many, much, numerous, a great deal of.'],
    ['lots of', 'Informal — use many, numerous, a large number of.'],
    ['kind of', 'Hedging filler — remove or be precise.'],
    ['sort of', 'Hedging filler — remove or be precise.'],
    ['in order to', 'Wordy — usually just "to".'],
    ['due to the fact that', 'Wordy — use "because".'],
    ['at this point in time', 'Wordy — use "now".'],
    ['in the event that', 'Wordy — use "if".'],
    ['the fact that', 'Often wordy — rephrase.'],
    ['it goes without saying', 'Cliché — if it goes without saying, cut it.'],
    ['at the end of the day', 'Cliché — use "ultimately".'],
    ['think outside the box', 'Cliché.'],
    ['low-hanging fruit', 'Cliché.'],
    ['game changer', 'Cliché — say what actually changed.'],
    ['each and every', 'Redundant — use "each" or "every".'],
    ['in today\'s world', 'IELTS cliché — be specific about time.'],
    ['in this day and age', 'Cliché — use "today" or "now".'],
    ['since the dawn of time', 'Cliché.'],
    ['nowadays', 'Overused in essays — consider "currently" or "in recent years".'],
    ['good', 'Vague — try beneficial, effective, favourable.'],
    ['bad', 'Vague — try harmful, detrimental, poor.'],
    ['nice', 'Vague — be specific.'],
    ['got', 'Informal — try received, obtained, became.'],
    ['absolutely essential', 'Redundant — "essential" is enough.'],
    ['past history', 'Redundant — "history".'],
    ['end result', 'Redundant — "result".'],
    ['future plans', 'Redundant — "plans".']
  ];

  const STOP = new Set('a an the of to in on at by for with from as and or not it is be'.split(' '));

  // Simple lemmatiser: returns candidate base forms for an inflected word.
  function candidates(w) {
    const out = [w];
    const add = s => { if (s && s.length > 2) out.push(s); };
    if (w.endsWith('ies') || w.endsWith('ied')) add(w.slice(0, -3) + 'y');
    if (w.endsWith('es')) add(w.slice(0, -2));
    if (w.endsWith('s')) add(w.slice(0, -1));
    if (w.endsWith('ed')) { add(w.slice(0, -2)); add(w.slice(0, -1)); }
    if (w.endsWith('ing')) { add(w.slice(0, -3)); add(w.slice(0, -3) + 'e'); }
    if (w.endsWith('ly')) { add(w.slice(0, -2)); if (w.endsWith('ily')) add(w.slice(0, -3) + 'y'); if (w.endsWith('ally')) add(w.slice(0, -4)); }
    // doubled consonant: committed -> commit
    out.slice(1).forEach(b => { if (/([bcdfgklmnprstvz])\1$/.test(b)) add(b.slice(0, -1)); });
    // British / American spelling
    out.slice().forEach(b => {
      if (/ize/.test(b)) add(b.replace(/ize/, 'ise'));
      if (/ise/.test(b)) add(b.replace(/ise/, 'ize'));
      if (/yze/.test(b)) add(b.replace(/yze/, 'yse'));
      if (/our$/.test(b)) add(b.replace(/our$/, 'or'));
      if (/or$/.test(b)) add(b.replace(/or$/, 'our'));
    });
    return out;
  }

  function lookup(word) {
    const w = word.toLowerCase();
    for (const c of candidates(w)) if (levels[c]) return { head: c, level: levels[c] };
    return null;
  }

  function phraseSource(p) {
    return p.split(' ').map((tok, i) => {
      const g = tok.match(/^\((.+)\)$/);
      let src = g ? '(?:' + g[1].split('|').map(esc).join('|') + ')' : esc(tok);
      if (i === 0 && !g && tok.length > 3 && !STOP.has(tok)) src += '(?:s|es|ed|d|ing)?';
      return src;
    }).join('[\\s\\u00A0]+').replace(/\\-/g, '[-\\s]?');
  }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/-/g, '\\-'); }

  const phraseRegex = new RegExp('\\b(?:' + PHRASES.map(phraseSource).join('|') + ')\\b', 'gi');
  const weakSource = w => esc(w).replace(/\\-/g, '[-\\s]?').replace(/'/g, "['’]").replace(/ /g, '[\\s\\u00A0]+');
  const weakRegex = new RegExp('\\b(?:' + WEAK.map(w => weakSource(w[0])).join('|') + ')\\b', 'gi');
  const weakKey = s => s.toLowerCase().replace(/[\s\u00A0]+/g, ' ').replace(/’/g, "'");
  const weakTips = Object.fromEntries(WEAK.map(w => [w[0], w[1]]));

  const phraseHead = str => str.toLowerCase().replace(/\s+/g, ' ');

  return { levels, PHRASES, WEAK, lookup, phraseRegex, weakRegex, weakTips, weakKey, phraseHead, count: Object.keys(levels).length };
})();
