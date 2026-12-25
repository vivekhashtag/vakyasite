/* Narration decoder: written rules only. No model, and nothing here talks to a server. */
(function (root) {
  var MODE = /^(BY |TO )?(UPI|NEFT|IMPS|RTGS|ACH|NACH|ECS|CHQ|CHEQUE|CLG|CASH|TRF|TRANSFER|ATM|POS|INFT|MMT|BIL)( ?(CR|DR|D|C|PAID|DEP|DEPOSIT|WDL|INWARD|OUTWARD))?$/;
  var MONTH = /^(JAN(UARY)?|FEB(RUARY)?|MAR(CH)?|APR(IL)?|MAY|JUNE?|JULY?|AUG(UST)?|SEP(T|TEMBER)?|OCT(OBER)?|NOV(EMBER)?|DEC(EMBER)?)[ '\-]?(\d{4}|\d{2})?$/;
  var DATE = /^\d{1,2}[\-\/.]\d{1,2}[\-\/.]\d{2,4}$/;
  var PURPOSE = /GSTPMT|\b(GST|TDS|TCS|PF|EPFO?|ESIC?|TAX|CHALLAN|SALARY|SAL|WAGES|RENT|EMI|LOAN|INTEREST|INT|INSURANCE|PREMIUM|ELECTRICITY|PAYMENT|PMT|REFUND|CHARGES|CHGS|FEES?|BILL|REPAIRS?|SUPPLIES|PURCHASE|ADVANCE|INVOICE|FUEL|COMMISSION|DIVIDEND)\b/;
  var FIRM = /\b(TRADERS|TRADING|ENTERPRISES?|INDUSTRIES|STORES?|STATIONERS|TEXTILES|ELECTRO(NICS)?|AGENC(Y|IES)|LTD|LIMITED|PVT|LLP|AND CO|& CO|SONS|BROS|SERVICES|SOLUTIONS|FINANCE)\b/;
  var LABEL = { mode: 'How it moved', ref: 'Reference', party: 'Party', upi: 'UPI ID', ifsc: 'Bank branch code', purpose: 'Purpose', period: 'Period', account: 'Account', unread: 'Not read' };

  /* the four lines of the sample client's statement, with what is on file for each */
  var FILE = {
    'ACH/GSTPMT/MAR26': ['proved', 'Matched to the GST challan for March'],
    'NEFT/ARUNA/MS042': ['proved', 'Matched to sales invoice MS-042, ₹23,600'],
    'IMPS/RAJ ELECTRO': ['held', 'No document for RAJ ELECTRO, ₹4,800'],
    'TRF/OWN A/C 7702': ['proved', "Transfer to the firm's own deposit, ending 7702"]
  };

  function split(line) {
    var t = line
      .replace(/\b\d{1,2}[\-\/.]\d{1,2}[\-\/.]\d{2,4}\b/g, function (d) { return d.replace(/-/g, '\u0001').replace(/\//g, '\u0002'); })
      .replace(/\b(A)\/(C)\b/gi, '$1\u0002$2')
      .replace(/([A-Za-z0-9._]+)-(\d{1,3}@)/g, '$1\u0001$2');
    var cut = /^[A-Za-z ]{2,14}-/.test(t) ? /[\/|*:\-]/ : /[\/|*:]| - /;
    return t.split(cut).map(function (p) { return p.replace(/\u0001/g, '-').replace(/\u0002/g, '/').replace(/\s+/g, ' ').trim(); }).filter(Boolean);
  }

  function kindOf(text, seen) {
    var u = text.toUpperCase();
    if (MODE.test(u)) return ['mode', /^ATM|CASH/.test(u) ? 'Cash' : LABEL.mode];
    if (u === 'CR') return ['mode', 'Money in'];
    if (u === 'DR') return ['mode', 'Money out'];
    if (/^[\w.\-]+@[\w.\-]+$/.test(text)) return ['upi', LABEL.upi];
    if (/^[A-Z]{4}0[A-Z0-9]{6}$/.test(u)) return ['ifsc', LABEL.ifsc];
    if (DATE.test(u)) return ['period', 'Date'];
    if (MONTH.test(u)) return ['period', LABEL.period];
    if (/\bA\/C\b|\bOWN\b|X{2,}\d{3,}/.test(u)) return ['account', /\bOWN\b/.test(u) ? 'Own account' : LABEL.account];
    if (/^[A-Z]{0,6}\d{6,}[A-Z0-9]*$/.test(u) || /^[A-Z]{1,6}\d{3,}$/.test(u)) return ['ref', LABEL.ref];
    if (/[<>={}"\\]/.test(u)) return ['unread', LABEL.unread];
    if (PURPOSE.test(u) && !FIRM.test(u)) return ['purpose', LABEL.purpose];
    if (/[A-Z]{3,}/.test(u)) {
      if (!seen.party) return ['party', LABEL.party];
      if (/^[A-Z]{4}$/.test(u)) return ['ifsc', 'Bank code'];
      return ['unread', 'Second name, not used'];
    }
    return ['unread', LABEL.unread];
  }

  function judge(parts, key) {
    if (FILE[key]) return { status: FILE[key][0], reason: FILE[key][1] };
    var by = {}; parts.forEach(function (p) { if (!by[p.kind]) by[p.kind] = p.text; });
    var why = (by.purpose || '').toUpperCase(), held = function (r) { return { status: 'held', reason: r }; };
    if (!parts.some(function (p) { return p.kind !== 'unread'; })) return { status: 'unread', reason: 'Not read: this line would go to the CA' };
    if (/EMI|LOAN/.test(why)) return held("Loan EMI: the lender's schedule is needed to split principal and interest");
    if (/GST|TDS|TCS|\bPF\b|EPF|ESI|TAX|CHALLAN/.test(why)) return held('Tax payment: the challan is needed');
    if (/SAL|WAGES/.test(why)) return held('Salary: the pay register is needed');
    if (by.party) return held('No document yet for ' + by.party);
    if (parts.some(function (p) { return p.label === 'Cash'; })) return held('Cash withdrawn or deposited: the CA decides what it was for');
    if (by.account) return held("Own transfer: the other account's statement is needed");
    if (by.upi) return held('No document yet for ' + by.upi);
    return held('No party named on this line, so a person has to say who it was');
  }

  root.vakyaDecode = function (text) {
    var line = String(text == null ? '' : text).slice(0, 300), seen = {};
    var parts = split(line).map(function (t) {
      var k = kindOf(t, seen); seen[k[0]] = true;
      return { text: t, kind: k[0], label: k[1] };
    });
    if (!parts.length) return { parts: [], verdict: { status: 'unread', reason: 'Paste one line from a bank statement' } };
    return { parts: parts, verdict: judge(parts, parts.map(function (p) { return p.text.toUpperCase(); }).join('/')) };
  };
})(typeof window !== 'undefined' ? window : this);
