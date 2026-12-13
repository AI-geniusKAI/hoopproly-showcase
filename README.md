# Hoopproly

I built Hoopproly to study basketball shots from a single camera. The iOS app records practice sessions. The macOS viewer lets me pause a shot, rotate the estimated 3D pose and check it against the original footage.

## When the wrist disappears

In a quick-release shot, the shooter's wrist briefly disappears from view. The 3D replay can still look smooth. How can I tell which part of that motion the tracker had to predict?

![Illustration of a jump shot at three stages, with a hidden wrist marked in the middle frame.](./shot-sequence.png)

*Illustration of the tracking problem. The dashed marker denotes an estimated wrist position.*

I built a viewer that keeps three views on the same video timestamp.

| View | What I inspect |
| --- | --- |
| Video with a 2D pose overlay | I zoom in and step through the shot. A yellow box marks a predicted wrist position. |
| 3D skeleton | I rotate the skeleton to inspect the estimated depth of the forearm relative to the torso. |
| 3D body | I check how the same joint positions affect the rendered posture. |

Both 3D views use the same joint estimates, so they can agree even when the depth is wrong. I can project the joints back onto the footage to check their image positions. If a frame has no usable 3D pose, the video stays visible and both 3D views flag the gap.

## Replay checks

I used a quick shot and a layup to test how the viewer handles specific frames.

| Case | Result |
| --- | --- |
| Seek to frames 35, 106, 109 and 110 of the quick shot | The video timestamp and selected pose passed the 2 ms synchronisation tolerance at each tested frame. Both 3D views showed the selected pose. |
| Pause at frame 45 of the layup | The video remained visible while both 3D views showed that the pose was missing. |
| Zoom, pan and resize the video | At two reference points, the overlay stayed within one macOS screen point of the video in the tested views. |

These checks measure timing and overlay alignment. Measuring 3D joint accuracy would require an independent reference.

## Can head motion help estimate release time?

An experimental iOS mode aligns AirPods motion samples with shot releases detected in video. It records head acceleration and angular velocity around each event.

My next experiment would compare video alone with video plus head motion on the same held-out shots. I would label the release time from an unobstructed reference view and score the two models separately for visible and occluded wrists. The models would receive the same recording timeline without access to the reference labels.

I would report both **median absolute timing error** and **the fraction of shots with an estimate**. This would reveal whether an apparent improvement came from skipping difficult shots.

## Implementation

I used SwiftUI for the interfaces, Apple Vision for single-camera pose estimation and RealityKit for the 3D views. This public showcase contains the project description and an illustration. The app source, model files and recordings remain private.
