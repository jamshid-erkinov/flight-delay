"""The model's input table, the same for training and for the page."""
import numpy as np

FEATURES = ["hour", "weekday", "airline", "origin", "dest"]  # planned departure 0-24, 1 = Monday, then numbers from routes.json


def matrix(hour, weekday, airline, origin, dest):
    return np.column_stack([hour, weekday, airline, origin, dest]).astype("float32")
