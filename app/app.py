from flask import Flask, render_template, request, jsonify
from feature import FeatureExtraction
import numpy as np
import pickle
from config import config
import os
import warnings
warnings.filterwarnings('ignore')

app = Flask(__name__)
app.config.from_object(config[os.getenv('FLASK_ENV') or 'default'])

# Load the pre-trained model
with open('gbc_model.pkl', 'rb') as model_file:
    gbc = pickle.load(model_file)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/check_url', methods=['POST'])
def check_url():
    url = request.json['url']
    obj = FeatureExtraction(url)
    x = np.array(obj.getFeaturesList()).reshape(1, 28)
    y_pred = gbc.predict(x)[0]
    y_prob = gbc.predict_proba(x)[0]
    is_safe = False
    if y_pred == 1:
        is_safe = True
    result = {
        'is_safe': is_safe,
        'safe_probability': float(y_prob[1]),
        'phishing_probability': float(y_prob[0])
    }
    
    return jsonify(result)

if __name__ == '__main__':
    app.run()