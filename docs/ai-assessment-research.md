# AI-Assisted Movement Assessment — Research & Recommendation

*Stretch-goal deliverable: feasibility of automating movement quality scoring from the videos employees already upload through the portal.*

## Summary recommendation

**Feasible and worth pursuing, in two steps.** Start with **MediaPipe Pose (BlazePose) running server-side on uploaded videos** to extract joint angles and flag basic movement faults as a *practitioner aid* — not an autonomous scorer. Graduate to automated scoring only after collecting a few hundred practitioner-scored assessments through the portal, which become the training/validation set. Do not attempt fully automated, employee-facing scoring first: the clinical, liability, and trust risks outweigh the effort savings.

## Technology options evaluated

| Option | What it is | Strengths | Weaknesses | Fit |
| --- | --- | --- | --- | --- |
| **MediaPipe Pose (BlazePose)** | Google's 33-landmark 3D pose estimator; runs on CPU, in-browser (JS/WASM) or server (Python) | Free, permissive license, actively maintained, 3D z-estimates, easy joint-angle math, real-time capable | Single person only; z-depth is approximate; struggles with occlusion/loose clothing | **Best first choice** — matches single-subject assessment videos |
| **MoveNet (Lightning/Thunder)** | Google's 17-keypoint 2D estimator (TensorFlow) | Very fast, robust to motion blur, excellent for real-time in-app feedback | 2D only (17 keypoints) — limited for angle-based quality scoring | Good later for **live in-app capture guidance** |
| **OpenPose** | CMU's multi-person estimator (body/hands/face) | Multi-person, research standard, hand/foot detail | GPU-hungry, heavyweight, restrictive license for commercial use (paid), aging | Poor fit — license alone disqualifies it |
| **Commercial APIs / SDKs** (e.g. specialized PT/ergonomics vendors) | Hosted movement-analysis products | Fast to market, validated scoring models | Cost per assessment, data leaves our platform, differentiation lost | Fallback if in-house scoring stalls |

## Proposed approach

1. **Instrument (low effort, immediate value).** Post-upload pipeline: extract frames → MediaPipe Pose → per-frame landmarks → derived metrics (hip/knee/ankle angles, spine flexion, left-right asymmetry, rep tempo, range of motion). Show these as an overlay + metric panel on the **admin review page** next to the video. Practitioner remains the scorer; the tool cuts review time.
2. **Learn (medium effort).** Every review in the portal already captures a 0–100 practitioner score. Correlate stored metrics with those scores; per assessment type, fit a simple interpretable model (rules or regression) once ~200–500 scored examples exist.
3. **Assist, then automate (later).** Surface a suggested score to practitioners; measure agreement. Only when agreement is consistently high should auto-scoring reach employees, and even then framed as "movement metrics," not medical judgment.

## Risks

- **Clinical/liability**: an automated "score" can be read as medical advice; wrong guidance on an injured worker is a serious liability. Mitigation: practitioner-in-the-loop as above; clear disclaimers.
- **Accuracy in the field**: warehouse clothing, PPE, cluttered backgrounds and phone-camera angles degrade pose quality. Mitigation: in-app capture guidance (framing, side view — MoveNet real-time hints), and confidence thresholds that route low-quality videos to manual review.
- **Privacy**: pose data is biometric-adjacent; videos are sensitive workplace footage. Mitigation: process server-side within our infrastructure (MediaPipe requires no third-party API), retain landmarks not raw frames where possible, document in the privacy policy.
- **Bias/generalization**: models trained on gym-quality data may underperform for diverse body types and mobility levels — validate per population before trusting scores.

## Implementation effort (rough)

| Milestone | Effort |
| --- | --- |
| Server-side MediaPipe pipeline + metrics stored per video | 2–3 weeks |
| Admin review overlay (skeleton + angles on the video player) | 1–2 weeks |
| Metric ↔ practitioner-score analysis & suggested scores | 2–4 weeks, gated on data volume |
| In-app live capture guidance (MoveNet) | 3–4 weeks, mobile team |

## Verdict

The portal built in Phase 2 is exactly the data-collection engine this initiative needs — every reviewed video with a practitioner score is free training data. Recommend approving milestone 1 (pipeline + admin overlay) as the next engineering investment after production hardening.
