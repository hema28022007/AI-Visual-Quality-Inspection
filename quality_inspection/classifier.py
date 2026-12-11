import os
import time
from pathlib import Path
from django.conf import settings
from Model.inference import predict as model_predict, MODEL_VERSION, CLASS_NAMES

MODEL_WEIGHTS_PATH = settings.BASE_DIR / 'Model' / 'classifier.npz'


def run_model_inference(image_path):
    """
    Executes actual inference on the image using the supplied Model/inference.py
    and Model/classifier.npz without modifying preprocessing, weights, or threshold.

    Returns:
        dict:
          - predicted_class: 'Normal' or 'Defective'
          - confidence: float between 0.0 and 1.0
          - defect_probability: float between 0.0 and 1.0
          - model_version: 'BIT-PLATE-CV-1.0'
          - inference_time_ms: float (duration in ms)
    """
    if not os.path.exists(image_path):
        raise FileNotFoundError(f"Inspection image not found at path: {image_path}")

    if not os.path.exists(MODEL_WEIGHTS_PATH):
        raise FileNotFoundError(f"Model weights file not found at: {MODEL_WEIGHTS_PATH}")

    # Invoke reference prediction function directly and record actual duration
    start_time = time.perf_counter()
    result = model_predict(image_path, model_path=str(MODEL_WEIGHTS_PATH))
    elapsed_ms = round((time.perf_counter() - start_time) * 1000, 2)
    result['inference_time_ms'] = elapsed_ms
    return result
