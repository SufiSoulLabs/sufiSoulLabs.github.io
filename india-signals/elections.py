#!/usr/bin/env python3
"""Do elections move Indian stocks? Event study, 2016-2026, on NSE stocks (point-in-time).
Day 0 = first NSE trading day on/after results reach India (US: the day after US election day).
Windows: 20 trading days before (the schedule is known in advance), day 0, 20 days after.
Measured: the average stock; small companies (size groups 1-2) minus the largest (group 5);
high-volatility minus low-volatility stocks (top vs bottom fifth by past-year volatility).
Each is compared with every other window of the same length (z-score), and the money signal's
basket is compared in months containing results vs other months.
Usage: python3 elections.py PANEL.pkl MONTHLY_TABLE.pkl FUNDS.txt ENSEMBLE_PREDS.pkl CORP_ACTIONS.csv
"""
import sys
import numpy as np
import pandas as pd
import audit as AU

EVENTS = [  # (results date, kind, label)
    ("2019-05-23", "IN national", "Lok Sabha 2019 (BJP majority, expected)"),
    ("2024-06-04", "IN national", "Lok Sabha 2024 (BJP short of majority, surprise)"),
    ("2016-05-19", "IN state", "WB, TN, Kerala, Assam 2016"), ("2017-03-11", "IN state", "UP, Punjab, Uttarakhand 2017"),
    ("2017-12-18", "IN state", "Gujarat, HP 2017"), ("2018-05-15", "IN state", "Karnataka 2018"),
    ("2018-12-11", "IN state", "MP, Rajasthan, Chhattisgarh 2018"), ("2019-10-24", "IN state", "Maharashtra, Haryana 2019"),
    ("2020-02-11", "IN state", "Delhi 2020"), ("2020-11-10", "IN state", "Bihar 2020"),
    ("2021-05-02", "IN state", "WB, TN, Kerala, Assam 2021"), ("2022-03-10", "IN state", "UP, Punjab 2022"),
    ("2022-12-08", "IN state", "Gujarat, HP 2022"), ("2023-05-13", "IN state", "Karnataka 2023"),
    ("2023-12-03", "IN state", "MP, Rajasthan, Chhattisgarh 2023"), ("2024-10-08", "IN state", "Haryana, J&K 2024"),
    ("2024-11-23", "IN state", "Maharashtra, Jharkhand 2024"), ("2025-02-08", "IN state", "Delhi 2025"),
    ("2025-11-14", "IN state", "Bihar 2025"),
    ("2016-11-09", "US president", "US 2016 (Trump, surprise)"), ("2020-11-04", "US president", "US 2020 (Biden)"),
    ("2024-11-06", "US president", "US 2024 (Trump)"),
    ("2018-11-07", "US midterm", "US midterm 2018"), ("2022-11-09", "US midterm", "US midterm 2022"),
]


def main(panel, table_pkl, funds_txt, preds, ca_csv):
    funds = {l.strip() for l in open(funds_txt) if l.strip() and not l.startswith("#")}
    p = pd.read_pickle(panel)
    p = p[~p["symbol"].isin(funds)]
    r = (p["close"] / p["prev_close"] - 1).where(lambda x: x.abs() <= 0.25)
    R = p.assign(r=r).pivot_table(index="date", columns="symbol", values="r")
    dates = R.index
    tab = pd.read_pickle(table_pkl)
    size = tab.pivot_table(index="month", columns="symbol", values="size_q")
    vol = tab.pivot_table(index="month", columns="symbol", values="vol252").rank(axis=1, pct=True)
    mi = size.index.searchsorted(dates, side="left") - 1          # last month-end strictly before each day
    ok = mi >= 0
    S = pd.DataFrame(np.nan, index=dates, columns=R.columns); V = S.copy()
    S.loc[ok] = size.reindex(columns=R.columns).iloc[mi[ok]].to_numpy()
    V.loc[ok] = vol.reindex(columns=R.columns).iloc[mi[ok]].to_numpy()
    R = R.where(S.notna())
    daily = pd.DataFrame({"avg": R.mean(axis=1),
                          "small_minus_large": R.where(S <= 1).mean(axis=1) - R.where(S == 4).mean(axis=1),
                          "hivol_minus_lovol": R.where(V >= 0.8).mean(axis=1) - R.where(V <= 0.2).mean(axis=1)}).dropna()
    dates = daily.index
    lp = np.log1p(daily).cumsum()
    def win(k, a, b):  # sum of log returns over trading days k+a .. k+b
        lo, hi = k + a - 1, k + b
        if lo < 0 or hi >= len(dates):
            return None
        return lp.iloc[hi] - (lp.iloc[lo] if lo >= 0 else 0)
    W = {"20 days before": (-20, -1), "results day": (0, 0), "20 days after": (1, 20)}
    allw = {w: pd.DataFrame([win(k, a, b) for k in range(25, len(dates) - 25)]) for w, (a, b) in W.items()}
    rows = []
    for d, kind, label in EVENTS:
        k = dates.searchsorted(pd.Timestamp(d))
        if k >= len(dates) or (dates[k] - pd.Timestamp(d)).days > 5:
            continue  # before the data starts
        for w, (a, b) in W.items():
            x = win(k, a, b)
            if x is not None:
                rows.append({"kind": kind, "label": label, "day0": dates[k].date(), "window": w, **x.to_dict()})
    ev = pd.DataFrame(rows)
    cols = ["avg", "small_minus_large", "hivol_minus_lovol"]
    pc = lambda v: f"{np.expm1(v)*100:+6.1f}%"
    print("Each event (average stock | small minus large | high-vol minus low-vol):")
    for (label, d0), g in ev.groupby(["label", "day0"], sort=False):
        g = g.set_index("window")
        print(f"  {str(d0)} {label:46} " + "  ".join(f"{w.split()[0] if w!='results day' else 'day0'}: " + " ".join(pc(g.at[w, c]) for c in cols) for w in W if w in g.index))
    print("\nBy type, vs all other windows of the same length (mean, z-score):")
    for kind, g in ev.groupby("kind", sort=False):
        print(f"  {kind} ({g['label'].nunique()} events)")
        for w in W:
            x = g[g.window == w]
            if len(x) == 0:
                continue
            base = allw[w]
            z = {c: (x[c].mean() - base[c].mean()) / (base[c].std() / np.sqrt(len(x))) for c in cols}
            print(f"     {w:15} " + "  ".join(f"{c}: {pc(x[c].mean())} (z {z[c]:+.1f}, normal {pc(base[c].mean())})" for c in cols))
    # money signal in holding months that contain results
    pr = AU.eligible(pd.read_pickle(preds), pd.read_csv(ca_csv, parse_dates=["date"]))
    b = AU.basket(pr, "blend")
    ms = list(b["month"]) + [b["month"].iloc[-1] + pd.offsets.MonthEnd(1)]
    b["ex"] = b["r"] - b["mkt"]
    for kinds, lbl in [(["IN national"], "Indian national"), (["IN state"], "Indian state"), (["US president", "US midterm"], "US")]:
        evd = [pd.Timestamp(d) for d, k, _ in EVENTS if k in kinds]
        hit = [any(ms[i] < e <= ms[i + 1] for e in evd) for i in range(len(b))]
        h = b[hit]
        print(f"\nMoney signal vs average company, holding months with {lbl} results: {len(h)} months, "
              f"{h['ex'].mean()*100:+.2f}%/month (other months {b[~np.array(hit)]['ex'].mean()*100:+.2f}%), ahead in {(h['ex']>0).mean()*100:.0f}%; "
              f"difference t {(h['ex'].mean()-b[~np.array(hit)]['ex'].mean())/(b['ex'].std()*np.sqrt(1/len(h)+1/(len(b)-len(h)))):+.1f}")


if __name__ == "__main__":
    main(*sys.argv[1:])
