# Will the flight be late?

Route, airline, weekday and hour in; the chance to land 15 minutes late or more out, and the same flight at every other hour.

| Trained on October 2025 - June 2026, tested on 1,769,836 flights of July - September 2026 | AUC |
|---|---|
| Average of the airline | 54.9 |
| Average of the hour | 65.7 |
| LightGBM | **70.2** |

Of the tenth it called calmest 7.2% were late, of the riskiest tenth 52.8%.

## Run it on your computer

You need Python 3.12. In this folder:

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn backend.app:app --port 8000
```

Then open http://localhost:8000. To train again, run the tests or open the notebook:

```bash
pip install -r requirements-train.txt
python train/train.py            # downloads the data into data/raw
pytest
```

Training downloads 330 MB and takes about a minute.

## Data

Reporting Carrier On-Time Performance, US Bureau of Transportation Statistics, public domain: https://www.transtats.bts.gov/.
7,057,696 flights, October 2025 - September 2026.

## Limits

No weather: weeks ahead nobody knows it. The summer was worse (26.1% late) than the model expected (22.0%).

Code: MIT, Jamshid Erkinov. Live: https://jamshidbek-ml.work/flight-delay
