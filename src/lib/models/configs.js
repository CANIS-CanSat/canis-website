// Explode choreography, camera and part texts for the two models.
// Units are millimetres; +y is up. In the 2025 CanSat the main board faces -z
// and the camera +z. `at` is the part of the 0..1 animation a move runs in;
// engine.js describes the kinds of moves.

const OPEN = [0, 0.45];
const SPREAD = [0.35, 0.85];
const DETAIL = [0.55, 1];

// one entry for each of the DroneSat's four arms (or the motors on them)
const arms = (prefix, value) =>
  Object.fromEntries([1, 2, 3, 4].map((i) => [`${prefix}-${i}`, value]));

// DroneSat: the arms swing out, the propellers spin twice (neighbours in
// opposite directions, as on a quadcopter), then the arms come off the hub
const UNFOLD = { at: [0.02, 0.22], fold: -90 };
const DETACH = { at: [0.64, 0.91], out: 16 };
const ARM = [UNFOLD, DETACH];
const PROPS = Object.fromEntries(
  [1, 2, 3, 4].map((i) => [
    `prop-${i}`,
    [UNFOLD, { at: [0.23, 0.37], turn: i % 2 ? 720 : -720 }, DETACH],
  ])
);
// the lower body twists 45 degrees off its magnets (the bayonet lock), then
// it drops and the upper body lifts
const LOWER = [
  { at: [0.38, 0.5], spin: -45 }, // keep in step with TWIST below
  // just far enough for the camera and receiver to lift out under the lock disk
  { at: [0.5, 0.76], by: [0, -30, 0] },
];
const UPPER = [{ at: [0.5, 0.78], by: [0, 82, 0] }];
// the servo disk and the lock ring sit in the upper body like bayonets: they
// twist free with the lower body, so the upper body lifts off past them
const SERVO = [
  { at: [0.38, 0.5], spin: -45 },
  { at: [0.6, 0.87], by: [0, 14, 0] },
];
// last, the electronics come out of their slots
const LAST = [0.73, 0.98];
// The lower body's slots run along the diagonals: U along the battery, W
// across it (towards the receiver; the camera looks the other way).
// By then the lower body has twisted, so they are turned to match.
const TWIST = (-45 * Math.PI) / 180;
const turned = ([x, y, z]) => [
  x * Math.cos(TWIST) + z * Math.sin(TWIST),
  y,
  -x * Math.sin(TWIST) + z * Math.cos(TWIST),
];
const U = turned([Math.SQRT1_2, 0, -Math.SQRT1_2]);
const W = turned([-Math.SQRT1_2, 0, -Math.SQRT1_2]);
const out = (dir, mm) => dir.map((v) => v * mm);

export const MODELS = [
  {
    id: 'cansat-2025',
    year: 2025,
    name: 'model2025Name',
    url: 'models/cansat-2025.glb',
    // from the front-right, where the camera looks out of the lower body
    // same angle as the DroneSat, so the two cards look alike
    view: { azimuth: 35, elevation: 20, fov: 26, margin: 1.12 },
    moves: {
      'upper-body': [{ at: OPEN, by: [0, 100, 0] }],
      'lower-body': [{ at: OPEN, by: [0, -46, 0] }],
      cover: [{ at: OPEN, by: [0, -70, 0] }],
      cdh: [{ at: SPREAD, by: [0, 0, -26] }],
      feather: [
        { at: SPREAD, by: [0, 0, -26] },
        { at: DETAIL, by: [0, 0, -14] },
      ],
      gps: [
        { at: SPREAD, by: [0, 0, -26] },
        { at: DETAIL, by: [0, 0, -14] },
      ],
      radio: [{ at: SPREAD, by: [0, 0, -26] }],
      imu: [{ at: SPREAD, by: [0, 0, -26] }],
      rbf: [{ at: SPREAD, by: [0, 0, -26] }],
      buzzer: [{ at: SPREAD, by: [0, 0, -26] }],
      // slides up out of its slot in the top of the frame, just far enough to see
      battery: [{ at: DETAIL, by: [0, 20, 0] }],
      'osb-right': [{ at: SPREAD, by: [24, 0, 0] }],
      'osb-left': [{ at: SPREAD, by: [-24, 0, 0] }],
      // straight out of the frame first, then down a little
      'camera-block': [
        { at: [0.35, 0.7], by: [0, 0, 16] },
        { at: [0.7, 0.85], by: [0, -4, 0] },
      ],
      camera: [
        { at: [0.35, 0.7], by: [0, 0, 16] },
        { at: [0.7, 0.85], by: [0, -4, 0] },
        // off the sloping face, along its normal
        { at: DETAIL, by: [0, -3.8, 11.4] },
      ],
      'airtag-holder': [{ at: SPREAD, by: [0, 10, 16] }],
      airtag: [
        { at: SPREAD, by: [0, 10, 16] },
        { at: DETAIL, by: [0, 0, 16] },
      ],
    },
    // part id -> text key under common.parts2025
    labels: {
      'upper-body': 'upperBody',
      'lower-body': 'lowerBody',
      frame: 'frame',
      cdh: 'cdh',
      feather: 'feather',
      gps: 'gps',
      radio: 'radio',
      imu: 'imu',
      rbf: 'rbf',
      buzzer: 'buzzer',
      'osb-left': 'osb',
      'osb-right': 'osb',
      battery: 'battery',
      camera: 'camera',
      'camera-block': 'cameraBlock',
      'airtag-holder': 'airtagHolder',
      airtag: 'airtag',
      cover: 'cover',
    },
  },
  {
    id: 'dronesat-2026',
    year: 2026,
    name: 'model2026Name',
    url: 'models/dronesat-2026.glb',
    // As in the video: the arms swing out, the propellers spin, the lower
    // body twists off its magnets and drops, the upper body lifts, then the
    // arms come off the hub, while the whole DroneSat turns.
    view: { azimuth: 35, elevation: 20, fov: 26, margin: 1.12, duration: 5.4 },
    turntable: { at: [0.2, 1], deg: 150 },
    moves: {
      ...arms('arm', ARM),
      ...arms('motor', ARM),
      ...PROPS,
      'lower-body': LOWER,
      // The battery slides out of the open side first; then the flow sensor
      // lifts out of the floor and the camera backs out of its hole and
      // lifts out, both through the battery's empty pocket. Every path here
      // was checked against the bodies' geometry, so nothing passes through.
      battery: [...LOWER, { at: [0.66, 0.8], by: out(U, 58) }],
      flow: [...LOWER, { at: [0.8, 0.92], by: [0, 20, 0] }],
      camera: [
        ...LOWER,
        { at: [0.8, 0.89], by: out(W, 15) },
        { at: [0.89, 0.99], by: [0, 36, 0] },
      ],
      receiver: [...LOWER, { at: LAST, by: [0, 24, 0] }],
      'upper-body': UPPER,
      gps: [...UPPER, { at: LAST, by: [0, -26, 0] }],
      // below the lifted upper body, above the arms
      fc: [...UPPER, { at: LAST, by: [0, -54, 0] }],
      vtx: [...UPPER, { at: LAST, by: [0, -56, 0] }],
      'servo-mount': SERVO,
      servos: SERVO,
      lock: [
        { at: [0.38, 0.5], spin: 40 },
        { at: [0.6, 0.87], by: [0, -2, 0] },
      ],
    },
    labels: {
      'upper-body': 'upperBody',
      ...arms('arm', 'arm'),
      ...arms('motor', 'motor'),
      ...arms('prop', 'motor'),
      'servo-mount': 'servoMount',
      servos: 'servos',
      lock: 'lock',
      'lower-body': 'lowerBody',
      battery: 'battery',
      flow: 'flow',
      camera: 'camera',
      receiver: 'receiver',
      gps: 'gps',
      fc: 'fc',
      vtx: 'vtx',
    },
  },
];
