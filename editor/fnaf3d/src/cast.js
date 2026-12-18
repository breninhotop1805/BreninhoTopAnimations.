// Elenco: carrega cada personagem ja normalizado (ossos bip_*, altura em metros, frente +Z) + configuracao de rosto.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Char } from './rig.js';
import { SpecGloss } from './specgloss.js';
import { autoRig, renameBones } from './autorig.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const loader = new GLTFLoader(); loader.register(p => SpecGloss(p));
export const loadGLB = u => new Promise((res, rej) => loader.load(u, res, undefined, rej));
const mirror = (j, k, [x, y, z]) => { j[k + 'L'] = [x, y, z]; };

const WFOXY = {
  joints: { pelvis: [0, 11.4, -0.7], sp: [0, 13.2, -0.7], chest: [0, 17.9, -0.8], neck0: [0, 18.9, -0.8], head0: [0, 20.5, -0.6], headTop: [0, 24.5, -0.3],
    jaw0: [0, 20.4, -0.4], jawTip: [0, 20, 4.2],
    shL: [2.8, 17.9, -0.8], elL: [6.85, 17.9, -0.8], wrL: [10.3, 17.8, -0.6], tipL: [13.3, 17, -0.6],
    shR: [-2.8, 17.9, -0.8], elR: [-6.85, 17.9, -0.8], wrR: [-10.3, 17.8, -0.8], tipR: [-14.9, 17.5, -0.8],
    hipL: [1.47, 11.2, -0.72], knL: [1.78, 6.25, -0.48], anL: [2.1, 1.12, -0.88], toeL: [2.3, 0.4, 3.3],
    hipR: [-1.47, 11.2, -0.72], knR: [-1.78, 6.25, -0.48], anR: [-2.1, 1.12, -0.88], toeR: [-2.3, 0.4, 3.3],
    eyeL: [0.98, 22.52, 0.52], eyeR: [-0.84, 22.52, 0.52], earLb: [1.0, 22.9, -0.2], earLt: [2.75, 24.5, -0.3], earRb: [-1.8, 23.2, -0.5], earRt: [-4.8, 25, -0.5] },
  rigid: {
    bip_jaw: ['TEMP_WitheredFoxymo000_Teeth', 'TEMP_WitheredFoxymo002_', 'TEMP_WitheredFoxymo031_'],
    bip_eyelid_L: ['TEMP_WitheredFoxymo060_'], bip_eyelid_R: ['TEMP_WitheredFoxymo013_'],
    bip_eye_L: ['TEMP_WitheredFoxymo012_Eyes'], bip_eye_R: ['TEMP_WitheredFoxymo072_Eyes'],
    bip_ear_L: ['RIG_WitheredFoxymo001_', 'TEMP_WitheredFoxymo032', 'TEMP_WitheredFoxymo033', 'TEMP_WitheredFoxymo024'], bip_ear_R: ['TEMP_WitheredFoxymo003_'],
    bip_head: ['TEMP_WitheredFoxymo028_', 'TEMP_WitheredFoxymo007_Teeth', 'TEMP_WitheredFoxymo005_Black', 'TEMP_WitheredFoxymo004_Black', 'TEMP_WitheredFoxymo006_Black',
      'TEMP_WitheredFoxymo062', 'TEMP_WitheredFoxymo061', 'TEMP_WitheredFoxymo048', 'TEMP_WitheredFoxymo029', 'TEMP_WitheredFoxymo019', 'TEMP_WitheredFoxymo011',
      'NurbsPath026', 'NurbsPath027', 'NurbsPath001', 'NurbsPath028', 'NurbsPath019', 'TEMP_WitheredFoxymo045', 'TEMP_WitheredFoxymo020'],
    bip_hand_R: ['TEMP_WitheredFoxymo015_Hook', 'TEMP_WitheredFoxymo014_Hook'],
  }, sigma: 0.6, mech: true,
};
const YENNDO = {
  joints: { pelvis: [-1, 8.8, 0], sp: [-1, 10.5, 0], chest: [-1, 13.4, -0.2], neck0: [-1, 14.6, -0.3], head0: [-1, 15.9, -0.3], headTop: [-1, 19.8, -0.2],
    jaw0: [-1, 15.85, -0.7], jawTip: [-1, 15.1, 1.7],
    shL: [1.6, 13.4, -0.3], elL: [4.66, 13.4, -0.2], wrL: [7.61, 13.5, 0], tipL: [11.17, 13.5, 0],
    shR: [-3.6, 13.4, -0.3], elR: [-6.67, 13.4, -0.3], wrR: [-9.52, 13.5, -0.2], tipR: [-13.07, 13.6, -0.2],
    hipL: [0.45, 8.0, 0.1], knL: [0.45, 5.0, 0.2], anL: [0.5, 1.55, 0.4], toeL: [0.6, 0.4, 3.0],
    hipR: [-2.45, 8.0, 0.1], knR: [-2.45, 5.0, 0.2], anR: [-2.5, 1.55, 0.4], toeR: [-2.6, 0.4, 3.0],
    eyeL: [-0.21, 17.6, 0.9], eyeR: [-1.84, 17.6, 0.9], earLb: [1.1, 18.0, 0.1], earLt: [1.74, 18.6, 0.1], earRb: [-3.1, 18.0, 0.1], earRt: [-3.76, 18.6, 0.1] },
  rigid: { bip_jaw: ['Object_274', 'Object_276', 'Object_278'], bip_head: ['Object_281', 'Object_283', 'Object_285', 'Object_252', 'Object_256', 'Object_266', 'Object_270'],
    bip_eye_L: ['Object_246', 'Object_248'], bip_eye_R: ['Object_262', 'Object_260'], bip_ear_L: ['Object_226', 'Object_228', 'Object_232'], bip_ear_R: ['Object_236', 'Object_238', 'Object_242'] },
  sigma: 0.5, mech: true,
};
const NMARI = {
  joints: { pelvis: [0, 148, 0], sp: [0, 168, 0], chest: [0, 215, 0], neck0: [0, 226, 0], head0: [0, 234, 2], headTop: [0, 273, 0],
    shL: [19, 226, 0], elL: [76, 226, 0], wrL: [125, 226, 0], tipL: [161, 226, 0], shR: [-19, 226, 0], elR: [-76, 226, 0], wrR: [-125, 226, 0], tipR: [-161, 226, 0],
    hipL: [7, 146, 0], knL: [7.3, 85, 0], anL: [7, 12, 0], toeL: [7, 0.9, 3], hipR: [-7, 146, 0], knR: [-7.3, 85, 0], anR: [-7, 12, 0], toeR: [-7, 0.9, 3],
    eyeL: [5, 247, 19], eyeR: [-5, 247, 19] },
  rigid: { bip_head: ['Object_2', 'Object_3', 'Object_4', 'Object_5', 'Object_6', 'Object_7', 'Object_8', 'Object_12', 'Object_13'] },
  sigma: 6, mech: false,
};
// video 8: Crying Child (Evan) - estatico, A-pose, frente +Z, esquerda +X, unidades ~cm (62 de altura)
const CCHILD = {
  joints: { pelvis: [0, 32.5, -0.2], sp: [0, 38, -0.3], chest: [0, 46, -0.4], neck0: [0, 48.6, -0.2], head0: [0, 51.2, 0], headTop: [0, 62, 0],
    shL: [8.3, 45.2, -1.3], elL: [13.6, 38, -1.3], wrL: [18.1, 32.4, -0.8], tipL: [19.9, 29.5, 0.2],
    shR: [-8.3, 45.2, -1.3], elR: [-13.6, 38, -1.3], wrR: [-18.1, 32.4, -0.8], tipR: [-19.9, 29.5, 0.2],
    hipL: [3.7, 31.5, -0.3], knL: [3.7, 18, 0.2], anL: [3.8, 4.4, -1.2], toeL: [3.9, 1, 6.5],
    hipR: [-3.7, 31.5, -0.3], knR: [-3.7, 18, 0.2], anR: [-3.8, 4.4, -1.2], toeR: [-3.9, 1, 6.5],
    eyeL: [1.1, 56.2, 3.2], eyeR: [-1.1, 56.2, 3.2] },
  rigid: { bip_head: ['Hair', 'Teeth', 'Eyes', 'MaleBase'] }, sigma: 2.2 };
function bonesFor(spec, { jaw = false, ears = false, lids = false } = {}) {
  const b = [['bip_pelvis', null, 'pelvis', 'sp'], ['bip_spine', 'bip_pelvis', 'sp', 'chest'], ['bip_neck', 'bip_spine', 'neck0', 'head0'], ['bip_head', 'bip_neck', 'head0', 'headTop'],
    ['bip_eye_L', 'bip_head', 'eyeL', 'eyeL', { noAuto: 1 }], ['bip_eye_R', 'bip_head', 'eyeR', 'eyeR', { noAuto: 1 }]];
  if (jaw) b.push(['bip_jaw', 'bip_head', 'jaw0', 'jawTip', { noAuto: 1 }]);
  if (lids) b.push(['bip_eyelid_L', 'bip_head', 'eyeL', 'eyeL', { noAuto: 1 }], ['bip_eyelid_R', 'bip_head', 'eyeR', 'eyeR', { noAuto: 1 }]);
  if (ears) b.push(['bip_ear_L', 'bip_head', 'earLb', 'earLt', { noAuto: 1 }], ['bip_ear_R', 'bip_head', 'earRb', 'earRt', { noAuto: 1 }]);
  for (const s of ['L', 'R']) b.push(['bip_upperarm_' + s, 'bip_spine', 'sh' + s, 'el' + s], ['bip_lowerarm_' + s, 'bip_upperarm_' + s, 'el' + s, 'wr' + s], ['bip_hand_' + s, 'bip_lowerarm_' + s, 'wr' + s, 'tip' + s],
    ['bip_hip_' + s, 'bip_pelvis', 'hip' + s, 'kn' + s], ['bip_knee_' + s, 'bip_hip_' + s, 'kn' + s, 'an' + s], ['bip_foot_' + s, 'bip_knee_' + s, 'an' + s, 'toe' + s]);
  return { ...spec, bones: b };
}
// rosto: palpebras (eixo, angulo fechado), sobrancelhas, olhos; calibrado por personagem
export const FACE = {
  freddy: { lids: [['bip_eyelid_L', 1], ['bip_eyelid_R', 1]], lidAng: 0.9, brows: ['bip_eyebrow_L', 'bip_eyebrow_R'], eyes: ['bip_eye_L', 'bip_eye_R'] },
  bonnie: { lids: [['bip_eyelid_0_L', 1], ['bip_eyelid_0_R', 1], ['bip_eyelid_1_L', -0.4], ['bip_eyelid_1_R', -0.4]], lidAng: 0.9, brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] },
  chica: { lids: [['bip_eyeLid_0_L', 1], ['bip_eyeLid_0_R', 1], ['bip_eyeLid_1_L', -0.4], ['bip_eyeLid_1_R', -0.4]], lidAng: 0.9, brows: ['bip_eyebrow_L', 'bip_eyebrow_R'], eyes: ['bip_eye_L', 'bip_eye_R'] },
  foxy: { lids: [['bip_eyelid_L', 1], ['bip_eyelid_R', 1]], lidAng: 0.9, brows: ['bip_eyebrow_L', 'bip_eyebrow_R'], eyes: ['bip_eye_L', 'bip_eye_R'] },
  pfoxy: { lids: [['bip_eyelid_L', 1], ['bip_eyelid_R', 1]], lidAng: 0.9, brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] },
  wfoxy: { lids: [['bip_eyelid_L', 1], ['bip_eyelid_R', 1]], lidAng: 1.0, brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] },
  yenndo: { lids: [], brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] },
  puppet: { lids: [], brows: [], eyes: [] },
  nmarionne: { lids: [], brows: [], eyes: [] },
  bb: { lids: [['bip_eyelid_L', 1], ['bip_eyelid_R', 1]], lidAng: 0.9, brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] },
  springtrap: { lids: [['bip_eyelid_L', 1], ['bip_eyelid_R', 1]], lidAng: 0.9, brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] },
  nfredbear: { lids: [['bip_eyelid_L', 1], ['bip_eyelid_R', 1]], lidAng: 0.9, brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] },
  pfreddy: { lids: [], brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] },
  baby: { lids: [], brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] },
  ennard: { lids: [], brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] },
  mike: { lids: [], brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] },
  afton: { lids: [], brows: [], eyes: [] },
  tfreddy: { lids: [], brows: [], eyes: [] },
  tbonnie: { lids: [], brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] },
  tchica: { lids: [], brows: ['bip_eyebrow_L', 'bip_eyebrow_R'], eyes: ['bip_eye_L', 'bip_eye_R'] },
  mangle: { lids: [], brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] },
  endo: { lids: [['bip_eyelid_L', 1], ['bip_eyelid_R', 1]], lidAng: 0.9, brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] },
  fredbear: { lids: [], brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] },
  sbonnie: { lids: [], brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] },
  charlie: { lids: [], brows: [], eyes: [] },
  gbonnie: { lids: [], brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] }, bonnie_broken: { lids: [], brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] }, monty: { lids: [], brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] },
  gfreddy: { lids: [], brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] }, gchica: { lids: [], brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] }, roxy: { lids: [], brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] }, cassie: { lids: [], brows: [], eyes: ['bip_eye_L', 'bip_eye_R'] },
};
// ---- elenco do video 2: renomeia ossos para bip_* (nome curto sanitizado, sem sufixo numerico) ----
const RN = {
  bb: { Hip_Bn: 'bip_pelvis', Neck_Bn: 'bip_spine', Head_Bn: 'bip_head', L_Eye_Bn: 'bip_eye_L', R_Eye_Bn: 'bip_eye_R', L_UpperLid_Bn: 'bip_eyelid_L', R_UpperLid_Bn: 'bip_eyelid_R',
    L_Arm_01_Bn: 'bip_upperarm_L', L_Arm_02_Bn: 'bip_lowerarm_L', L_Arm_03_Bn: 'bip_hand_L', R_Arm_01_Bn: 'bip_upperarm_R', R_Arm_02_Bn: 'bip_lowerarm_R', R_Arm_03_Bn: 'bip_hand_R',
    L_Leg_01_Bn: 'bip_hip_L', L_Leg_02_Bn: 'bip_knee_L', L_Leg_03_Bn: 'bip_foot_L', R_Leg_01_Bn: 'bip_hip_R', R_Leg_02_Bn: 'bip_knee_R', R_Leg_03_Bn: 'bip_foot_R' },
  springtrap: { Waist: 'bip_pelvis', Torso: 'bip_spine', Neck: 'bip_neck', Head: 'bip_head', EyeR: 'bip_eye_R', EyeL: 'bip_eye_L', UpperEyelidR: 'bip_eyelid_R', UpperEyelidL: 'bip_eyelid_L', Jaw: 'bip_jaw',
    Arm_01R: 'bip_upperarm_R', Arm_02R: 'bip_lowerarm_R', HandR: 'bip_hand_R', Arm_01L: 'bip_upperarm_L', Arm_02L: 'bip_lowerarm_L', HandL: 'bip_hand_L',
    Leg_01R: 'bip_hip_R', Leg_02R: 'bip_knee_R', FootR: 'bip_foot_R', Leg_01L: 'bip_hip_L', Leg_02L: 'bip_knee_L', FootL: 'bip_foot_L', Ear_01R: 'bip_ear_R', Ear_01L: 'bip_ear_L' },
  nfredbear: { bip_pelvis_NFBRig: 'bip_pelvis', bip_spine_NFBRig: 'bip_spine', bip_neck_NFBRig: 'bip_neck', bip_head_NFBRig: 'bip_head', bip_jaw_NFBRig: 'bip_jaw', bip_endojaw1_NFBRig: 'bip_endojaw',
    bip_eyeL_NFBRig: 'bip_eye_L', bip_eyeR_NFBRig: 'bip_eye_R', bip_eyelidL1_NFBRig: 'bip_eyelid_L', bip_eyelidR1_NFBRig: 'bip_eyelid_R', bip_earL_NFBRig: 'bip_ear_L', bip_earR_NFBRig: 'bip_ear_R',
    bip_upperArmL_NFBRig: 'bip_upperarm_L', bip_lowerArmL_NFBRig: 'bip_lowerarm_L', bip_handL_NFBRig: 'bip_hand_L', bip_upperArmR_NFBRig: 'bip_upperarm_R', bip_lowerArmR_NFBRig: 'bip_lowerarm_R', bip_handR_NFBRig: 'bip_hand_R',
    bip_upperLegL_NFBRig: 'bip_hip_L', bip_lowerLegL_NFBRig: 'bip_knee_L', bip_footL_NFBRig: 'bip_foot_L', bip_upperLegR_NFBRig: 'bip_hip_R', bip_lowerLegR_NFBRig: 'bip_knee_R', bip_footR_NFBRig: 'bip_foot_R' },
  pfreddy: { ValveBipedBip01_Pelvis: 'bip_pelvis', ValveBipedBip01_Spine: 'bip_spine', ValveBipedBip01_Neck: 'bip_neck', Head: 'bip_head', EyeR: 'bip_eye_R', EyeL: 'bip_eye_L', Jaw: 'bip_jaw',
    ValveBipedBip01_R_UpperArm: 'bip_upperarm_R', ValveBipedBip01_R_ForeArm: 'bip_lowerarm_R', ValveBipedBip01_R_Hand: 'bip_hand_R', ValveBipedBip01_L_UpperArm: 'bip_upperarm_L', ValveBipedBip01_L_ForeArm: 'bip_lowerarm_L', ValveBipedBip01_L_Hand: 'bip_hand_L',
    ValveBipedBip01_R_Thigh: 'bip_hip_R', ValveBipedBip01_R_Calf: 'bip_knee_R', ValveBipedBip01_R_Foot: 'bip_foot_R', ValveBipedBip01_L_Thigh: 'bip_hip_L', ValveBipedBip01_L_Calf: 'bip_knee_L', ValveBipedBip01_L_Foot: 'bip_foot_L' },
  baby: { Bone_Armature: 'bip_pelvis', Bone001_Armature: 'bip_spine', Bone002_Armature: 'bip_head', Bone002_L_Armature: 'bip_eye_R', Bone002_R_Armature: 'bip_eye_L',
    Bone001_L001_Armature: 'bip_upperarm_L', Bone001_L002_Armature: 'bip_lowerarm_L', Bone001_L003_Armature: 'bip_hand_L', Bone001_R001_Armature: 'bip_upperarm_R', Bone001_R002_Armature: 'bip_lowerarm_R', Bone001_R003_Armature: 'bip_hand_R',
    Bone_L_Armature: 'bip_hip_L', Bone_L001_Armature: 'bip_knee_L', Bone_L002_Armature: 'bip_foot_L', Bone_R_Armature: 'bip_hip_R', Bone_R001_Armature: 'bip_knee_R', Bone_R002_Armature: 'bip_foot_R' },
  ennard: { Root_jnt: 'bip_pelvis', Spine2_jnt: 'bip_spine', Neck_jnt: 'bip_neck', Head_jnt: 'bip_head', L_Eye_jnt: 'bip_eye_L', R_Eye_jnt: 'bip_eye_R', Jaw_jnt: 'bip_jaw' },
  mike: {},
  // Toy Freddy (pecas rigidas presas em Bone.NNN): bacia, coluna, pescoco, cabeca, mandibula, olhos, bracos, pernas
  tfreddy: { Bone_Armature: 'bip_pelvis', Bone001_Armature: 'bip_spine', Bone002_Armature: 'bip_neck', Bone003_Armature: 'bip_head', Bone008_Armature: 'bip_jaw', Bone005_Armature: 'bip_hat',
    Bone006_Armature: 'bip_ear_R', Bone007_Armature: 'bip_ear_L', Bone010_Armature: 'bip_eye_R', Bone012_Armature: 'bip_eye_L', Bone009_Armature: 'bip_eyelid_R', Bone011_Armature: 'bip_eyelid_L',
    Bone042_Armature: 'bip_eyebrow_R', Bone043_Armature: 'bip_eyebrow_L', Bone019_Armature: 'bip_mic',
    Bone020_Armature: 'bip_upperarm_L', Bone021_Armature: 'bip_lowerarm_L', Bone022_Armature: 'bip_hand_L', Bone023_Armature: 'bip_upperarm_R', Bone032_Armature: 'bip_lowerarm_R', Bone033_Armature: 'bip_hand_R',
    Bone013_Armature: 'bip_hip_L', Bone014_Armature: 'bip_knee_L', Bone015_Armature: 'bip_foot_L', Bone016_Armature: 'bip_hip_R', Bone017_Armature: 'bip_knee_R', Bone018_Armature: 'bip_foot_R' },
  // Mangle (Help Wanted): renomeia tambem as trilhas das animacoes oficiais
  mangle: { Hip_Bn_03: 'bip_pelvis', Spine_Bn_026: 'bip_spine', Neck_01_Bn_041: 'bip_neck', Head_Bn_045: 'bip_head', Jaw_Bn_051: 'bip_jaw', L_Eye_Bn_058: 'bip_eye_L', R_Eye_Bn_061: 'bip_eye_R',
    Endo_Head_Bn_066: 'bip_endohead', Endo_Jaw_Bn_073: 'bip_endojaw' },
  // video 5: Fredbear (pecas rigidas em Bone.NNN; frente +Z; esquerda = +X)
  fredbear: { Bone: 'bip_pelvis', Bone002: 'bip_spine', Bone004: 'bip_neck', Bone006: 'bip_head', Bone008: 'bip_jaw', Bone010: 'bip_hat', Bone011: 'bip_ear_L', Bone012: 'bip_ear_R',
    Bone041: 'bip_eye_L', Bone043: 'bip_eye_R', Bone019: 'bip_upperarm_L', Bone020: 'bip_lowerarm_L', Bone040: 'bip_hand_L', Bone021: 'bip_upperarm_R', Bone030: 'bip_lowerarm_R', Bone039: 'bip_hand_R',
    Bone003: 'bip_hip_L', Bone013: 'bip_knee_L', Bone014: 'bip_foot_L', Bone015: 'bip_hip_R', Bone016: 'bip_knee_R', Bone017: 'bip_foot_R' },
  // Spring Bonnie (rig IK: maos/pes eram filhos da raiz -> religados na cadeia antes do bind)
  sbonnie: { Bone035: 'bip_pelvis', Bone015: 'bip_spine', Bone: 'bip_neck', Bone001: 'bip_head', Bone002: 'bip_jaw', Bone004: 'bip_ear_L', Bone008: 'bip_ear_R', L_eye: 'bip_eye_L', R_eye: 'bip_eye_R',
    Bone043: 'bip_upperarm_L', L_hand_cl: 'bip_lowerarm_L', L_hand: 'bip_hand_L', Bone018: 'bip_upperarm_R', R_hand_cl: 'bip_lowerarm_R', R_hand: 'bip_hand_R',
    Bone037: 'bip_hip_L', L_foot_cl: 'bip_knee_L', L_foot: 'bip_foot_L', Bone038: 'bip_hip_R', R_foot_cl: 'bip_knee_R', R_foot: 'bip_foot_R' },
  // Charlie Emily (pele deformavel, frente +X)
  charlie: { hip: 'bip_pelvis', chest: 'bip_spine', neck: 'bip_neck', head: 'bip_head', leftUpperArm: 'bip_upperarm_L', leftForearm: 'bip_lowerarm_L', leftHand: 'bip_hand_L',
    rightUpperArm: 'bip_upperarm_R', rightForearm: 'bip_lowerarm_R', rightHand: 'bip_hand_R', leftThigh: 'bip_hip_L', leftCalf: 'bip_knee_L', leftFoot: 'bip_foot_L',
    rightThigh: 'bip_hip_R', rightCalf: 'bip_knee_R', rightFoot: 'bip_foot_R' },
};

// ---- video 7 (Security Breach): renomeia por prefixo exato + sufixos numericos (_12, _jnt_66_59...) ----
const SBJ = { Root_jnt: 'bip_pelvis', Neck_jnt: 'bip_neck', Head_jnt: 'bip_head', Jaw_jnt: 'bip_jaw', L_Eye_jnt: 'bip_eye_L', R_Eye_jnt: 'bip_eye_R',
  L_UpperEyelid_jnt: 'bip_eyelid_L', R_UpperEyelid_jnt: 'bip_eyelid_R', L_Shoulder_jnt: 'bip_upperarm_L', L_Elbow_jnt: 'bip_lowerarm_L', L_Wrist_jnt: 'bip_hand_L',
  R_Shoulder_jnt: 'bip_upperarm_R', R_Elbow_jnt: 'bip_lowerarm_R', R_Wrist_jnt: 'bip_hand_R', L_UpperLeg_jnt: 'bip_hip_L', L_Knee_jnt: 'bip_knee_L', L_Ankle_jnt: 'bip_foot_L', L_Toe_jnt: 'bip_toe_L',
  R_UpperLeg_jnt: 'bip_hip_R', R_Knee_jnt: 'bip_knee_R', R_Ankle_jnt: 'bip_foot_R', R_Toe_jnt: 'bip_toe_R' };
const SBB = { Bip_Pelvis: 'bip_pelvis', Bip_Spine_1: 'bip_spine', Bip_Neck: 'bip_neck', Bip_Head: 'bip_head', Jaw_jnt: 'bip_jaw', L_Eye: 'bip_eye_L', R_Eye: 'bip_eye_R', L_Eye_jnt: 'bip_eye_L', R_Eye_jnt: 'bip_eye_R',
  L_UpperEyelid: 'bip_eyelid_L', R_UpperEyelid: 'bip_eyelid_R', L_UpperEyelid_jnt: 'bip_eyelid_L', R_UpperEyelid_jnt: 'bip_eyelid_R', L_EarA: 'bip_ear_L', R_EarA: 'bip_ear_R', L_Ear_jnt: 'bip_ear_L', R_Ear_jnt: 'bip_ear_R',
  Bip_UpperArm_L: 'bip_upperarm_L', Bip_LowerArm_L: 'bip_lowerarm_L', Bip_Hand_L: 'bip_hand_L', Bip_UpperArm_R: 'bip_upperarm_R', Bip_LowerArm_R: 'bip_lowerarm_R', Bip_Hand_R: 'bip_hand_R',
  Bip_Hip_L: 'bip_hip_L', Bip_Knee_L: 'bip_knee_L', Bip_Foot_L: 'bip_foot_L', Bip_Toe_L: 'bip_toe_L', Bip_Hip_R: 'bip_hip_R', Bip_Knee_R: 'bip_knee_R', Bip_Foot_R: 'bip_foot_R', Bip_Toe_R: 'bip_toe_R' };
const SBH = { Hips: 'bip_pelvis', Chest: 'bip_spine', Neck: 'bip_neck', Head: 'bip_head', Jaw: 'bip_jaw', Left_EyeBall: 'bip_eye_L', Right_EyeBall: 'bip_eye_R', Left_Upper_EyeLid: 'bip_eyelid_L', Right_Upper_EyeLid: 'bip_eyelid_R',
  Left_Upper_EyeLID: 'bip_eyelid_L', Right_Upper_EyeLID: 'bip_eyelid_R', Left_Arm: 'bip_upperarm_L', Left_Elbow: 'bip_lowerarm_L', Left_Hand: 'bip_hand_L', Right_Arm: 'bip_upperarm_R', Right_Elbow: 'bip_lowerarm_R', Right_Hand: 'bip_hand_R',
  Left_leg: 'bip_hip_L', Left_Knee: 'bip_knee_L', Left_Foot: 'bip_foot_L', Left_Toe: 'bip_toe_L', Right_leg: 'bip_hip_R', Right_Knee: 'bip_knee_R', Right_Foot: 'bip_foot_R', Right_Toe: 'bip_toe_R', Left_Ear: 'bip_ear_L', Right_Ear: 'bip_ear_R' };
const SBL = { spine: 'bip_pelvis', spine002: 'bip_spine', Neck: 'bip_neck', Head: 'bip_head', Jaw: 'bip_jaw_gb', EyeL: 'bip_eye_L', EyeR: 'bip_eye_R', UpperEyeL: 'bip_eyelid_L', UpperEyeR: 'bip_eyelid_R',
  UpperEarL: 'bip_ear_L', UpperEarR: 'bip_ear_R', upper_armL: 'bip_upperarm_L', forearmL: 'bip_lowerarm_L', handL: 'bip_hand_L', upper_armR: 'bip_upperarm_R', forearmR: 'bip_lowerarm_R', handR: 'bip_hand_R',
  thighL: 'bip_hip_L', shinL: 'bip_knee_L', footL: 'bip_foot_L', toeL: 'bip_toe_L', thighR: 'bip_hip_R', shinR: 'bip_knee_R', footR: 'bip_foot_R', toeR: 'bip_toe_R' };
// video 8 (Help Wanted: Nightmares) - Hips_jnt_02, Spine_jnt_03, L_Wrist_jnt_00...
const HWJ = { Hips_jnt: 'bip_pelvis', Spine_jnt: 'bip_spine', Neck_jnt: 'bip_neck', Head_jnt: 'bip_head', Jaw_jnt: 'bip_jaw', L_Eye_jnt: 'bip_eye_L', R_Eye_jnt: 'bip_eye_R',
  L_UpperLid_jnt: 'bip_eyelid_L', R_UpperLid_jnt: 'bip_eyelid_R', L_Ear_jnt: 'bip_ear_L', R_Ear_jnt: 'bip_ear_R', L_BunnyEarA_jnt: 'bip_ear_L', R_BunnyEarA_jnt: 'bip_ear_R',
  L_Shoulder_jnt: 'bip_upperarm_L', L_Elbow_jnt: 'bip_lowerarm_L', L_Wrist_jnt: 'bip_hand_L', R_Shoulder_jnt: 'bip_upperarm_R', R_Elbow_jnt: 'bip_lowerarm_R', R_Wrist_jnt: 'bip_hand_R',
  L_UpperLeg_jnt: 'bip_hip_L', L_Knee_jnt: 'bip_knee_L', L_Ankle_jnt: 'bip_foot_L', L_Toe_jnt: 'bip_toe_L', R_UpperLeg_jnt: 'bip_hip_R', R_Knee_jnt: 'bip_knee_R', R_Ankle_jnt: 'bip_foot_R', R_Toe_jnt: 'bip_toe_R' };
const SBMAP = { monty: { ...SBJ, Spine1_jnt: 'bip_spine' }, gchica_lo: { ...SBJ, Spine1_jnt: 'bip_spine' }, cassie: { ...SBJ, Spine2_jnt: 'bip_spine', L_Eyelid_Upper_jnt: 'bip_eyelid_L', R_Eyelid_Upper_jnt: 'bip_eyelid_R', L_Brow_jnt: 'bip_eyebrow_L', R_Brow_jnt: 'bip_eyebrow_R' },
  gfreddy: SBB, bonnie_broken: SBB, gchica: SBH, roxy: SBH, gbonnie: SBL };
function sbRename(sc, M) { const used = new Set(); sc.traverse(o => { if (!o.isBone) return; const cs = [o.name]; let n = o.name; while (/_\d+$/.test(n)) { n = n.replace(/_\d+$/, ''); cs.push(n); }   // nome exato primeiro (Bip_Spine_1), depois sem sufixos
  const k = cs.find(c => M[c] && !used.has(M[c])); if (k) { used.add(M[k]); o.name = M[k]; } }); }
// religa um no sob outro mantendo a pose de mundo (para riggings com IK solto)
function reparent(sc, child, parent) { const c = sc.getObjectByName(child), p = sc.getObjectByName(parent); if (!c || !p) { console.warn('reparent falhou', child, parent); return; } sc.updateMatrixWorld(true); p.attach(c); }
// renomeia ossos e as trilhas das animacoes oficiais (para o AnimationMixer continuar achando os ossos)
function remap(g, M) {
  const ren = {};
  g.scene.traverse(o => { if (!o.isBone && !o.isObject3D) return; const k = o.name.replace(/_\d+$/, ''); if (M[k] && !Object.values(ren).includes(M[k])) { ren[o.name] = M[k]; o.name = M[k]; } });
  for (const a of g.animations || []) for (const tr of a.tracks) { const i = tr.name.lastIndexOf('.'); const nn = tr.name.slice(0, i); if (ren[nn]) tr.name = ren[nn] + tr.name.slice(i); }
}
export const HEIGHT = { freddy: 2.1, bonnie: 2.2, chica: 1.98, foxy: 2.05, puppet: 2.35, wfoxy: 2.05, pfoxy: 1.95, nmarionne: 2.6, yenndo: 1.95, bb: 1.12, springtrap: 2.2, nfredbear: 2.55, pfreddy: 2.05, baby: 2.05, ennard: 2.25, mike: 1.78, endo: 2.0, afton: 1.86, tfreddy: 2.05, tbonnie: 2.05, tchica: 1.9, mangle: 1.25, fredbear: 2.2, sbonnie: 2.2, charlie: 1.3, gbonnie: 3.0, bonnie_broken: 3.0, monty: 2.95, gfreddy: 2.8, gchica: 2.65, gchica_lo: 2.65, roxy: 2.7, cassie: 1.8, nfoxy: 2.35, nbonnie: 2.35, nchica: 2.2, nfreddy: 2.3, mafton: 1.62, cchild: 1.22, fplush: 0.42 };
export async function loadChar(n, base = '/assets/') {
  let g;
  if (n === 'wfoxy') g = autoRig(await loadGLB(base + 'wfoxy.glb'), bonesFor(WFOXY, { jaw: 1, ears: 1, lids: 1 }));
  else if (n === 'yenndo') g = autoRig(await loadGLB(base + 'yenndo.glb'), bonesFor(YENNDO, { jaw: 1, ears: 1 }));
  else if (n === 'cchild') g = autoRig(await loadGLB(base + 'cchild.glb'), bonesFor(CCHILD));
  else if (n === 'nmarionne') g = autoRig(await loadGLB(base + 'nmarionne.glb'), bonesFor(NMARI));
  else {
    g = await loadGLB(base + n + '.glb');
    if (n === 'puppet') renameBones(g.scene, [[/^bip_pelvis_01$/, 'bip_pelvis'], [/^bip_spine_9_060$/, 'bip_spine'], [/^bip_spine_4_055$/, 'bip_spine_mid'], [/^bip_neck_0113$/, 'bip_neck'], [/^bip_head_0118$/, 'bip_head'],
      [/^bip_eye_r_0116$/, 'bip_eye_R'], [/^bip_eye_l_0117$/, 'bip_eye_L'], [/^bip_mask_0119$/, 'bip_mask'],
      [/^bip_upperarm_r_061$/, 'bip_upperarm_R'], [/^bip_lowerarm_r_067$/, 'bip_lowerarm_R'], [/^bip_hand_r_074$/, 'bip_hand_R'],
      [/^bip_upperarm_l_087$/, 'bip_upperarm_L'], [/^bip_lowerarm_l_093$/, 'bip_lowerarm_L'], [/^bip_hand_l_0100$/, 'bip_hand_L'],
      [/^bip_hip_r_02$/, 'bip_hip_R'], [/^bip_knee_r_09$/, 'bip_knee_R'], [/^bip_foot_r_020$/, 'bip_foot_R'],
      [/^bip_hip_l_026$/, 'bip_hip_L'], [/^bip_knee_l_035$/, 'bip_knee_L'], [/^bip_foot_l_046$/, 'bip_foot_L']]);
    if (n === 'endo') { const E = { pelvis: 'bip_pelvis', spine_0: 'bip_spine', neck: 'bip_neck', head: 'bip_head', eye_L: 'bip_eye_L', eye_R: 'bip_eye_R', eyelid_1_L: 'bip_eyelid_L', eyelid_1_R: 'bip_eyelid_R', lowerEndoJaw: 'bip_jaw',
        upperArm_L: 'bip_upperarm_L', lowerArm_L: 'bip_lowerarm_L', hand_L: 'bip_hand_L', upperArm_R: 'bip_upperarm_R', lowerArm_R: 'bip_lowerarm_R', hand_R: 'bip_hand_R',
        hip_L: 'bip_hip_L', knee_L: 'bip_knee_L', foot_L: 'bip_foot_L', hip_R: 'bip_hip_R', knee_R: 'bip_knee_R', foot_R: 'bip_foot_R' };
      g.scene.traverse(o => { const m = o.name.match(/^bip_(.+?)_endo01/); if (m) o.name = E[m[1]] || ('bip_' + m[1]); }); } g.scene.traverse(o => { if (o.isLight) o.intensity = 0; });
    if (n === 'pfoxy') renameBones(g.scene, [[/Pelvis_Phantom/, 'bip_pelvis'], [/Bip01_Spine_/, 'bip_spine'], [/Bip01_Neck_/, 'bip_neck'], [/Bip01_Head_/, 'bip_head'],
      [/R_UpperArm/, 'bip_upperarm_R'], [/L_UpperArm/, 'bip_upperarm_L'], [/L_ForeArm/, 'bip_lowerarm_L'], [/L_Hand_/, 'bip_hand_L'],
      [/R_Thigh/, 'bip_hip_R'], [/R_Calf/, 'bip_knee_R'], [/R_Foot/, 'bip_foot_R'], [/L_Thigh/, 'bip_hip_L'], [/L_Calf/, 'bip_knee_L'], [/L_Foot/, 'bip_foot_L'],
      [/^Control_Jaw/, 'bip_jaw'], [/^EyeLidR_/, 'bip_eyelid_R'], [/^EyeLidL_/, 'bip_eyelid_L'], [/^EyeR_/, 'bip_eye_R'], [/^EyeL_/, 'bip_eye_L'], [/^EarR_/, 'bip_ear_R'], [/^EarL_/, 'bip_ear_L'], [/^Control_EyePatch/, 'bip_eyepatch']]);
  }
  if (n === 'mafton') { const sc = g.scene; renameBones(sc, [[/^bip_spine_1_22$/, 'bip_spine']]);   // Michael Afton (minigame FNaF 4, mascara de Foxy nos ossos bip_mask*)
    reparent(sc, 'bip_hand_L_51', 'bip_lower_forearm_adjust_L_13'); reparent(sc, 'bip_hand_R_73', 'bip_lower_forearm_adjust_R_17');   // maos/pes presos em IK -> cadeia
    reparent(sc, 'bip_foot_L_78', 'bip_knee_L_24'); reparent(sc, 'bip_foot_R_81', 'bip_knee_R_26'); }
  if (n === 'afton') renameBones(g.scene, [[/^bip_spine_1_105$/, 'bip_spine']]);   // William Afton (SFM): coluna do meio = bip_spine
  if (n === 'sbonnie') { const sc = g.scene; reparent(sc, 'R_hand_032', 'R_hand_cl_04'); reparent(sc, 'L_hand_056', 'L_hand_cl_025'); reparent(sc, 'R_foot_050', 'R_foot_cl_027'); reparent(sc, 'L_foot_053', 'L_foot_cl_030');
    const nk = sc.getObjectByName('Bone_06'), hd = sc.getObjectByName('Bone001_08'); sc.updateMatrixWorld(true); [...nk.children].forEach(o => { if (o !== hd) hd.attach(o); }); }   // olhos/palpebras/mandibula presos na cabeca
  if (n === 'fredbear') { g.scene.traverse(o => { if (o.isMesh && /mic/i.test(o.name + (o.material.name || ''))) o.visible = false; });   // microfone removido (pedido do usuario)
    reparent(g.scene, 'Bone052_052', 'Bone014_048'); reparent(g.scene, 'Bone053_054', 'Bone017_051'); }   // pes (pecas no osso de IK) seguem a perna
  if (n === 'charlie') g.scene.traverse(o => { if (!o.isMesh) return; const b = o.material; o.material = new THREE.MeshStandardMaterial({ name: b.name, map: b.map, color: b.color, transparent: b.transparent, opacity: b.opacity, alphaTest: b.alphaTest, side: b.side, roughness: /hair|cabel/i.test(b.name) ? 0.55 : 0.8 }); });
  if (n === 'nfoxy') g.scene.traverse(o => { if (o.isMesh && o.material.name === 'Char_Mat_Nightmare_Freddy_Endo')   // endo sem textura (vinha branco estourado) -> metal escuro
    o.material = new THREE.MeshStandardMaterial({ name: o.material.name, color: 0x2e2c2b, metalness: 0.75, roughness: 0.42, side: THREE.DoubleSide }); });
  if (RN[n]) remap(g, RN[n]);
  if (['nfoxy', 'nbonnie', 'nchica', 'nfreddy'].includes(n)) { remap(g, HWJ); g.scene.traverse(o => { if (o.isLight) o.intensity = 0; }); }
  if (SBMAP[n]) { sbRename(g.scene, SBMAP[n]); g.scene.traverse(o => { if (o.isLight) o.intensity = 0; }); }
  const opt = { name: n, height: HEIGHT[n] };
  if (n === 'nmarionne' || n === 'afton') opt.forward = V(0, 0, 1);
  if (n === 'baby' || n === 'nfredbear' || n === 'tfreddy' || n === 'fredbear' || n === 'sbonnie') opt.rigid = true;
  if (n === 'charlie') opt.forward = V(1, 0, 0);
  if (n === 'nchica') opt.forward = V(0, 0, 1);   // sem ossos de olho
  if (n === 'baby') g.scene.traverse(o => { if (o.isMesh && (/^Mic/.test(o.name) || (/^Cube\d*_0$/.test(o.name) && o.material.name === 'Blue'))) o.visible = false; });   // pinos roxos soltos nas juntas
  const c = new Char(g, opt);
  if (n === 'afton') c.props.forEach(o => (o.visible = true));   // mechas de cabelo presas no osso da cabeca
  if (n === 'monty') c.palmFlip = true;   // garras: a heuristica da palma erra o lado (dedos dobravam pra tras)
  c.face = FACE[n] || { lids: [], brows: [], eyes: [] };
  c.clips = (g.animations || []).map(a => { a.tracks = a.tracks.filter(tr => !/^(Transform_Bn|C_World_jnt|Plane_Bn|EyePlane|_rootJoint|Root_Bn)/.test(tr.name));
    if (n === 'ennard') for (const tr of a.tracks) if (tr.name === 'bip_pelvis.position') {      // posicao do mundo do jogo -> relativa ao repouso
      const v = tr.values, p0 = [v[0], v[1], v[2]], r = c.bind.bip_pelvis.p; for (let i = 0; i < v.length; i += 3) { v[i] += r.x - p0[0]; v[i + 1] += r.y - p0[1]; v[i + 2] += r.z - p0[2]; } }
    return a; });
  return c;
}
