JointCue
Fusing native detail and low-resolution previews for budgeted video inspection
Research project · Shandong University
https://li7forward.github.io/jointcue/

These eight files contain aggregate measurements from the study. Each comparison
uses a common evaluation population. Scores and intervals are rounded for export.
All coordinates and frame numbers in the illustrations start at zero.

How reads are selected
----------------------
Divide a frame into 4 rows and 8 columns. A read sends one of the 32 tiles to a
high-resolution detector. The preview scheduler assigns a count to each frame in
a block of around 200 frames, using response strength and estimated duration.
Its provisional locations receive no coverage credit.

For a given tile, q is a score from native luminance features and s is the
strongest calibrated family response on a 384 by 216 colour preview. The joint
field is v = sqrt(q*s). To score an available read at time t, find every time j
already selected in this screen cell. For each j, take the minimum of v over the
closed interval between j and t. Credit C is the largest such minimum, or zero
when nothing in the cell has been selected. Choose the feasible read with the
largest v - C, update the credit, and repeat until the counts are filled.

This counts connected response intervals at each score level and integrates
coverage over levels. Runs at a fixed screen location do not assign cross-frame
physical identities. The selection can use later views inside the current block.

Bridge files
------------
26 recordings and 31,147 frames enter the read and timing accounts. Inspectors
registered 207 tracks in 14 recordings from six acquisition groups. One file,
0036, accounts for 118 tracks. There are 41,218 point observations on 41,019
track-frame pairs. The inventory is retrospective and incomplete. Two points
outside the four response families remain in the denominator. A registration is
local to a recording. Reappearances across flights can refer to the same object.

R = ResNet-18 feature pyramid. M = MobileNetV3-Small. Both readers were
separately trained on the same dacl10k split. R supplies the colour preview
for both readers. The plan stays fixed when the final reader changes.
Uniform, Katna, AliceVision, CTVSum and Facility are full-frame adaptations.
MMR, DPP and Gaussian Soft-NMS share the JointCue input scores and frame counts.
At nominal 1%, 2% and 4%, the policies spend 9,920, 19,968 and 39,840 reads.
The 2% comparison pays for 624 complete frames or an equal number of tile reads.

bridge.csv
  budget is the nominal percentage. n is the number of registered tracks.
  read counts tracks whose tile was read at a registered time.
  opportunity counts tracks with a matching dense detector response at any
  registered point, before selection.
  timed counts tracks with a response at a time assigned at least one read.
  hit counts tracks with a read at the correct time and location AND a matching
  detector response at the point. Multiple hits on a track count only once.
  The two partial outcomes read and timed need not be nested.

pairs.csv
  JointCue minus each control in percentage points. gain_pp, low and high
  report the observed difference and paired 95% percentile interval, with
  20,000 resamples of six acquisition groups. groups_won and groups_lost
  exclude ties. gained and lost count discordant tracks. exact_p is the
  two-sided sign-flip probability over all 64 assignments of the group totals.
  Readers and budgets share footage.

ablation.csv
  2% budget. hit counts unique matched tracks. positive counts positive
  track-frame pairs. positive minus hit counts additional responses. Shift
  offsets the preview horizontally by half a frame. No discount ranks v alone.

timing.csv
  2% budget. One RTX 3090 per worker. Each reader and file has a common
  deadline from the archived measurement of uniformly paced tile service.
  paid is the number of tile outputs received on time, alerts counts tiles
  with any positive output, and hits counts matched tracks by the deadline.
  time is end-to-end seconds including late batches. deadline is the sum
  of per-file limits in seconds. Decoding, transfers, feature extraction,
  scheduling, selection and returning the masks are included. Alerts describe
  review load. An exhaustive false-positive rate cannot be computed here.

Tower and road files
--------------------
tower/responses.csv
  A second tower experiment on 26,986 frames in 135 windows. A run comprises
  consecutive positive detector outputs at the same screen cell. short means
  1 to 3 frames and longer means 4 or more. segments and hits count pooled
  runs and those reached by at least one read. macro is the average percentage
  across 37 source groups. The opening video is one 200-frame window from site
  JX, source frames 7227 through 7426 inclusive. Its four read plans each have
  128 actions, equivalent to four complete frames. Counts of response runs
  are separate from the 479 human review items and the bridge detections.

Tower fieldwork
  JX, JC and CX are study site codes. Review frame numbers in the gallery are
  local to each inspection window. Each short clip contains 75 frames at
  25 fps. Only the displayed reference frame carries a reviewer overlay.
  The LiDAR view shows a 2.5 to 104 m local span. Sampling retains a measured
  point per occupied 9 cm voxel in a band from 14 cm outside to 1.6 m inside
  the fitted wall, after centring each cross-section. Display coordinates
  are rounded to centimetres. No geographic coordinates, original scan files
  or camera-to-LiDAR extrinsic parameters are published. The selector takes
  video as its only input. The 3D view is for spatial context.

tower.csv and sites.csv
  479 inspectable items from a 600-item stratified blind review at three sites.
  read, hit and timed are identical here and count access to an accepted cell
  at an accepted time. pct is the weighted percentage using the original
  stratum size divided by the number sampled. sites.csv reports 2% only.
  The review includes identifiable normal structures.

views.csv
  123 clips in the published test split of Pothole Videos V2. Each contains
  48 frames. frames means the budget in whole-frame equivalents (32 reads
  each). For mask area A(t) and observed mask area a(t), hit_frames counts
  times with a(t)>0, peak = max a(t) / max A(t), and exposure = sum a(t) /
  sum A(t). These three measures are averaged over clips. The model receives
  a rectangular resize. The grid is mapped back to the original square mask.
  The web overlays use smaller display copies. Statistics use the originals.

Media and attribution
---------------------
Bridge excerpts: Natnael Taye Tsegaye, University of Maryland, 2026.
Curated Dataset and Inference Results for AI-Based Bridge Defect Detection
Using Images and Videos. https://doi.org/10.5281/zenodo.19268973

Road frames and masks: Muhammad Ihsan, Agus Harjoko, Muhammad Alfian Amrizal,
Pothole Videos, V2, 2023. https://doi.org/10.17632/5bwfg4v4cd.2

Both external datasets use CC BY 4.0.
https://creativecommons.org/licenses/by/4.0/
The web excerpts were resized, cropped or transcoded and annotated with our
measurements. Short tower excerpts illustrate the project. No full recordings or
individual review forms are included.
The bundled typefaces each carry the OFL notice in the fonts directory.
