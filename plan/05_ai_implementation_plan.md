# 05 — AI Implementation Plan

## Overview

The AI pipeline is the core differentiator of ScoutLens. This document provides a **practical, implementable** plan using existing, proven open-source models — no research-level computer vision required.

### What We're NOT Building
- ❌ Real-time tactical analysis (formation recognition, off-ball movement scoring)
- ❌ Skill quality grading (how good a pass is, technique rating)
- ❌ Multi-camera calibration and 3D reconstruction
- ❌ Custom-trained end-to-end sports analysis model

### What We ARE Building
- ✅ Object detection (players + ball) using pre-trained YOLOv8
- ✅ Multi-object tracking for temporal consistency
- ✅ Basic player identification (jersey number region)
- ✅ Rule-based event detection (shots, goals, possession)
- ✅ Simple but structured performance metrics
- ✅ Highlight clip extraction based on event timestamps
- ✅ Movement heatmap generation

---

## Pipeline Architecture

```
┌──────────────┐     ┌───────────────┐     ┌───────────────┐
│ 1. INGEST    │────→│ 2. EXTRACT    │────→│ 3. DETECT     │
│              │     │    FRAMES     │     │               │
│ Download     │     │               │     │ YOLOv8 per    │
│ video from   │     │ FFmpeg at     │     │ frame:        │
│ S3           │     │ 5 FPS         │     │ - persons     │
│              │     │               │     │ - ball        │
│ Validate     │     │ ~13,500       │     │ - goal posts  │
│ format       │     │ frames for    │     │               │
│              │     │ 45-min video  │     │ Batch GPU     │
└──────────────┘     └───────────────┘     │ inference     │
                                           └───────┬───────┘
                                                   │
                     ┌───────────────┐     ┌───────▼───────┐
                     │ 5. EVENTS     │←────│ 4. TRACK      │
                     │               │     │               │
                     │ Rule-based    │     │ ByteTrack     │
                     │ detection:    │     │ assigns IDs   │
                     │ - shots       │     │ across frames │
                     │ - goals       │     │               │
                     │ - possession  │     │ Jersey color  │
                     │ - sprints     │     │ matching to   │
                     │               │     │ identify      │
                     └───────┬───────┘     │ target player │
                             │             └───────────────┘
                     ┌───────▼───────┐
                     │ 6. COMPUTE    │
                     │    METRICS    │
                     │               │
                     │ - Distance    │
                     │ - Speed       │
                     │ - Possession% │
                     │ - Shot count  │
                     │ - Pass attempts│
                     └───────┬───────┘
                             │
              ┌──────────────┼──────────────┐
              │              │              │
      ┌───────▼───────┐ ┌───▼────────┐ ┌──▼───────────┐
      │ 7. SCORE      │ │ 8. HIGHLIGHTS│ │ 9. HEATMAP  │
      │               │ │            │ │              │
      │ Talent Score  │ │ Extract    │ │ Position     │
      │ formula       │ │ 5-10 key   │ │ accumulation │
      │               │ │ clips      │ │ on pitch     │
      │ Position-     │ │ FFmpeg     │ │ template     │
      │ adjusted      │ │ segments   │ │              │
      └───────┬───────┘ └─────┬──────┘ └──────┬───────┘
              │               │               │
              └───────────────┼───────────────┘
                              │
                      ┌───────▼───────┐
                      │ 10. OUTPUT    │
                      │               │
                      │ - JSON report │
                      │ - Upload to S3│
                      │ - Update DB   │
                      │ - Notify user │
                      └───────────────┘
```

---

## Step 1: Video Ingestion

### Implementation

```python
import boto3
import subprocess
from pathlib import Path

def ingest_video(video_id: str, s3_key: str, work_dir: Path) -> Path:
    """Download video from S3 and validate."""
    s3 = boto3.client('s3')
    local_path = work_dir / f"{video_id}.mp4"
    
    # Download from S3
    s3.download_file('scoutlens-raw-videos', s3_key, str(local_path))
    
    # Validate with FFprobe
    result = subprocess.run(
        ['ffprobe', '-v', 'error', '-show_entries',
         'format=duration,size', '-show_entries',
         'stream=codec_type,width,height,r_frame_rate',
         '-of', 'json', str(local_path)],
        capture_output=True, text=True
    )
    
    metadata = json.loads(result.stdout)
    duration = float(metadata['format']['duration'])
    
    if duration < 300:  # 5 minutes minimum
        raise ValueError(f"Video too short: {duration}s")
    
    # Transcode to standard format if needed
    standard_path = work_dir / f"{video_id}_std.mp4"
    subprocess.run([
        'ffmpeg', '-i', str(local_path),
        '-c:v', 'libx264', '-preset', 'fast',
        '-crf', '23', '-r', '25',  # Standardize to 25fps
        '-c:a', 'aac', '-y', str(standard_path)
    ], check=True)
    
    return standard_path
```

### Key Details
- **Transcode** to H.264 at 25fps to standardize all inputs
- **FFprobe** validates format, resolution, duration before processing
- **Local disk** is used for temp processing (EBS volume on GPU instance)

---

## Step 2: Frame Extraction

### Implementation

```python
import cv2
from pathlib import Path
from typing import List, Tuple

def extract_frames(video_path: Path, output_dir: Path, 
                   target_fps: int = 5) -> List[Tuple[int, Path]]:
    """Extract frames at target FPS for analysis."""
    cap = cv2.VideoCapture(str(video_path))
    source_fps = cap.get(cv2.CAP_PROP_FPS)
    frame_interval = int(source_fps / target_fps)
    
    frames = []
    frame_idx = 0
    extracted_count = 0
    
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        
        if frame_idx % frame_interval == 0:
            frame_path = output_dir / f"frame_{extracted_count:06d}.jpg"
            cv2.imwrite(str(frame_path), frame,
                       [cv2.IMWRITE_JPEG_QUALITY, 85])
            frames.append((frame_idx, frame_path))
            extracted_count += 1
        
        frame_idx += 1
    
    cap.release()
    return frames
```

### Why 5 FPS?
- A 45-minute video at 25fps = **67,500 frames**
- At 5 FPS = **13,500 frames** — 80% reduction in processing
- 5 FPS is sufficient for tracking movement, detecting events
- Ball detection improves at lower FPS (less motion blur per frame)
- Processing a 45-min video at 5 FPS on NVIDIA T4: **~15–20 minutes**

---

## Step 3: Object Detection (YOLOv8)

### Model Selection

| Model | Size | Speed (T4 GPU) | mAP@50 | Use Case |
|---|---|---|---|---|
| YOLOv8n | 6.3 MB | 1.2ms/frame | 37.3 | Too inaccurate |
| **YOLOv8s** | 22.4 MB | 2.1ms/frame | 44.9 | **Best speed/accuracy for MVP** |
| YOLOv8m | 52.0 MB | 5.5ms/frame | 50.2 | Phase 2 upgrade |
| YOLOv8l | 87.7 MB | 8.7ms/frame | 52.9 | Too slow for MVP |

**Selection: YOLOv8s** — fast enough for batch processing, accurate enough for person detection.

### Detection Classes

We use **two models**:

1. **Pre-trained YOLOv8s (COCO)** — detects `person` class (class 0)
2. **Fine-tuned YOLOv8s on football data** — detects `ball`, `goal_post`

### Fine-Tuning the Ball Detector

#### Dataset Sources (Existing, No Manual Labeling Needed)
- **SoccerNet Ball Detection** — 12,000+ labeled frames with ball annotations ([soccernet.org](https://www.soccer-net.org/))
- **Roboflow Open Source Football Datasets** — 5,000+ images with ball/player labels
- **Custom augmentation** — flip, rotate, brightness adjust to 3x the data

#### Training Script

```python
from ultralytics import YOLO

# Start from pre-trained YOLOv8s
model = YOLO('yolov8s.pt')

# Fine-tune on football-specific dataset
results = model.train(
    data='football_detection.yaml',  # Our dataset config
    epochs=50,
    imgsz=1280,         # Higher res for small ball detection
    batch=16,
    device=0,            # GPU
    patience=10,         # Early stopping
    augment=True,
    mosaic=0.5,
    mixup=0.1,
    name='yolov8s_football'
)

# Export optimized model
model.export(format='engine')  # TensorRT for faster inference
```

#### Dataset Config (`football_detection.yaml`)

```yaml
path: ./datasets/football
train: images/train
val: images/val
test: images/test

names:
  0: ball
  1: goal_post

# Note: We use separate COCO-pretrained model for person detection
```

### Inference Code

```python
from ultralytics import YOLO
import numpy as np

class FootballDetector:
    def __init__(self):
        self.person_model = YOLO('yolov8s.pt')           # Pre-trained COCO
        self.ball_model = YOLO('models/yolov8s_football.pt')  # Fine-tuned
    
    def detect(self, frame: np.ndarray) -> dict:
        """Run detection on a single frame."""
        # Detect persons
        person_results = self.person_model(
            frame, classes=[0],  # class 0 = person in COCO
            conf=0.5, imgsz=1280, verbose=False
        )[0]
        
        # Detect ball and goal posts
        ball_results = self.ball_model(
            frame, conf=0.3,  # Lower confidence for small ball
            imgsz=1280, verbose=False
        )[0]
        
        persons = []
        for box in person_results.boxes:
            persons.append({
                'bbox': box.xyxy[0].cpu().numpy(),
                'confidence': float(box.conf[0]),
                'class': 'person'
            })
        
        balls = []
        for box in ball_results.boxes:
            cls = int(box.cls[0])
            balls.append({
                'bbox': box.xyxy[0].cpu().numpy(),
                'confidence': float(box.conf[0]),
                'class': 'ball' if cls == 0 else 'goal_post'
            })
        
        return {'persons': persons, 'balls': balls}
```

### Batch Processing for Speed

```python
def detect_batch(self, frames: List[np.ndarray], batch_size: int = 8):
    """Process frames in batches for GPU efficiency."""
    all_results = []
    for i in range(0, len(frames), batch_size):
        batch = frames[i:i+batch_size]
        
        # Process batch on GPU
        person_batch = self.person_model(
            batch, classes=[0], conf=0.5, 
            imgsz=1280, verbose=False
        )
        ball_batch = self.ball_model(
            batch, conf=0.3, 
            imgsz=1280, verbose=False
        )
        
        for p_result, b_result in zip(person_batch, ball_batch):
            all_results.append(self._parse_results(p_result, b_result))
    
    return all_results
```

---

## Step 4: Multi-Object Tracking (ByteTrack)

### Why ByteTrack?
- Open-source, well-maintained
- State-of-the-art MOT (Multi-Object Tracking) performance
- Handles occlusions well (important when players overlap)
- No additional model needed — works on detection boxes

### Implementation

```python
from boxmot import BYTETracker  # pip install boxmot

class PlayerTracker:
    def __init__(self):
        self.tracker = BYTETracker(
            track_thresh=0.5,
            track_buffer=30,     # Keep track alive for 30 frames (6 sec at 5fps)
            match_thresh=0.8,
            frame_rate=5
        )
    
    def update(self, detections: list, frame: np.ndarray) -> list:
        """Update tracker with new detections, returns tracks with IDs."""
        if not detections:
            return []
        
        # Format: [x1, y1, x2, y2, confidence, class_id]
        dets = np.array([
            [*d['bbox'], d['confidence'], 0]
            for d in detections
        ])
        
        # ByteTrack update
        tracks = self.tracker.update(dets, frame)
        
        # tracks format: [x1, y1, x2, y2, track_id, confidence, class, index]
        return [{
            'track_id': int(t[4]),
            'bbox': t[:4],
            'confidence': float(t[5])
        } for t in tracks]
```

### Player Identification (Target Player)

The critical challenge: **which track corresponds to the target player?**

#### Strategy: Jersey Number Region + Color Histogram

```python
import cv2
import numpy as np

class PlayerIdentifier:
    def __init__(self, target_jersey_number: int, target_team_color: tuple = None):
        self.target_jersey = target_jersey_number
        self.target_color = target_team_color
        self.target_track_id = None
        self.color_histogram = None
    
    def identify_target(self, tracks: list, frame: np.ndarray,
                        frame_idx: int) -> int:
        """
        Identify target player among tracks.
        
        Strategy:
        1. For first N frames, extract jersey region from each track
        2. Use color histogram to find team membership
        3. User provides jersey number as hint
        4. Once identified, lock onto track_id
        5. If track_id lost (occlusion), re-identify using color model
        """
        
        if self.target_track_id is not None:
            # Check if our target track is still alive
            active_ids = [t['track_id'] for t in tracks]
            if self.target_track_id in active_ids:
                return self.target_track_id
            else:
                # Track lost, need to re-identify
                self.target_track_id = None
        
        # Color-based re-identification
        best_match = None
        best_score = 0
        
        for track in tracks:
            x1, y1, x2, y2 = [int(v) for v in track['bbox']]
            
            # Extract upper body (jersey area: top 40% of bounding box)
            jersey_h = int((y2 - y1) * 0.4)
            jersey_region = frame[y1:y1+jersey_h, x1:x2]
            
            if jersey_region.size == 0:
                continue
            
            # Compare color histogram
            hist = cv2.calcHist(
                [cv2.cvtColor(jersey_region, cv2.COLOR_BGR2HSV)],
                [0, 1], None, [30, 32], [0, 180, 0, 256]
            )
            cv2.normalize(hist, hist)
            
            if self.color_histogram is not None:
                score = cv2.compareHist(
                    self.color_histogram, hist,
                    cv2.HISTCMP_CORREL
                )
                if score > best_score:
                    best_score = score
                    best_match = track['track_id']
            else:
                # First identification — this should be aided by
                # manual click or initial frame selection in Phase 2
                # For MVP: assume the player closest to specified 
                # position region in first frames
                pass
        
        if best_match and best_score > 0.6:
            self.target_track_id = best_match
        
        return self.target_track_id
    
    def initialize_target_model(self, frame: np.ndarray, bbox: tuple):
        """Initialize the color model for the target player."""
        x1, y1, x2, y2 = [int(v) for v in bbox]
        jersey_h = int((y2 - y1) * 0.4)
        jersey_region = frame[y1:y1+jersey_h, x1:x2]
        
        self.color_histogram = cv2.calcHist(
            [cv2.cvtColor(jersey_region, cv2.COLOR_BGR2HSV)],
            [0, 1], None, [30, 32], [0, 180, 0, 256]
        )
        cv2.normalize(self.color_histogram, self.color_histogram)
```

### MVP Target Identification Strategy

For MVP, we use a **semi-automated approach**:

1. **Upload time**: Player provides jersey number and team jersey color
2. **Frame 1 detection**: Show player a grid of detected player crops from the first 10 frames
3. **Player clicks their image** to initialize the color model (async via a simple web UI)
4. **Automatic tracking** continues from there using color histogram matching

**Fallback**: If no manual selection, use jersey color hint + position heuristic (e.g., if user says they play Striker, target the frontmost player of the matching color).

---

## Step 5: Event Detection (Rule-Based)

### Shot Detection

```python
class EventDetector:
    def __init__(self, pitch_regions: dict):
        self.pitch = pitch_regions  # Goal area coordinates
    
    def detect_shot(self, ball_positions: list, frame_idx: int) -> bool:
        """
        A shot is detected when:
        1. Ball is in the attacking third
        2. Ball velocity increases significantly (kick)
        3. Ball trajectory is toward the goal area
        """
        if len(ball_positions) < 3:
            return False
        
        current = ball_positions[-1]
        prev = ball_positions[-2]
        prev2 = ball_positions[-3]
        
        if current is None or prev is None:
            return False
        
        # Calculate velocity (pixels per frame)
        velocity = np.sqrt(
            (current[0] - prev[0])**2 + 
            (current[1] - prev[1])**2
        )
        prev_velocity = np.sqrt(
            (prev[0] - prev2[0])**2 + 
            (prev[1] - prev2[1])**2
        ) if prev2 is not None else 0
        
        # Shot indicators:
        # 1. Sudden velocity increase (kick)
        velocity_spike = velocity > prev_velocity * 2.5 and velocity > 30
        
        # 2. Ball moving toward goal area (y-direction for side-view cameras)
        toward_goal = self._is_toward_goal(current, prev)
        
        # 3. Ball is in attacking third
        in_attacking_third = self._in_attacking_third(current)
        
        return velocity_spike and toward_goal and in_attacking_third
```

### Goal Detection

```python
    def detect_goal(self, ball_positions: list, 
                    frame_idx: int, recent_shot: bool) -> bool:
        """
        A goal is detected when:
        1. A shot was recently detected (within last 2 seconds / 10 frames)
        2. Ball enters the goal region
        3. Ball disappears from field (crossed goal line)
        OR
        4. Celebration pattern detected (players clustering)
        """
        if not recent_shot:
            return False
        
        current = ball_positions[-1]
        if current is None:
            # Ball disappeared after shot — possible goal
            # Check if previous position was near goal
            for pos in reversed(ball_positions[-10:]):
                if pos is not None:
                    return self._near_goal_area(pos)
            return False
        
        return self._in_goal_region(current)
```

### Ball Possession Detection

```python
    def calculate_possession(self, target_track: dict, 
                            ball_position: tuple,
                            threshold_pixels: int = 80) -> bool:
        """
        Player has possession when ball is within threshold 
        distance of the player's bounding box.
        """
        if ball_position is None or target_track is None:
            return False
        
        x1, y1, x2, y2 = target_track['bbox']
        player_center = ((x1 + x2) / 2, y2)  # Bottom center (feet)
        
        distance = np.sqrt(
            (player_center[0] - ball_position[0])**2 +
            (player_center[1] - ball_position[1])**2
        )
        
        return distance < threshold_pixels
```

### Sprint Detection

```python
    def detect_sprint(self, player_positions: list, 
                      fps: int = 5, 
                      sprint_threshold_px: float = 40) -> bool:
        """
        Sprint = sustained high speed over 3+ consecutive frames.
        
        Threshold is calibrated based on typical pixel displacement:
        - Walking: ~5-10 px/frame at 5fps on a 1080p field view
        - Jogging: ~15-25 px/frame
        - Sprint: ~30-50+ px/frame
        """
        if len(player_positions) < 4:
            return False
        
        # Check last 4 frames (0.8 seconds at 5fps)
        high_speed_frames = 0
        for i in range(-1, -4, -1):
            if player_positions[i] is None or player_positions[i-1] is None:
                return False
            
            displacement = np.sqrt(
                (player_positions[i][0] - player_positions[i-1][0])**2 +
                (player_positions[i][1] - player_positions[i-1][1])**2
            )
            
            if displacement > sprint_threshold_px:
                high_speed_frames += 1
        
        return high_speed_frames >= 3
```

---

## Step 6: Metric Computation

```python
class MetricCalculator:
    def __init__(self, total_frames: int, fps: int = 5):
        self.total_frames = total_frames
        self.fps = fps
    
    def compute_all(self, tracking_data: dict) -> dict:
        """Compute all metrics from tracking data."""
        
        player_positions = tracking_data['target_player_positions']
        ball_possessions = tracking_data['possession_frames']
        shots = tracking_data['shots']
        goals = tracking_data['goals']
        sprints = tracking_data['sprints']
        
        # Distance estimate (sum of pixel displacements)
        # Convert to meters using pitch size estimation
        total_distance_px = self._calculate_total_distance(player_positions)
        
        # Rough conversion: a football pitch is ~105m long
        # If we estimate pitch width in pixels from detection,
        # we can get a px-to-meter ratio
        pitch_width_px = tracking_data.get('estimated_pitch_width_px', 1200)
        px_to_meter = 68.0 / pitch_width_px  # 68m is standard pitch width
        total_distance_m = total_distance_px * px_to_meter
        
        # Ball possession percentage
        possession_pct = (
            len(ball_possessions) / self.total_frames * 100
        ) if self.total_frames > 0 else 0
        
        # Sprint count 
        sprint_count = len(sprints)
        
        # Top speed estimate
        max_speed_px = self._calculate_max_speed(player_positions)
        max_speed_mps = max_speed_px * px_to_meter * self.fps
        max_speed_kmh = max_speed_mps * 3.6
        
        # Pass detection (simplified: possession changes between 
        # our player and another player within short time)
        passes = tracking_data.get('passes', [])
        
        return {
            'total_distance_meters': round(total_distance_m),
            'sprint_count': sprint_count,
            'ball_possession_pct': round(possession_pct, 1),
            'shots_detected': len(shots),
            'goals_detected': len(goals),
            'passes_attempted': len(passes),
            'successful_passes': len([p for p in passes if p['success']]),
            'top_speed_kmh': round(max_speed_kmh, 1),
            'active_time_pct': round(
                self._calculate_active_time(player_positions) * 100, 1
            ),
        }
    
    def _calculate_total_distance(self, positions: list) -> float:
        total = 0
        for i in range(1, len(positions)):
            if positions[i] and positions[i-1]:
                total += np.sqrt(
                    (positions[i][0] - positions[i-1][0])**2 +
                    (positions[i][1] - positions[i-1][1])**2
                )
        return total
    
    def _calculate_max_speed(self, positions: list) -> float:
        max_speed = 0
        for i in range(1, len(positions)):
            if positions[i] and positions[i-1]:
                speed = np.sqrt(
                    (positions[i][0] - positions[i-1][0])**2 +
                    (positions[i][1] - positions[i-1][1])**2
                )
                max_speed = max(max_speed, speed)
        return max_speed
    
    def _calculate_active_time(self, positions: list) -> float:
        """Fraction of time player is moving (not standing still)."""
        active = 0
        for i in range(1, len(positions)):
            if positions[i] and positions[i-1]:
                displacement = np.sqrt(
                    (positions[i][0] - positions[i-1][0])**2 +
                    (positions[i][1] - positions[i-1][1])**2
                )
                if displacement > 3:  # Minimum movement threshold
                    active += 1
        return active / max(len(positions) - 1, 1)
```

---

## Step 7: Talent Score Generation

```python
class TalentScoreGenerator:
    # Age-group benchmarks (per 45 minutes of play)
    # These are initially hardcoded from public youth football data
    # and refined as we collect our own data
    
    BENCHMARKS = {
        'U12': {
            'distance_m': 3000, 'sprints': 8, 'possession_pct': 6,
            'shots': 2, 'goals': 0.5, 'pass_accuracy': 55,
            'top_speed_kmh': 22
        },
        'U14': {
            'distance_m': 3800, 'sprints': 10, 'possession_pct': 7,
            'shots': 2.5, 'goals': 0.5, 'pass_accuracy': 60,
            'top_speed_kmh': 25
        },
        'U16': {
            'distance_m': 4500, 'sprints': 12, 'possession_pct': 7.5,
            'shots': 3, 'goals': 0.5, 'pass_accuracy': 65,
            'top_speed_kmh': 28
        },
        'U18': {
            'distance_m': 5200, 'sprints': 15, 'possession_pct': 8,
            'shots': 3, 'goals': 0.5, 'pass_accuracy': 70,
            'top_speed_kmh': 30
        }
    }
    
    # Position weight adjustments
    POSITION_WEIGHTS = {
        'ST': {'activity': 0.20, 'ball_inv': 0.25, 'offensive': 0.35, 'consistency': 0.20},
        'CF': {'activity': 0.20, 'ball_inv': 0.25, 'offensive': 0.35, 'consistency': 0.20},
        'RW': {'activity': 0.25, 'ball_inv': 0.25, 'offensive': 0.30, 'consistency': 0.20},
        'LW': {'activity': 0.25, 'ball_inv': 0.25, 'offensive': 0.30, 'consistency': 0.20},
        'CAM':{'activity': 0.20, 'ball_inv': 0.35, 'offensive': 0.25, 'consistency': 0.20},
        'CM': {'activity': 0.25, 'ball_inv': 0.30, 'offensive': 0.20, 'consistency': 0.25},
        'CDM':{'activity': 0.25, 'ball_inv': 0.25, 'offensive': 0.15, 'consistency': 0.35},
        'CB': {'activity': 0.25, 'ball_inv': 0.20, 'offensive': 0.15, 'consistency': 0.40},
        'LB': {'activity': 0.30, 'ball_inv': 0.20, 'offensive': 0.20, 'consistency': 0.30},
        'RB': {'activity': 0.30, 'ball_inv': 0.20, 'offensive': 0.20, 'consistency': 0.30},
        'GK': {'activity': 0.15, 'ball_inv': 0.15, 'offensive': 0.30, 'consistency': 0.40},
        # GK 'offensive' is repurposed as 'shot_stopping' for goalkeepers
    }
    
    def generate(self, metrics: dict, age_group: str, 
                 position: str) -> dict:
        """Generate Talent Score from computed metrics."""
        
        benchmark = self.BENCHMARKS.get(age_group, self.BENCHMARKS['U16'])
        weights = self.POSITION_WEIGHTS.get(position, 
                   self.POSITION_WEIGHTS['CM'])
        
        # Sub-score calculations (0-100 scale)
        activity_score = self._activity_score(metrics, benchmark)
        ball_inv_score = self._ball_involvement_score(metrics, benchmark)
        offensive_score = self._offensive_score(metrics, benchmark)
        consistency_score = self._consistency_score(metrics)
        
        # Weighted total
        total = (
            activity_score * weights['activity'] +
            ball_inv_score * weights['ball_inv'] +
            offensive_score * weights['offensive'] +
            consistency_score * weights['consistency']
        )
        
        # Clamp to 0-100
        total = max(0, min(100, round(total)))
        
        return {
            'total_score': total,
            'activity_score': round(activity_score),
            'ball_involvement_score': round(ball_inv_score),
            'offensive_score': round(offensive_score),
            'consistency_score': round(consistency_score),
            'age_group': age_group,
            'position': position,
            'label': self._score_label(total)
        }
    
    def _activity_score(self, metrics: dict, benchmark: dict) -> float:
        """Based on distance, sprints, top speed."""
        distance_ratio = metrics['total_distance_meters'] / benchmark['distance_m']
        sprint_ratio = metrics['sprint_count'] / benchmark['sprints']
        speed_ratio = metrics['top_speed_kmh'] / benchmark['top_speed_kmh']
        
        raw = (distance_ratio * 40 + sprint_ratio * 30 + speed_ratio * 30)
        return min(100, raw)
    
    def _ball_involvement_score(self, metrics: dict, benchmark: dict) -> float:
        """Based on possession and pass accuracy."""
        possession_ratio = metrics['ball_possession_pct'] / benchmark['possession_pct']
        pass_accuracy = (
            metrics['successful_passes'] / max(metrics['passes_attempted'], 1)
        ) * 100
        pass_ratio = pass_accuracy / benchmark['pass_accuracy']
        
        raw = (possession_ratio * 50 + pass_ratio * 50)
        return min(100, raw)
    
    def _offensive_score(self, metrics: dict, benchmark: dict) -> float:
        """Based on shots and goals."""
        shot_ratio = metrics['shots_detected'] / benchmark['shots']
        goal_ratio = metrics['goals_detected'] / benchmark['goals']
        
        raw = (shot_ratio * 40 + min(goal_ratio, 3) * 60)  # Cap goal bonus
        return min(100, raw)
    
    def _consistency_score(self, metrics: dict) -> float:
        """
        Based on how evenly the player performs across match segments.
        Split match into quarters and compare metrics.
        Higher consistency = lower variance across quarters.
        """
        segment_scores = metrics.get('segment_scores', [])
        if len(segment_scores) < 2:
            return 50  # Default if we can't measure
        
        variance = np.var(segment_scores)
        # Lower variance = higher consistency
        # Normalize: variance of 0 → score 100, variance of 500+ → score 20
        score = max(20, 100 - variance * 0.16)
        return min(100, score)
    
    @staticmethod
    def _score_label(score: int) -> str:
        if score >= 86: return 'Exceptional'
        if score >= 71: return 'Elite Potential'
        if score >= 51: return 'Advanced'
        if score >= 31: return 'Competitive'
        return 'Developing'
```

---

## Step 8: Highlight Extraction

```python
import subprocess

class HighlightExtractor:
    def extract_highlights(self, video_path: str, events: list,
                          output_dir: str, max_highlights: int = 10) -> list:
        """Extract short video clips around key events."""
        
        # Sort events by importance
        priority = {'goal': 1, 'shot': 2, 'sprint': 3, 'possession': 4}
        sorted_events = sorted(events, key=lambda e: priority.get(e['type'], 5))
        
        # Take top N events
        selected = sorted_events[:max_highlights]
        
        highlights = []
        for i, event in enumerate(selected):
            # Extract 8-second clip: 3 sec before event, 5 sec after
            start_time = max(0, event['timestamp_sec'] - 3)
            duration = 8
            
            output_path = f"{output_dir}/highlight_{i}_{event['type']}.mp4"
            
            subprocess.run([
                'ffmpeg', '-ss', str(start_time),
                '-i', video_path,
                '-t', str(duration),
                '-c:v', 'libx264', '-preset', 'fast',
                '-crf', '23',
                '-c:a', 'aac',
                '-y', output_path
            ], check=True, capture_output=True)
            
            highlights.append({
                'type': event['type'],
                'timestamp_start': start_time,
                'timestamp_end': start_time + duration,
                'clip_path': output_path,
                'confidence': event.get('confidence', 0)
            })
        
        return highlights
```

---

## Step 9: Movement Heatmap Generation

```python
import cv2
import numpy as np
from PIL import Image

class HeatmapGenerator:
    def __init__(self, pitch_template_path: str = 'assets/pitch_template.png'):
        self.pitch = cv2.imread(pitch_template_path)
        self.pitch_h, self.pitch_w = self.pitch.shape[:2]
    
    def generate(self, player_positions: list, 
                 frame_width: int, frame_height: int) -> np.ndarray:
        """
        Generate a heatmap of player positions overlaid on a pitch template.
        
        Assumes a roughly side-on camera view.
        Maps frame coordinates to pitch coordinates via simple linear mapping.
        """
        # Create blank heatmap
        heatmap = np.zeros((self.pitch_h, self.pitch_w), dtype=np.float32)
        
        for pos in player_positions:
            if pos is None:
                continue
            
            # Map frame coords to pitch coords (simple linear mapping)
            pitch_x = int(pos[0] / frame_width * self.pitch_w)
            pitch_y = int(pos[1] / frame_height * self.pitch_h)
            
            # Clamp to pitch boundaries
            pitch_x = max(0, min(self.pitch_w - 1, pitch_x))
            pitch_y = max(0, min(self.pitch_h - 1, pitch_y))
            
            # Add gaussian blur at position for smooth heatmap
            cv2.circle(heatmap, (pitch_x, pitch_y), 15, 1.0, -1)
        
        # Apply Gaussian blur for smoothing
        heatmap = cv2.GaussianBlur(heatmap, (51, 51), 0)
        
        # Normalize to 0-255
        if heatmap.max() > 0:
            heatmap = (heatmap / heatmap.max() * 255).astype(np.uint8)
        
        # Apply color map
        heatmap_colored = cv2.applyColorMap(heatmap, cv2.COLORMAP_JET)
        
        # Overlay on pitch template
        alpha = 0.6
        overlay = cv2.addWeighted(self.pitch, 1 - alpha, 
                                  heatmap_colored, alpha, 0)
        
        return overlay
```

---

## Performance Benchmarks

### Processing Time Targets (45-minute video, NVIDIA T4 GPU)

| Step | Target Time | Notes |
|---|---|---|
| Download from S3 | 30–60s | Depends on file size (1–2GB) |
| Frame extraction (5fps) | 60–120s | FFmpeg, ~13,500 frames |
| Object detection (batch) | 300–400s | YOLOv8s, batch size 8 |
| Tracking | 60–90s | ByteTrack, CPU-bound |
| Event detection | 10–20s | Rule-based, fast |
| Metric calculation | 5–10s | NumPy operations |
| Score generation | < 1s | Formula application |
| Highlight extraction | 60–120s | FFmpeg, 5–10 clips |
| Heatmap generation | 10–20s | OpenCV rendering |
| Upload results to S3 | 10–30s | Highlights + heatmap |
| **Total** | **~10–15 minutes** | **Target: < 20 min** |

### Accuracy Targets (MVP)

| Metric | Target | Measurement |
|---|---|---|
| Person detection | 85% precision | Manual count vs detected in 100 sample frames |
| Ball detection | 65% precision | Ball visible frames vs detected |
| Player tracking consistency | 70% | Track ID stability over 100 frames |
| Shot detection | 60% recall | Detected vs actual shots in 10 test videos |
| Goal detection | 70% recall | Detected vs actual goals in 10 test videos |
| Distance estimate accuracy | ±30% | Compared to GPS data where available |

---

## Model Improvement Roadmap

### MVP (Weeks 3–7)
- Use pre-trained YOLOv8s for persons
- Fine-tune YOLOv8s for ball detection on SoccerNet data
- Rule-based event detection with conservative thresholds
- Simple pixel-to-meter conversion

### Phase 2 (Month 4–6)
- Fine-tune on our own collected data (user feedback loop)
- Add MediaPipe pose estimation for body movement analysis
- Improve pitch homography transform for accurate distance measurement
- Train pass detection classifier (player → ball → player sequences)

### Phase 3 (Month 7–12)
- Custom event detection model trained on labeled events
- Multi-camera support
- Formation detection
- Tactical movement analysis
- Real-time processing for live streaming

---

## Known Limitations (Honest Assessment)

| Limitation | Impact | Workaround |
|---|---|---|
| Single camera, fixed angle assumed | Metrics accuracy degrades with moving cameras | Provide recording guidelines; reject handheld shaky footage |
| Jersey number detection is unreliable | May track wrong player | Semi-automatic: user confirms player in initial frames |
| Ball often invisible (small, fast, occluded) | Possession and shot detection suffers | Interpolate ball position, accept gaps in tracking |
| Distance is an estimate, not GPS-accurate | Cannot replace wearable data | Label as "estimated distance", don't claim GPS accuracy |
| No understanding of game context (offside, fouls) | Cannot detect nuanced events | Focus on physical metrics first |
| Night/poor lighting degrades detection | Lower accuracy on evening matches | Reject videos below brightness threshold |
| Crowded scenes cause tracking failures | Player switches, lost tracks | Use re-identification, accept lower consistency |

---

## Dependencies & Costs

### Python Dependencies

```txt
# requirements.txt
ultralytics==8.1.0      # YOLOv8
opencv-python==4.9.0     # Video/image processing
numpy==1.26.0            # Numerical computing
torch==2.2.0             # PyTorch (GPU)
torchvision==0.17.0
boxmot==10.0.0           # ByteTrack and other trackers
Pillow==10.2.0           # Image processing
boto3==1.34.0            # AWS S3
redis==5.0.0             # Job queue
psycopg2-binary==2.9.9   # PostgreSQL
ffmpeg-python==0.2.0     # FFmpeg wrapper
scipy==1.12.0            # Scientific computing
```

### GPU Compute Costs

| Instance | GPU | Cost (On-Demand) | Cost (Spot) | Videos/Hour |
|---|---|---|---|---|
| g4dn.xlarge | NVIDIA T4 (16GB) | $0.526/hr | $0.16/hr | 3–4 |
| g5.xlarge | NVIDIA A10G (24GB) | $1.006/hr | $0.30/hr | 5–6 |

**MVP Strategy**: Use **g4dn.xlarge spot instances** at ~$0.16/hr. Process during off-peak hours. Monthly cost for ~500 videos: **~$20–40**.
