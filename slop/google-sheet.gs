/**
 * One email list for every page and reel: keeps the addresses in this Google Sheet and emails people their link.
 * The next line limits the script to this one spreadsheet, nothing else in your Drive.
 * @OnlyCurrentDoc
 */
var SITE = 'https://www.rounakneogy.dev'
var MOST = 3 // the most times one address is emailed for one page, so nobody can use it to pester someone

// What each page emails. A new page needs its own entry here; without one, its emails are saved but nothing is sent.
var PAGES = {
  '/slop/': {
    subject: 'The AI slop list, as promised',
    hello: 'You typed "slop" under my reel, so here is the list: 30 ways your website is telling people a robot made it.',
    button: 'Open the list',
    after: 'Open your website next to it and give yourself one point for every sign you find.'
  }
}

var HEAD = ['When', 'Email', 'Page', 'Reel', 'Location', 'IP address', 'Device', 'Status', 'Opened', 'Key', 'Times sent']
var EMAIL = 2, PAGE = 3, REEL = 4, LOCATION = 5, IP = 6, DEVICE = 7, STATUS = 8, OPENED = 9, KEY = 10, TIMES = 11

function doPost(e) {
  var data
  try { data = JSON.parse(e.postData.contents) || {} } catch (err) { return reply({ ok: false }) }
  if (data.key) return reply({ ok: confirm(String(data.key)) })
  if (data.website) return reply({ ok: true, sent: true }) // a hidden box only spam robots fill in: pretend it worked

  var email = String(data.email || '').trim().toLowerCase()
  if (email.length > 254 || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/.test(email)) return reply({ ok: false })
  var page = tidy(data.page, 80) || '/slop/', gift = PAGES.hasOwnProperty(page) ? PAGES[page] : null

  var key, times
  locked(function () { // one row for each address on each page
    var sheet = list(), row = find(EMAIL, email, page)
    if (!row) { sheet.appendRow([new Date(), safe(email), safe(page), '', '', '', '', gift ? 'Asked' : 'Saved', '', Utilities.getUuid(), 0]); row = sheet.getLastRow() }
    var reel = tidy(data.reel, 60), before = String(sheet.getRange(row, REEL).getValue())
    if (reel && before.split(', ').indexOf(reel) < 0 && before.length < 300) sheet.getRange(row, REEL).setValue(safe(before ? before + ', ' + reel : reel)) // keeps every reel that brought them
    var latest = [[LOCATION, data.location], [IP, data.ip], [DEVICE, data.device]] // from their latest visit
    latest.forEach(function (x) { var text = tidy(x[1], 120); if (text) sheet.getRange(row, x[0]).setValue(safe(text)) })
    key = sheet.getRange(row, KEY).getValue(); times = Number(sheet.getRange(row, TIMES).getValue()) || 0
    if (gift && times < MOST) sheet.getRange(row, TIMES).setValue(times + 1)
  })
  if (!gift) return reply({ ok: true, sent: false })
  if (times >= MOST) return reply({ ok: true, sent: true }) // it is in their inbox already

  var sent = false
  try { if (MailApp.getRemainingDailyQuota() > 0) { mail(email, gift, SITE + page + '?k=' + key); sent = true } } catch (err) { console.error(err) }
  locked(function () {
    var row = find(KEY, key); if (!row) return
    var sheet = list(), status = sheet.getRange(row, STATUS)
    if (status.getValue() !== 'Confirmed') status.setValue(sent ? 'Emailed' : times ? status.getValue() : 'Not emailed, saw it on the page')
    if (!sent) sheet.getRange(row, TIMES).setValue(times) // a failed try does not count
  })
  return reply({ ok: true, sent: sent }) // when nothing was sent, the page shows the list itself
}

function mail(to, gift, link) {
  var small = 'You got this because someone typed this address on my page. If it was not you, ignore this. If you want your details deleted, just reply and say so.'
  MailApp.sendEmail({
    to: to, name: 'Rounak', subject: gift.subject,
    body: ['Hi,', gift.hello, gift.button + ': ' + link, gift.after, 'Rounak', small].join('\n\n'),
    htmlBody: '<div style="font:17px/1.55 Georgia,serif;color:#2b2622;max-width:520px"><p>Hi,</p><p>' + gift.hello + '</p><p style="margin:26px 0"><a href="' + link + '" style="background:#c8322b;color:#ffffff;font-weight:bold;padding:14px 24px;text-decoration:none">' + gift.button + '</a></p><p>' + gift.after + '</p><p>Rounak</p><p style="font-size:14px;color:#6b635a">' + small + '</p></div>'
  })
}

function confirm(key) { // someone opened the link from their email, so the address is real
  if (!/^[0-9a-f-]{36}$/i.test(key)) return false
  var ok = false
  locked(function () {
    var row = find(KEY, key); if (!row) return
    ok = true; var sheet = list()
    if (sheet.getRange(row, STATUS).getValue() !== 'Confirmed') { sheet.getRange(row, STATUS).setValue('Confirmed'); sheet.getRange(row, OPENED).setValue(new Date()) }
  })
  return ok
}

// Open the web app link in a browser to see this message
function doGet() { return ContentService.createTextOutput('The email list is ready. Emails left to send today: ' + MailApp.getRemainingDailyQuota()) }

function list() {
  var book = SpreadsheetApp.getActiveSpreadsheet(), sheet = book.getSheetByName('Emails')
  if (sheet && sheet.getLastRow() && sheet.getLastColumn() < HEAD.length) { sheet.setName('Emails (old)'); sheet = null } // made by an earlier version of this script
  if (!sheet) { sheet = book.insertSheet('Emails', 0); sheet.appendRow(HEAD); sheet.setFrozenRows(1) }
  return sheet
}
function find(column, text, page) { // the row holding this text (on this page, when given), or 0
  var sheet = list(), last = sheet.getLastRow(); if (last < 2) return 0
  var values = sheet.getRange(2, 1, last - 1, HEAD.length).getValues()
  for (var i = 0; i < values.length; i++) if (String(values[i][column - 1]) === text && (!page || values[i][PAGE - 1] === page)) return i + 2
  return 0
}
function locked(work) { var lock = LockService.getScriptLock(); lock.waitLock(20000); try { work(); SpreadsheetApp.flush() } finally { lock.releaseLock() } } // people take turns
function tidy(text, most) { return String(text || '').replace(/[\x00-\x1f]+/g, ' ').trim().slice(0, most) }
function safe(text) { return /^[=+\-@\d]/.test(text) ? "'" + text : text } // such text would otherwise run as a formula, or turn into a date
function reply(answer) { return ContentService.createTextOutput(JSON.stringify(answer)).setMimeType(ContentService.MimeType.JSON) }
