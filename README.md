# Hoopproly

[**KAI**](https://github.com/AI-geniusKAI) · Computer Engineering at HKUST · [Interactive demo](https://ai-geniuskai.github.io/hoopproly-showcase/)

I built Hoopproly in Swift and SwiftUI to compare single-camera basketball footage with estimated 3D movement, frame by frame.

## Implementation

- **Player tracking.** On iOS, I link Apple Vision detections across frames. Users can lock on to a player, correct the selection or leave a gap when identity is uncertain.
- **Synchronised replay.** On macOS, I use AVFoundation timestamps to align the 2D overlay with two RealityKit views. The skeleton and body share a 17-joint pose and camera controls.
- **Temporal fitting.** I fit upper-body motion relative to the pelvis, giving less weight to outliers and uncertain detections. Standard smoothing uses roughly 105–150 ms on either side of each frame. The fit stops at gaps and skips segments shorter than three frames. Stored detections stay intact.

[![Hoopproly Replay on macOS showing the video overlay, 3D skeleton and body model on a shared timeline.](./docs/media/frames/shot.png)](https://ai-geniuskai.github.io/hoopproly-showcase/)

## Replay checks

I tested Replay 18.23 on two development clips.

### Smoothing and timing

I projected nine upper-body landmarks into a 936 × 904 pixel view with the virtual camera fixed at 90° and the 3D ball enabled. The table reports the root mean square of second differences in projected position across each clip.

| Clip | Frames | Off | Standard |
| --- | ---: | ---: | ---: |
| Curry | 105 | 12.253 px | 5.937 px |
| Quick Shot | 116 | 16.217 px | 8.057 px |

The measure includes genuine acceleration as well as jitter. On Quick Shot, I tracked the distance between the right shoulder and wrist over frames 55–74. With both settings, it first reached 90% of the unsmoothed peak at frame 59. With smoothing, the peak came **seven frames earlier**, at frame 67 instead of 74.

### Hand–ball alignment

With hand and foot detail enabled, I checked whether the gap between each modelled hand and the ball was within 10% of the ball’s radius. At least one hand met this criterion in all 54 frames with possession cues. Both hands met it in only **10 of the 22 frames** where I expected both to be close.

## Validation limits

These checks measure replay behaviour. They cannot establish physical contact or joint depth. My next step is to compare hip and knee flexion against an independent multi-camera reference on new players.

The application source and model files remain private.
