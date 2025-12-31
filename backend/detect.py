import cv2
from ultralytics import YOLO

model = YOLO("yolov8n.pt")

def run_detection(video_path, prompt):
    cap = cv2.VideoCapture(video_path)

    fps = cap.get(cv2.CAP_PROP_FPS)
    width = int(cap.get(3))
    height = int(cap.get(4))

    out = cv2.VideoWriter(
        "outputs/output.mp4",
        cv2.VideoWriter_fourcc(*'mp4v'),
        fps,
        (640, 360)   # reduced resolution
    )

    frame_no = 0
    detections = []

    # SIMPLE PROMPT HANDLING
    prompt = prompt.lower()
    if "person" in prompt:
        target = "person"
    elif "car" in prompt or "vehicle" in prompt:
        target = "car"
    else:
        target = prompt

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break

        frame_no += 1

        # ⏩ Process every 5th frame (speed optimization)
        if frame_no % 5 != 0:
            continue

        # ⏬ Resize for faster processing
        frame = cv2.resize(frame, (640, 360))

        results = model(frame)

        for r in results:
            for box in r.boxes:
                label = model.names[int(box.cls[0])]

                if label.lower() == target:
                    x1, y1, x2, y2 = map(int, box.xyxy[0])
                    cv2.rectangle(frame, (x1,y1), (x2,y2), (0,255,0), 2)

                    # ⏱ Timestamp calculation
                    time_sec = round(frame_no / fps, 2)
                    detections.append(time_sec)

        out.write(frame)

    cap.release()
    out.release()

    # Remove duplicate timestamps
    detections = list(set(detections))
    detections.sort()

    return detections
