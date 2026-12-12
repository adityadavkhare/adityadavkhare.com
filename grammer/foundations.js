'use strict';

const levelZero = {group: 'Start here', title: 'Level 0 · How a sentence works'};

const nounRules = {
  job: ['Find the naming word', 'A noun names a person, place, thing or idea. Read the whole sentence to find the job a word is doing. In “We missed the <b>train</b>”, train names a vehicle. In “We <b>train</b> on Sundays”, train describes an action. In “The <b>delay</b> upset Ravi”, even an event has a name.'],
  names: ['General names and particular names', 'A <b>common noun</b> gives a general name, such as city, river or student. A <b>proper noun</b> names a particular one and takes a capital letter, as in Pune, the Ganga or Tara. In “Our college opens on Monday”, Monday names a particular day of the week. College is a general name here.'],
  kinds: ['Groups, ideas and materials', 'A <b>collective noun</b> names a group as a unit, such as a team, family or committee. An <b>abstract noun</b> names an idea, feeling or quality, such as relief, trust or patience. A <b>material noun</b> names a substance, such as cotton, copper or wood. These labels answer different questions. Copper is both a material and something you can touch.'],
  count: ['Count items or name the unit', 'You can count a ticket, two tickets and several tickets. English treats <b>advice, equipment and luggage</b> as amounts. Count a piece of advice, two items of equipment or three bags. Meaning matters. “We ran out of paper” means material. “I submitted two papers” means two pieces of written work.'],
  plural: ['Build a plural', 'Singular means one. Plural means more than one. Usually add <b>-s</b> (ticket → tickets). Add <b>-es</b> after sounds like those at the ends of buses, boxes, watches and dishes. After a consonant plus <b>y</b>, change y to ies (city → cities). After a vowel plus y, keep the y (key → keys).'],
  irregular: ['Check unusual plurals', 'Learn changing forms in pairs: child → children, tooth → teeth, criterion → criteria. Some stay the same: one aircraft, two aircraft. Endings vary: leaf → leaves but roof → roofs, and potato → potatoes but photo → photos. In a compound such as sister-in-law, make the main word plural: two sisters-in-law.'],
  owner: ['Find the owner before adding the apostrophe', 'First write the owner: one student, several students, or several children. Then show the connection: one <b>student’s</b> desk, two <b>students’</b> desks, the <b>children’s</b> desks. A plural that already ends in s takes only the apostrophe. An ordinary plural such as “three desks” needs no apostrophe.'],
  head: ['Find the noun that controls the verb', 'The main naming word in the subject determines the verb form. In “The <b>box</b> of cables is missing”, there is one box. In “The <b>cables</b> in the box are missing”, there are several cables. In “Two <b>pieces</b> of equipment are missing”, you are counting pieces. Read past the extra detail to find what is actually missing.']
};

// Each option carries its own feedback so a second attempt can address a different misconception.
const nounDrill = [
  {id:'platform', rule:'job', prompt:'“The empty platform shook briefly.” Which word names the place?', key:1, options:[
    ['empty','Empty describes the platform. It tells us what the place was like.'],
    ['platform','Platform names the place where passengers wait.'],
    ['briefly','Briefly tells us how long the shaking lasted.']]},
  {id:'calendar', rule:'names', prompt:'Which sentence uses capitals correctly in the middle of a sentence?', key:2, options:[
    ['Our College reopens on monday.','College is a general name here. Monday is the name that needs a capital.'],
    ['Our college reopens on monday.','The name of a day takes a capital wherever it appears.'],
    ['Our college reopens on Monday.','College names a type of institution. Monday names a particular day of the week.']]},
  {id:'relief', rule:'kinds', prompt:'“Relief spread through the crowd when the gates opened.” Which noun names a feeling?', key:0, options:[
    ['Relief','Relief names the feeling people experienced when the wait ended.'],
    ['crowd','Crowd names the people together as a group.'],
    ['gates','Gates names the physical objects that opened.']]},
  {id:'keys', rule:'plural', prompt:'The caretaker found two ___ and three ___ after class.', key:1, options:[
    ['keies / boxes','In key, a vowel comes before y, so keep the y and add s.'],
    ['keys / boxes','Key takes s. The final sound of box needs es.'],
    ['keys / boxs','Listen to the extra syllable in boxes. Write es after x.']]},
  {id:'material', rule:'kinds', prompt:'“The crew wound copper around the motor.” Which word tells you what the winding was made of?', key:2, options:[
    ['crew','Crew names the people working together.'],
    ['motor','Motor names the machine the crew worked on.'],
    ['copper','Copper names the material used for the winding.']]},
  {id:'advice', rule:'count', prompt:'A friend suggested two ways to reach campus. Which message preserves that number?', key:0, options:[
    ['Thanks for the two pieces of advice.','Pieces gives you a unit to count. Advice keeps its usual form.'],
    ['Thanks for the two advices.','Advice takes no plural ending in this use. Count suggestions or pieces of advice.'],
    ['Thanks for the much advice.','Much describes an amount and loses the information that there were two suggestions.']]},
  {id:'record', rule:'job', prompt:'In which sentence does “record” name something you could consult later?', key:2, options:[
    ['Please record the meter reading.','Here record tells someone what to do with the reading.'],
    ['We record the temperature daily.','Here record tells us the action the observers perform.'],
    ['The lab keeps a record of each reading.','A record names the written or stored account. Keeps tells us the action.']]},
  {id:'children', rule:'owner', prompt:'Several children share one reading room. Choose the sign for their room.', key:1, options:[
    ['Childrens’ reading room','Children is already plural. Adding s before the apostrophe creates childrens.'],
    ['Children’s reading room','Children is plural and ends in n, so add apostrophe plus s.'],
    ['Child’s reading room','Child’s points to one child. The room belongs to several.']]},
  {id:'criteria', rule:'irregular', prompt:'The panel published three selection ___. Only one ___ concerns work experience.', key:0, options:[
    ['criteria / criterion','Three requires the plural criteria. One requires the singular criterion.'],
    ['criterion / criteria','The two forms are reversed. Criterion names a single standard.'],
    ['criterias / criterion','Criteria is already plural. It needs no extra s.']]},
  {id:'owners', rule:'owner', prompt:'Asha and Dev are two separate applicants. Both forms have arrived. Which sentence gets the ownership right?', key:2, options:[
    ['Both applicant’s forms have arrived.','Applicant’s makes the owner singular. The forms here come from two applicants.'],
    ['Both applicants forms have arrived.','Applicants is an ordinary plural. Add the apostrophe after s to show whose forms arrived.'],
    ['Both applicants’ forms have arrived.','First write the plural owners, applicants. Then put the apostrophe after the s.']]},
  {id:'paper', rule:'count', prompt:'“We ordered paper for the printer and submitted two papers to the conference.” Why do the forms differ?', key:1, options:[
    ['An order always requires a singular noun.','You can order three notebooks. The meaning of paper determines whether you count it.'],
    ['The first means a material. The second means individual written works.','Printer paper is an amount of material. Each conference paper is a separate work.'],
    ['Paper takes a plural only after a number.','“The papers were accepted” also works. The countable meaning allows the plural.']]},
  {id:'equipment', rule:'head', prompt:'“The list of items in the two equipment bags ___ missing, although both bags ___ here.” Choose both verbs.', key:0, options:[
    ['is / are','The list is missing. Both bags are here. Items and bags inside the first subject merely describe the list.'],
    ['are / are','The first verb belongs to list. The nearby plural bags belongs to the description of the list.'],
    ['is / is','The first verb matches list, but both bags requires the plural verb are.']]}
];

function lessonFooter() {
  const i = state.chapter;
  return '<div class="chapter-end"><div class="buttons">' +
    button(state.seen[i] ? '✓ Marked read' : 'Mark as read', 'mark', 'btn ghost') +
    button('Next · ' + chapters[i+1].title + ' →', 'next') + '</div></div>';
}

function foundationsLesson() {
  read.innerHTML = `<div class="ey">Start here · Level 0</div><h1>How a sentence works</h1>
    <p class="lede">A sentence puts words together to give someone a complete message.</p>
    <div class="worked"><div class="ey">Read it aloud</div><p class="sample">My phone rang during class.</p>
    <p>Five words tell you what rang and when it happened.</p></div>
    <h2 class="section">From a word to a sentence</h2>
    <div class="row"><strong>Word</strong><p>A word carries meaning. <b>Phone</b> names a thing. <b>My</b> tells you whose it is. Both are words.</p></div>
    <div class="row"><strong>Sentence</strong><p><b>My phone</b> names something and leaves you waiting. <b>My phone rang</b> gives you a complete message. Adding “during class” tells you when.</p></div>
    <h2 class="section">Find the two parts</h2>
    <div class="row"><strong>Subject</strong><p>The subject tells you who or what the sentence says something about. Ask “What rang?” The whole answer is <b>my phone</b>.</p></div>
    <div class="row"><strong>Predicate</strong><p>The predicate tells you what the subject does or is like. Here it is <b>rang during class</b>. The word <b>rang</b> is the verb, the word that gives the action.</p></div>
    <div class="worked"><div class="ey">Try a description</div><p class="sample">The last train was late.</p><p><b>The last train</b> is the subject. <b>Was late</b> is the predicate. A verb can describe a state, as <b>was</b> does here.</p></div>
    <div class="memory"><h3>What about “Wait here”?</h3><p>An instruction can be a whole sentence too. The listener understands the subject as <b>you</b>.</p></div>
    <div class="exercise"><div class="ey">Check yourself</div><h3>“After lunch, the students in Room 4 left.” Who left?</h3>
    <details><summary>Check the subject</summary><p><b>The students in Room 4</b> is the whole subject. “After lunch” gives the time. The subject can come after a time phrase.</p></details></div>
    <div class="exercise"><h3>Which message stands alone: “Because the bus stopped” or “The bus stopped”?</h3><details><summary>Check the sentence</summary><p><b>The bus stopped</b> stands alone. “Because the bus stopped” gives a reason and leaves the reader waiting for the result. Complete it with “Because the bus stopped, we walked home.”</p></details></div>` + lessonFooter();
}

function nounLesson() {
  const rules = Object.entries(nounRules).map(([id,[title,body]]) =>
    '<div class="row" id="noun-rule-'+id+'" tabindex="-1"><strong>'+title+'</strong><p>'+body+'</p></div>').join('');
  const lab = chapters[1].lab;
  const wordLab = '<div class="exercise"><div class="ey">Explore the words</div><h3>'+chapters[1].example+'</h3><div class="taps">'+
    lab.map(([label],i)=>button(label,'word:'+i,'chip '+(word===i?'sel':''),'aria-pressed="'+(word===i)+'"')).join('')+
    '</div><p id="wordnote" aria-live="polite">'+lab[word][1]+'</p></div>';
  read.innerHTML = `<div class="ey">Words and their jobs · Chapter 1</div><h1>What is a noun?</h1>
    <p class="lede">A noun is a word that names a person, place, thing or idea.</p>
    <p>Finding that name helps you choose between “one ticket” and “two tickets”, decide whose ticket it is, and work out which word goes with “is” or “are”.</p>
    <div class="worked"><div class="ey">Read the bold naming words</div>
    <p>My <b>sister</b> called from <b>Pune</b>.<br>The <b>team</b> shared a <b>taxi</b>.<br>
    <b>Patience</b> helped during the <b>delay</b>.<br>We wrapped the <b>glass</b> in <b>cotton</b>.</p>
    <p>In the first sentence, <i>called</i> tells what the sister did. In the last, <i>in</i> links the wrapping material to the action. Neither word names anything in its sentence.</p></div>
    ` + wordLab + button('Try the 12 questions ↓','noun-practice','btn ghost') + `
    <h2 class="section">The rules</h2>` + rules +
    `<div class="fix"><h3>A common mistake</h3><p><strong>Incorrect</strong> &nbsp; The equipment for both labs have arrived.</p><p><strong>Correct</strong> &nbsp; The equipment for both labs has arrived.</p>
    <p>“For both labs” tells you where the equipment will go. The delivery is equipment, an amount. Compare “The two boxes of equipment have arrived”, where you are counting boxes.</p></div>
    <h2 class="section" id="noun-practice" tabindex="-1">Noun practice</h2><p>Choose one answer per question. You can revisit a missed question in <b>My mistakes</b>.</p>
    <p class="small" id="noun-score"></p>` +
    nounDrill.map((q,i) => (i%4 === 0 ? '<h3 class="section">'+['Easy · Find it','Medium · Use it','Hard · Explain the choice'][i/4]+'</h3>' : '') + nounQuestion(q)).join('') +
    '<div class="source"><h3>Using this in an exam</h3><p>For a sentence-completion or error-spotting question, find the noun that controls the blank. In “The condition of the seats ___ improved”, cover “of the seats”. The condition <b>has</b> improved. The closest noun can lead you to the wrong answer.</p></div>' + lessonFooter();
  updateNounScore();
}

function missedNouns() {
  return nounDrill.filter(q => state.nouns[q.id] !== undefined && state.nouns[q.id] !== q.key);
}

const retriedNouns = new Set();
let ruleReturn = null;

function nounQuestion(q, review = false) {
  const i = nounDrill.indexOf(q);
  const choice = state.nouns[q.id];
  const answered = choice !== undefined;
  const locked = review ? choice === q.key : answered;
  const choices = q.options.map(([label], j) => button(label, 'noun-answer:'+q.id+'.'+j,
    'answer' + (locked && j===q.key ? ' right' : answered && j===choice && choice!==q.key ? ' wrong' : ''), locked ? 'disabled' : '')).join('');
  let feedback = '';
  if (answered) {
    const right = choice === q.key;
    feedback = '<div class="result" role="status"><strong>'+(right ? 'Correct. ' : 'Your choice · ')+
      '</strong>'+q.options[choice][1]+
      (right ? '' : (review ? '' : '<p><b>Correct answer</b> · '+q.options[q.key][0]+'</p>')+
      '<p>'+button('Review rule · '+nounRules[q.rule][0], 'noun-rule:'+q.id, 'btn ghost')+'</p>')+'</div>';
  }
  return '<section class="qset" id="noun-q-'+q.id+'" tabindex="-1"><div class="ey">Nouns · '+['Easy','Medium','Hard'][Math.floor(i/4)]+' · '+(i+1)+' of 12</div><h3>'+q.prompt+'</h3>'+choices+feedback+'</section>';
}

function updateNounScore() {
  const score = document.getElementById('noun-score');
  if (score) score.textContent = nounDrill.filter(q => state.nouns[q.id] !== undefined).length +
    ' / 12 answered · '+nounDrill.filter(q => state.nouns[q.id] === q.key).length+' currently correct';
}

function focusSection(id) {
  const section = document.getElementById(id);
  if (section) { section.focus({preventScroll:true}); section.scrollIntoView({block:'start'}); }
}

function openRule(chapter, anchor, question) {
  ruleReturn = {mode, question};
  go(chapter);
  const target = document.getElementById(anchor);
  target.insertAdjacentHTML('beforeend','<div>'+button('← Return to question','return-question','btn ghost')+'</div>');
  focusSection(anchor);
}

function handleFoundationAction(action, value) {
  if (action === 'noun-practice') {
    if (mode !== 'Textbook' || state.chapter !== 1) go(1);
    focusSection('noun-practice');
    return true;
  }
  if (action === 'return-question') {
    const back = ruleReturn;
    mode = back.mode;
    render();
    focusSection(back.question);
    return true;
  }
  if (action !== 'noun-rule' && action !== 'noun-answer') return false;
  const [id, option] = value.split('.');
  const q = nounDrill.find(entry => entry.id === id);
  const questionId = 'noun-q-'+id;
  if (action === 'noun-rule') {
    openRule(1,'noun-rule-'+q.rule,questionId);
  } else {
    state.nouns[id] = Number(option);
    const review = mode === 'My mistakes';
    if (review) retriedNouns.add(id);
    save();
    chrome();
    document.getElementById(questionId).outerHTML = nounQuestion(q,review);
    updateNounScore();
    document.getElementById(questionId).focus({preventScroll:true});
  }
  return true;
}
