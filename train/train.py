"""Train the flight delay model on a year of US flights.

    python train/train.py          # download (330 MB, only the first time), train, test, write model/

Data: Reporting Carrier On-Time Performance, US Bureau of Transportation Statistics, public domain.
"""
import json
import sys
import urllib.request
import zipfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import lightgbm as lgb
import numpy as np
import pandas as pd
from sklearn.metrics import roc_auc_score

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from backend.features import FEATURES, matrix  # noqa: E402

MONTHS = [(2025, 10), (2025, 11), (2025, 12)] + [(2026, m) for m in range(1, 10)]
URL = "https://transtats.bts.gov/PREZIP/On_Time_Reporting_Carrier_On_Time_Performance_1987_present_{}_{}.zip"
COLUMNS = {"FlightDate": "date", "DayOfWeek": "weekday", "IATA_CODE_Reporting_Airline": "airline", "Origin": "origin", "Dest": "dest",
           "OriginCityName": "city", "CRSDepTime": "clock", "ArrDel15": "late", "Cancelled": "cancelled"}
TEST_FROM = "2026-07-01"
PARAMS = {"objective": "binary", "learning_rate": 0.08, "num_leaves": 63, "min_data_in_leaf": 500, "cat_smooth": 100, "cat_l2": 50,
          "feature_fraction": 0.8, "num_threads": 4, "verbose": -1, "seed": 0}


def month(when):
    path = ROOT / "data" / "raw" / "ot_{}_{}.zip".format(*when)
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(URL.format(*when), path)
    with zipfile.ZipFile(path) as z:
        name = next(n for n in z.namelist() if n.endswith(".csv"))
        d = pd.read_csv(z.open(name), usecols=list(COLUMNS), low_memory=False).rename(columns=COLUMNS)
    return d.assign(hour=d.clock // 100 % 24 + d.clock % 100 / 60).drop(columns="clock")


def load():
    with ProcessPoolExecutor(3) as pool:
        d = pd.concat(pool.map(month, MONTHS), ignore_index=True)
    return d.assign(date=pd.to_datetime(d.date)).sort_values("date", ignore_index=True)


def split(d):
    """Cancelled and diverted flights have no arrival time. The last three months are the test."""
    flown = d.dropna(subset=["late"])
    return flown[flown.date < TEST_FROM], flown[flown.date >= TEST_FROM]


def lists(train):
    return {"airlines": sorted(train.airline.unique()), "airports": sorted(set(train.origin) | set(train.dest))}


def table(d, names):
    def code(values, known):  # an airline or airport that is new in the test becomes -1, "unknown"
        return pd.Index(known).get_indexer(values)
    return matrix(d.hour, d.weekday, code(d.airline, names["airlines"]), code(d.origin, names["airports"]), code(d.dest, names["airports"]))


def fit(train, names, rows=2_000_000):
    part = train.sample(min(rows, len(train)), random_state=0)
    return lgb.train(PARAMS, lgb.Dataset(table(part, names), part.late, feature_name=FEATURES, categorical_feature=FEATURES[2:]), 200)


def average(train, test, keys):
    """Baseline: how often flights like this were late before."""
    before = train.assign(hour=train.hour.astype(int)).groupby(keys).late.mean().rename("rate").reset_index()
    return test.assign(hour=test.hour.astype(int))[keys].merge(before, how="left", on=keys).rate.fillna(train.late.mean()).to_numpy()


def main():
    d = load()
    train, test = split(d)
    names = lists(train)
    model = fit(train, names)
    risk, late = model.predict(table(test, names)), test.late.to_numpy()
    order, tenth = np.argsort(risk), len(test) // 10
    hour = test.hour.to_numpy()
    facts = {"flights": len(d), "train": len(train), "test": len(test), "airlines": len(names["airlines"]), "airports": len(names["airports"]),
             "auc": roc_auc_score(late, risk) * 100, "base_auc": roc_auc_score(late, average(train, test, ["airline"])) * 100,
             "hour_auc": roc_auc_score(late, average(train, test, ["hour"])) * 100,
             "late": late.mean() * 100, "said": risk.mean() * 100, "train_late": train.late.mean() * 100, "cancelled": d.cancelled.mean() * 100,
             "calm": late[order[:tenth]].mean() * 100, "calm_said": risk[order[:tenth]].mean() * 100,
             "worst": late[order[-tenth:]].mean() * 100, "worst_said": risk[order[-tenth:]].mean() * 100,
             "morning": late[(hour >= 5) & (hour < 8)].mean() * 100, "evening": late[(hour >= 18) & (hour < 21)].mean() * 100}
    print(json.dumps(facts, indent=1))
    # Routes for the page: who flies where, and at what hours (at least 60 flights in the last six months)
    recent = d[(d.date >= "2026-04-01") & d.origin.isin(names["airports"]) & d.dest.isin(names["airports"]) & d.airline.isin(names["airlines"])]
    routes = recent.groupby(["origin", "dest", "airline"]).size()
    routes = routes[routes >= 60].reset_index()
    tree = {}
    for o, t, a in routes[["origin", "dest", "airline"]].itertuples(index=False):
        tree.setdefault(o, {}).setdefault(t, []).append(names["airlines"].index(a))
    cities = d.drop_duplicates("origin", keep="last").set_index("origin").city
    (ROOT / "model").mkdir(exist_ok=True)
    model.save_model(ROOT / "model" / "model.txt")
    (ROOT / "model" / "report.json").write_text(json.dumps({"facts": facts}, indent=1))
    (ROOT / "model" / "routes.json").write_text(json.dumps(names | {"cities": {k: cities[k] for k in names["airports"] if k in cities}, "routes": tree}, separators=(",", ":")))


if __name__ == "__main__":
    main()
