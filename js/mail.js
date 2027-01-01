// A reader's report (js/report.js), sent straight to another player in the same game. It is asked for, and only goes after an OK there.

const ASK_AGAIN = 30000; // so nobody gets asked over and over
let reportFrom = '', // whose report I asked for
  lastAsked = 0;
const lineTo = id => (isHost ? guests.get(id) : id === 'host' ? hostConn : null);
const canAsk = id => !!players[id]?.mail && !!lineTo(id)?.open;
const closeMail = () => {
  $('rest').hidden = true;
  backToAsking();
};
function askReport(id) {
  reportFrom = id;
  lineTo(id)?.send({ ask: 'report' });
  toast(`📋 Now tap OK on the screen of ${players[id].name}.`);
}
// Something that is not a move in the game. Returns true if it was for here.
function gotMail(from, d) {
  if (d?.ask === 'report') {
    if (Date.now() - lastAsked > ASK_AGAIN) offerReport(from);
    return true;
  }
  if (typeof d?.report !== 'string') return false;
  if (from === reportFrom) showMail(players[from]?.name || 'your friend', d.report.slice(0, 2e5));
  reportFrom = ''; // one answer for each time it was asked for
  return true;
}
function offerReport(from, tries = 20) {
  if (!world || !players[from]) return;
  if (!$('rest').hidden) return tries && setTimeout(() => offerReport(from, tries - 1), 3000); // something else is open
  lastAsked = Date.now();
  const answer = report => () => {
    lineTo(from)?.send({ report });
    closeMail();
  };
  $('rest').replaceChildren(
    para(`📋 Send your reading report to ${players[from].name}?`),
    button('👍 OK', () => {
      save();
      answer(reportText(me.name))();
    }),
    button('Not now', answer('')),
  );
  $('rest').hidden = false;
}
function showMail(name, report) {
  if (!report) return toast(`${name} said not now.`);
  $('rest').replaceChildren(copyPanel(`📋 The report of ${name}`, report), button('Done', closeMail));
  $('rest').hidden = false;
}
