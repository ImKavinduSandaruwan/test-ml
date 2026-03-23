from flask import Flask, request, jsonify
import joblib
import numpy as np
from pathlib import Path

# Create a Flask app instance
app = Flask(__name__)

# Load the trained model
MODEL_PATH = Path(__file__).resolve().parent / 'random_forest_regressor.pkl'
model = joblib.load(MODEL_PATH)

@app.route('/predict', methods=['POST'])
def predict():
    # Get the JSON data from the request
    data = request.get_json(force=True)

    # Extract the input feature (assuming 'level' is the input key)
    # Ensure the input is a list or single value and convert to a numpy array for prediction
    # The model expects a 2D array, so reshape if necessary
    try:
        level = data['level']
        # Model expects a 2D array, e.g., [[6.5]]
        input_features = np.array([[level]])
    except KeyError:
        return jsonify({'error': 'Missing \'level\' in request data'}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 400

    # Make a prediction
    prediction = model.predict(input_features)

    # Return the prediction as a JSON response
    return jsonify({'prediction': float(prediction[0])})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
