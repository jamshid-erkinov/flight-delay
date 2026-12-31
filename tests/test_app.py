import sys
from pathlib import Path

from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from backend.app import app  # noqa: E402

client = TestClient(app)
FLIGHT = {"origin": "JFK", "dest": "LAX", "airline": "DL", "hour": 18, "weekday": 5}


def risk(**changes):
    reply = client.post("/api/predict", json=FLIGHT | changes)
    assert reply.status_code == 200, reply.text
    return reply.json()["risk"]


def test_pages():
    assert client.get("/").status_code == 200
    f = client.get("/api/report").json()["facts"]
    assert f["auc"] > f["hour_auc"] > f["base_auc"] and f["worst"] > 4 * f["calm"]


def test_direction():
    assert risk(hour=19) > 1.5 * risk(hour=6)  # delays pile up during the day
    assert risk(airline="B6") > risk(airline="DL")  # JetBlue is late more often than Delta


def test_every_airport_works():
    data = client.get("/api/routes").json()
    for origin, to in data["routes"].items():
        dest = next(iter(to))
        assert 0.01 < risk(origin=origin, dest=dest, airline=data["airlines"][to[dest][0]]) < 0.95 and origin in data["cities"]


def test_bad_input():
    assert client.post("/api/predict", json=FLIGHT | {"origin": "TAS"}).status_code == 404
    for wrong in ({"hour": 30}, {"weekday": 0}, {"airline": "TOOLONG"}):
        assert client.post("/api/predict", json=FLIGHT | wrong).status_code == 422
