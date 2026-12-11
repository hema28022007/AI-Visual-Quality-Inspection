LIMITATION_NOTE = (
    "The bundled reference model is an educational classifier and has not been validated for "
    "real factory inspection. No representative, labeled real-world evaluation dataset is "
    "currently available, so benchmark metrics are not reported."
)


def get_benchmark_status():
    """Return an explicit unavailable state until labeled evaluation data is provided."""
    return {
        'available': False,
        'total_samples': 0,
        'limitation_note': LIMITATION_NOTE,
        'message': (
            "Add a representative, labeled real-world evaluation dataset to calculate "
            "model performance metrics."
        ),
    }
