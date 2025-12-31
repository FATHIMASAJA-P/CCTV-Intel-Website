from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from detect import run_detection

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@app.route("/detect", methods=["POST"])
def detect():
    video = request.files["video"]
    prompt = request.form["prompt"]

    path = os.path.join(UPLOAD_FOLDER, video.filename)
    video.save(path)

    timestamps = run_detection(path, prompt)

    return jsonify({
        "message": "Detection completed",
        "timestamps": timestamps
    })

if __name__ == "__main__":
    app.run(port=5000)
