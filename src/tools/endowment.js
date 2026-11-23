/* @tool Endowment Sizing Calculator
 * Sizes a permanent (perpetual) endowment from a draw rate, or a spend-down
 * fund paid out over a chosen number of years. Works from either side: the
 * program's annual cost (how big must the fund be?) or the gift (how much
 * support does it provide?). Draw rate and spend-down assumptions come from
 * config.endowment and can be changed by the donor. */
(function (GT) {
  var h = GT.h, ORG = GT.ORG, T = GT.T, money = GT.money, pct = GT.pct;

  GT.register('endowment', {
    title: 'Size an endowment',
    intro: 'An endowment turns one gift into support that lasts. Start with what a program costs each year, or with the gift you have in mind, and see how large a permanent endowment — or a fund spent over a set number of years — would need to be.',
    disclaimerExtra: 'These figures are illustrations, not projections. Investment returns vary, an endowment’s payout can shrink in down markets, and the actual draw follows {{org}}’s board-approved spending policy. This tool does not estimate a tax deduction; the other giving tools can help with that.',
    render: function (root) {
      var o = ORG(), cfg = o.endowment || { drawRate: 0.04, spendDownReturn: 0.04, costGrowth: 0.03 };
      var s = GT.state('endowment', { type: 'perpetual', solve: 'cost', cost: 50000, gift: 1000000, years: 10, draw: cfg.drawRate, ret: cfg.spendDownReturn, grow: cfg.costGrowth });
      this.getState = function () { return s; };
      var out = h('div.section');
      var ctl = {
        type: GT.radios({ stacked: true, aria: 'Kind of fund', value: s.type, options: [
          ['perpetual', '<b>Permanent endowment</b> — invested for good; a set share is paid out every year'],
          ['spenddown', '<b>Spend-down fund</b> — supports the program for a set number of years, then is fully used']
        ], onChange: function (v) { s.type = v; show(); calc(); } }),
        solve: GT.radios({ aria: 'Start from', value: s.solve, options: [
          ['cost', 'What the program costs each year'],
          ['gift', 'The gift I have in mind']
        ], onChange: function (v) { s.solve = v; show(); calc(); } }),
        cost: GT.moneyInput({ value: s.cost, onChange: function (v) { s.cost = v; calc(); } }),
        gift: GT.moneyInput({ value: s.gift, onChange: function (v) { s.gift = v; calc(); } }),
        years: GT.numberInput({ value: s.years, min: 1, max: 50, suffix: 'years', onChange: function (v) { s.years = v; calc(); } }),
        draw: GT.percentInput({ value: s.draw, min: 0.5, max: 10, step: 0.25, onChange: function (v) { s.draw = v; calc(); } }),
        ret: GT.percentInput({ value: s.ret, min: 0, max: 15, step: 0.25, onChange: function (v) { s.ret = v; calc(); } }),
        grow: GT.percentInput({ value: s.grow, min: 0, max: 10, step: 0.25, onChange: function (v) { s.grow = v; calc(); } })
      };
      GT.applyState(ctl, s);

      var costField = GT.field('Annual program cost', ctl.cost, 'What the program costs each year in today’s dollars — a scholarship, a lecture series, a staff position, a school field-trip fund.');
      var giftField = GT.field('Gift amount', ctl.gift, 'Cash, stock, a retirement account, or a gift in your will can all fund an endowment.');
      var yearChips = h('div.radios', [5, 10, 15, 20, 25].map(function (n) { return GT.button(n + ' years', function () { s.years = n; ctl.years.set(n); calc(); }, 'secondary'); }));
      var yearsField = h('div.field', [GT.field('How many years should it support the program?', ctl.years), yearChips]);
      var drawField = GT.field('Annual draw', ctl.draw, 'The share of the fund paid out each year. ' + pct(cfg.drawRate) + ' is the planning figure; the actual rate follows {{org}}’s spending policy.');
      var retField = GT.field('What the unspent balance earns', ctl.ret, 'A yearly average. Money needed soon is usually invested conservatively.');
      var growField = GT.field('How fast program costs rise', ctl.grow, 'Raises each year’s payout so the program keeps pace with rising costs. Use 0% for a flat amount.');

      GT.append(root, [
        h('div.grid.two', [GT.field('What kind of fund?', ctl.type), GT.field('Start from', ctl.solve)]),
        h('div.grid.two', [costField, giftField, yearsField]),
        GT.section('Assumptions you can change', h('div.grid', [drawField, retField, growField])),
        out
      ]);
      function vis(el, on) { el.style.display = on ? '' : 'none'; }
      function show() {
        var sd = s.type === 'spenddown';
        vis(costField, s.solve === 'cost'); vis(giftField, s.solve === 'gift');
        vis(yearsField, sd); vis(drawField, !sd); vis(retField, sd); vis(growField, sd);
      }

      function calc() {
        GT.clear(out);
        var sd = s.type === 'spenddown', byCost = s.solve === 'cost';
        var d = Math.max(0.005, s.draw || 0), N = GT.clamp(Math.round(s.years || 1), 1, 50), r = s.ret || 0, g = s.grow || 0;
        var F = GT.spendDownFactor(N, r, g);
        var base = byCost ? Math.max(0, s.cost) : Math.max(0, s.gift);
        if (!base) { GT.append(out, GT.callout('info', '<p>Enter ' + (byCost ? 'the program’s annual cost' : 'a gift amount') + ' to see the results.</p>')); return; }

        // Both ways, so the comparison is always available
        var permGift = byCost ? base / d : base, permPay = permGift * d;
        var sdGift = byCost ? base * F : base, sdRows = GT.spendDownSchedule(sdGift, N, r, g);
        var sdFirst = sdRows[0].payout, sdLast = sdRows[N - 1].payout;
        var sdTotal = sdRows.reduce(function (a, x) { return a + x.payout; }, 0);
        var growthNote = g > 0 ? ', rising ' + pct(g) + ' a year,' : '';

        var main;
        if (!sd) {
          main = byCost ? [
            GT.stat('Endowment needed', money(permGift), 'At a ' + pct(d) + ' draw, this pays about ' + money(permPay) + ' a year.', 'highlight'),
            GT.stat('Annual support', money(permPay), 'Every year the fund is invested.', 'good'),
            GT.stat('Support over 25 years', money(permPay * 25), 'At the first-year payout. Growth in the fund could raise it.', 'muted')
          ] : [
            GT.stat('Annual support', money(permPay), 'A ' + pct(d) + ' draw on a ' + money(permGift) + ' endowment — about ' + money(permPay / 12) + ' a month.', 'highlight'),
            GT.stat('Support over 25 years', money(permPay * 25), 'At the first-year payout. Growth in the fund could raise it.', 'good'),
            GT.stat('Stays invested', money(permGift), 'The gift itself is never spent.', 'muted')
          ];
        } else {
          main = byCost ? [
            GT.stat('Fund needed', money(sdGift), 'Pays ' + money(base) + ' in year one' + growthNote + ' for ' + N + (N === 1 ? ' year.' : ' years.'), 'highlight'),
            GT.stat('Total paid to the program', money(sdTotal), N > 1 ? 'Year ' + N + ' payout: ' + money(sdLast) + '.' : null, 'good'),
            GT.stat('With no earnings and flat costs', money(base * N), 'Simply ' + money(base) + ' × ' + N + '.', 'muted')
          ] : [
            GT.stat('First-year support', money(sdFirst), (g > 0 ? 'Rising ' + pct(g) + ' a year to ' + money(sdLast) + ' in year ' + N + '.' : 'The same each year for ' + N + (N === 1 ? ' year.' : ' years.')), 'highlight'),
            GT.stat('Total paid to the program', money(sdTotal), sdTotal > base ? 'Includes about ' + money(sdTotal - base) + ' of investment earnings.' : null, 'good'),
            GT.stat('How long it lasts', N + (N === 1 ? ' year' : ' years'), 'The fund reaches zero with the last payout.', 'muted')
          ];
        }

        var explain = !sd
          ? '<p><b>How a permanent endowment works.</b> The gift stays invested and ' + pct(d) + ' is paid out each year — so every ' + money(1000) + ' a year of support takes about ' + money(1000 / d) + ' of endowment. Keeping the draw modest leaves room for the fund to grow, so its support can keep pace with rising costs over time. That growth isn’t guaranteed: in down markets the payout can shrink.</p>'
          : '<p><b>How a spend-down fund works.</b> The first payout is made right away; the rest stays invested at ' + pct(r) + ' a year and is paid out' + (g > 0 ? ' in amounts rising ' + pct(g) + ' a year' : '') + ' until the fund reaches zero after year ' + N + '. If returns come in lower than assumed, the money runs out sooner or the later payouts shrink.</p>';

        var schedule = null;
        if (sd) {
          schedule = h('details.schedule', [h('summary', 'Year-by-year schedule'), h('div.tablewrap', [h('table.table', [
            h('thead', [h('tr', [h('th', 'Year'), h('th.num', 'Starting balance'), h('th.num', 'Paid to the program'), h('th.num', 'Earnings'), h('th.num', 'Ending balance')])]),
            h('tbody', sdRows.map(function (x) {
              return h('tr', [h('td', String(x.year)), h('td.num', money(x.start)), h('td.num', money(x.payout)), h('td.num', money(x.earnings)), h('td.num', money(x.end))]);
            }))
          ])])]);
        }

        var cmpTitle = byCost ? 'Gift needed for ' + money(base) + ' a year' : 'Yearly support from a ' + money(base) + ' gift';
        var cmp = GT.section('Permanent or spend-down?', [
          h('p.help', cmpTitle + (byCost ? '' : ' (first year)') + ':'),
          GT.bars(byCost ? [
            { label: 'Permanent, ' + pct(d) + ' draw', value: permGift, tone: sd ? 'muted' : 'highlight' },
            { label: 'Spend-down, ' + N + ' yrs', value: sdGift, tone: sd ? 'highlight' : 'muted' }
          ] : [
            { label: 'Permanent, ' + pct(d) + ' draw', value: permPay, tone: sd ? 'muted' : 'highlight' },
            { label: 'Spend-down, ' + N + ' yrs', value: sdFirst, tone: sd ? 'highlight' : 'muted' }
          ]),
          h('p.help', { html: byCost
            ? 'A spend-down fund needs a smaller gift and puts all of it to work within ' + N + (N === 1 ? ' year' : ' years') + '. A permanent endowment asks for more up front but never runs out.'
            : 'A spend-down fund pays more each year and puts the full gift to work within ' + N + (N === 1 ? ' year' : ' years') + '. At ' + money(permPay) + ' a year, a permanent endowment pays out the same ' + money(sdTotal) + ' in about ' + Math.ceil(sdTotal / permPay) + ' years — and keeps going.' })
        ]);

        var nd = null;
        if (o.features && o.features.ndCredit && T().ndCredit) {
          var ndRate = pct(T().ndCredit.rate, 0), fund = o.ndEndowment && o.ndEndowment.fundName;
          nd = !sd
            ? GT.callout('good', '<p><b>North Dakota taxpayers:</b> a gift to a permanent endowment may also earn the state’s ' + ndRate + ' charitable giving tax credit' + (fund && o.ndEndowment.confirmed ? ' when it goes to the ' + fund + '.' : ' — ask the giving team to confirm the gift goes to a qualified endowment fund.') + ' <a href="' + GT.toolUrl('ndcredit') + '" target="_blank" rel="noopener">See what the credit is worth</a>.</p>')
            : GT.callout('info', '<p><b>North Dakota taxpayers:</b> the state’s ' + ndRate + ' charitable giving tax credit applies only to permanent endowments that spend earnings, not principal. A spend-down fund would not qualify; a permanent endowment might. <a href="' + GT.toolUrl('ndcredit') + '" target="_blank" rel="noopener">Compare with the credit calculator</a>.</p>');
        }

        var qs = [
          'What is {{org}}’s endowment spending policy, and is the draw figured on the current balance or an average of several years?',
          'Is there a minimum to create a named endowment or fund, and can it be built with a pledge over several years or completed through a gift in my will?',
          'How soon after the gift is the first payout made?',
          'What does the gift agreement say if the program I support changes or ends?',
          'Which asset is best for me to give — cash, appreciated stock, an IRA distribution, or a gift in my will?'
        ];
        if (sd) qs.splice(3, 0, 'How will the unspent balance be invested, and what happens to the payouts if returns fall short?');
        if (o.features && o.features.ndCredit) qs.push('Does my gift qualify for the North Dakota charitable giving credit, and how does that interact with my federal deduction?');

        var acts = [GT.linkBtn('Talk with the giving team', 'mailto:' + o.contactEmail + '?subject=' + encodeURIComponent(GT.brandify(sd ? 'Creating a spend-down fund at {{org}}' : 'Creating an endowment at {{org}}')), 'primary'),
          GT.linkBtn('Fund it through your will', GT.toolUrl('bequest'), 'secondary'),
          GT.linkBtn('Fund it with stock', GT.toolUrl('stock'), 'secondary')];

        GT.append(out, [
          h('div.stats', main),
          GT.callout('info', explain),
          schedule,
          cmp,
          nd,
          GT.advisorQuestions(qs),
          h('div.actions', acts),
          GT.contactLine()
        ]);
      }
      show(); calc();
    }
  });
})(window.TRPLGivingTools);
