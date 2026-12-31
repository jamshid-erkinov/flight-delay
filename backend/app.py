"""US flight delays: API and page.   uvicorn backend.app:app"""
import json
from functools import lru_cache
from pathlib import Path

import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .features import matrix

ROOT = Path(__file__).resolve().parent.parent
# "async def" everywhere: requests run one after another, so a model is never loaded twice at the same time
app = FastAPI(title="Flight delay")


class Flight(BaseModel):
    origin: str = Field(max_length=3)
    dest: str = Field(max_length=3)
    airline: str = Field(max_length=2)
    hour: float = Field(ge=0, lt=24)
    weekday: int = Field(ge=1, le=7, description="1 = Monday")


@lru_cache(maxsize=1)
def model():
    import lightgbm
    return lightgbm.Booster(model_file=ROOT / "model" / "model.txt")


@lru_cache(maxsize=1)
def routes():
    return json.loads((ROOT / "model" / "routes.json").read_text())


@app.get("/api/report")
async def report():
    return json.loads((ROOT / "model" / "report.json").read_text())


@app.get("/api/routes")
async def route_list():
    return routes()


@app.post("/api/predict")
async def predict(flight: Flight):
    known = routes()
    try:
        airline, origin, dest = known["airlines"].index(flight.airline), known["airports"].index(flight.origin), known["airports"].index(flight.dest)
    except ValueError:
        raise HTTPException(404, "unknown_flight")
    hours = np.r_[flight.hour, np.arange(5, 24)]  # the asked time first, then the whole day for the board
    same = np.ones(len(hours))
    risk = model().predict(matrix(hours, same * flight.weekday, same * airline, same * origin, same * dest), num_threads=1)
    return {"risk": float(risk[0]), "day": [{"hour": int(h), "risk": round(float(r), 3)} for h, r in zip(hours[1:], risk[1:])]}


app.mount("/", StaticFiles(directory=ROOT / "static", html=True))
