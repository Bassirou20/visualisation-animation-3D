import { Injectable } from '@angular/core';
import * as THREE from 'three';
import { Subject } from 'rxjs';

export interface BodySystem {
  name: string;
  visible: boolean;
  color: string;
  meshes: THREE.Mesh[];
}

export interface Annotation {
  id: string;
  position: THREE.Vector3;
  title: string;
  description: string;
  systemType: string;
}

@Injectable({
  providedIn: 'root'
})
export class ThreeSceneService {
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private raycaster = new THREE.Raycaster();
  private mouse = new THREE.Vector2();
  private humanSilhouette!: THREE.Mesh;
  
  public bodySystems: BodySystem[] = [];
  public annotations: Annotation[] = [];
  public selectedObject$ = new Subject<any>();
  public annotationClicked$ = new Subject<Annotation>();

  constructor() {
    this.initializeBodySystems();
  }

  initScene(canvas: HTMLCanvasElement): void {
    // Scene setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a237e);

    // Camera setup
    this.camera = new THREE.PerspectiveCamera(
      45,
      canvas.clientWidth / canvas.clientHeight,
      0.1,
      1000
    );
    this.camera.position.set(0, 0, 8);

    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({ 
      canvas: canvas, 
      antialias: true,
      alpha: true 
    });
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Lighting
    this.setupLighting();

    // Create human body
    this.createHumanBody();

    // Setup controls
    this.setupControls(canvas);

    // Start render loop
    this.animate();
  }

  private setupLighting(): void {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x404040, 0.8);
    this.scene.add(ambientLight);

    // Main directional light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    this.scene.add(directionalLight);

    // Fill lights
    const fillLight1 = new THREE.DirectionalLight(0x4fc3f7, 0.6);
    fillLight1.position.set(-5, 5, 3);
    this.scene.add(fillLight1);

    const fillLight2 = new THREE.DirectionalLight(0x81c784, 0.4);
    fillLight2.position.set(3, -5, -3);
    this.scene.add(fillLight2);
  }

  private setupControls(canvas: HTMLCanvasElement): void {
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    canvas.addEventListener('mousedown', (event) => {
      isDragging = true;
      previousMousePosition = { x: event.clientX, y: event.clientY };
    });

    canvas.addEventListener('mousemove', (event) => {
      if (isDragging) {
        const deltaMove = {
          x: event.clientX - previousMousePosition.x,
          y: event.clientY - previousMousePosition.y
        };

        const deltaRotationQuaternion = new THREE.Quaternion()
          .setFromEuler(new THREE.Euler(
            deltaMove.y * 0.01,
            deltaMove.x * 0.01,
            0,
            'XYZ'
          ));

        this.scene.quaternion.multiplyQuaternions(deltaRotationQuaternion, this.scene.quaternion);
        previousMousePosition = { x: event.clientX, y: event.clientY };
      }

      // Update mouse position for raycasting
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / canvas.clientWidth) * 2 - 1;
      this.mouse.y = -((event.clientY - rect.top) / canvas.clientHeight) * 2 + 1;
    });

    canvas.addEventListener('mouseup', () => {
      isDragging = false;
    });

    canvas.addEventListener('wheel', (event) => {
      event.preventDefault();
      const scale = event.deltaY > 0 ? 1.1 : 0.9;
      this.camera.position.multiplyScalar(scale);
      this.camera.position.clampLength(3, 15);
    });

    canvas.addEventListener('click', (event) => {
      this.handleClick();
    });
  }

  private handleClick(): void {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const allMeshes: THREE.Mesh[] = [];
    
    this.bodySystems.forEach(system => {
      allMeshes.push(...system.meshes);
    });

    const intersects = this.raycaster.intersectObjects(allMeshes);
    
    if (intersects.length > 0) {
      const selectedObject = intersects[0].object;
      this.selectedObject$.next(selectedObject);
      
      // Check if there's an annotation at this position
      const annotation = this.annotations.find(ann => 
        ann.position.distanceTo(intersects[0].point) < 0.5
      );
      
      if (annotation) {
        this.annotationClicked$.next(annotation);
      }
    }
  }

  private initializeBodySystems(): void {
    this.bodySystems = [
      { name: 'Silhouette', visible: true, color: '#2196f3', meshes: [] },
      { name: 'Squelette', visible: true, color: '#ffffff', meshes: [] },
      { name: 'Organes', visible: true, color: '#f44336', meshes: [] },
      { name: 'Muscles', visible: true, color: '#ff8a80', meshes: [] },
      { name: 'Système nerveux', visible: true, color: '#4fc3f7', meshes: [] },
      { name: 'Système sanguin', visible: true, color: '#d32f2f', meshes: [] }
    ];
  }

  private createHumanBody(): void {
    this.createHumanSilhouette();
    this.createDetailedSkeleton();
    this.createDetailedOrgans();
    this.createDetailedMuscles();
    this.createDetailedNervousSystem();
    this.createDetailedBloodSystem();
    this.createAnnotations();
  }

  private createHumanSilhouette(): void {
    const silhouetteSystem = this.bodySystems.find(s => s.name === 'Silhouette')!;
    
    // Create human silhouette using multiple connected shapes
    const silhouetteMaterial = new THREE.MeshPhongMaterial({ 
      color: silhouetteSystem.color,
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide
    });

    // Head
    const headGeometry = new THREE.SphereGeometry(0.35, 32, 32);
    const head = new THREE.Mesh(headGeometry, silhouetteMaterial);
    head.position.set(0, 2.8, 0);
    head.scale.set(1, 1.1, 0.9);
    head.userData = { system: 'Silhouette', part: 'Tête' };
    this.scene.add(head);
    silhouetteSystem.meshes.push(head);

    // Neck
    const neckGeometry = new THREE.CylinderGeometry(0.15, 0.18, 0.3, 16);
    const neck = new THREE.Mesh(neckGeometry, silhouetteMaterial);
    neck.position.set(0, 2.3, 0);
    neck.userData = { system: 'Silhouette', part: 'Cou' };
    this.scene.add(neck);
    silhouetteSystem.meshes.push(neck);

    // Torso
    const torsoGeometry = new THREE.CylinderGeometry(0.45, 0.35, 1.2, 16);
    const torso = new THREE.Mesh(torsoGeometry, silhouetteMaterial);
    torso.position.set(0, 1.5, 0);
    torso.scale.set(1, 1, 0.6);
    torso.userData = { system: 'Silhouette', part: 'Torse' };
    this.scene.add(torso);
    silhouetteSystem.meshes.push(torso);

    // Pelvis
    const pelvisGeometry = new THREE.SphereGeometry(0.4, 16, 16);
    const pelvis = new THREE.Mesh(pelvisGeometry, silhouetteMaterial);
    pelvis.position.set(0, 0.6, 0);
    pelvis.scale.set(1.2, 0.6, 0.8);
    pelvis.userData = { system: 'Silhouette', part: 'Bassin' };
    this.scene.add(pelvis);
    silhouetteSystem.meshes.push(pelvis);

    // Arms
    const armGeometry = new THREE.CylinderGeometry(0.08, 0.12, 0.8, 12);
    
    // Left upper arm
    const leftUpperArm = new THREE.Mesh(armGeometry, silhouetteMaterial);
    leftUpperArm.position.set(-0.6, 1.8, 0);
    leftUpperArm.rotation.z = Math.PI / 6;
    leftUpperArm.userData = { system: 'Silhouette', part: 'Bras gauche' };
    this.scene.add(leftUpperArm);
    silhouetteSystem.meshes.push(leftUpperArm);

    // Right upper arm
    const rightUpperArm = new THREE.Mesh(armGeometry, silhouetteMaterial);
    rightUpperArm.position.set(0.6, 1.8, 0);
    rightUpperArm.rotation.z = -Math.PI / 6;
    rightUpperArm.userData = { system: 'Silhouette', part: 'Bras droit' };
    this.scene.add(rightUpperArm);
    silhouetteSystem.meshes.push(rightUpperArm);

    // Forearms
    const forearmGeometry = new THREE.CylinderGeometry(0.06, 0.08, 0.7, 12);
    
    const leftForearm = new THREE.Mesh(forearmGeometry, silhouetteMaterial);
    leftForearm.position.set(-0.9, 1.0, 0);
    leftForearm.rotation.z = Math.PI / 8;
    leftForearm.userData = { system: 'Silhouette', part: 'Avant-bras gauche' };
    this.scene.add(leftForearm);
    silhouetteSystem.meshes.push(leftForearm);

    const rightForearm = new THREE.Mesh(forearmGeometry, silhouetteMaterial);
    rightForearm.position.set(0.9, 1.0, 0);
    rightForearm.rotation.z = -Math.PI / 8;
    rightForearm.userData = { system: 'Silhouette', part: 'Avant-bras droit' };
    this.scene.add(rightForearm);
    silhouetteSystem.meshes.push(rightForearm);

    // Legs
    const thighGeometry = new THREE.CylinderGeometry(0.12, 0.15, 1.0, 12);
    
    // Left thigh
    const leftThigh = new THREE.Mesh(thighGeometry, silhouetteMaterial);
    leftThigh.position.set(-0.2, -0.3, 0);
    leftThigh.userData = { system: 'Silhouette', part: 'Cuisse gauche' };
    this.scene.add(leftThigh);
    silhouetteSystem.meshes.push(leftThigh);

    // Right thigh
    const rightThigh = new THREE.Mesh(thighGeometry, silhouetteMaterial);
    rightThigh.position.set(0.2, -0.3, 0);
    rightThigh.userData = { system: 'Silhouette', part: 'Cuisse droite' };
    this.scene.add(rightThigh);
    silhouetteSystem.meshes.push(rightThigh);

    // Calves
    const calfGeometry = new THREE.CylinderGeometry(0.08, 0.12, 0.9, 12);
    
    const leftCalf = new THREE.Mesh(calfGeometry, silhouetteMaterial);
    leftCalf.position.set(-0.2, -1.3, 0);
    leftCalf.userData = { system: 'Silhouette', part: 'Mollet gauche' };
    this.scene.add(leftCalf);
    silhouetteSystem.meshes.push(leftCalf);

    const rightCalf = new THREE.Mesh(calfGeometry, silhouetteMaterial);
    rightCalf.position.set(0.2, -1.3, 0);
    rightCalf.userData = { system: 'Silhouette', part: 'Mollet droit' };
    this.scene.add(rightCalf);
    silhouetteSystem.meshes.push(rightCalf);
  }

  private createDetailedSkeleton(): void {
    const skeletonSystem = this.bodySystems.find(s => s.name === 'Squelette')!;
    const boneMaterial = new THREE.MeshPhongMaterial({ 
      color: skeletonSystem.color,
      transparent: true,
      opacity: 0.9
    });

    // Spine with vertebrae
    for (let i = 0; i < 24; i++) {
      const vertebraGeometry = new THREE.CylinderGeometry(0.04, 0.04, 0.08, 8);
      const vertebra = new THREE.Mesh(vertebraGeometry, boneMaterial);
      vertebra.position.set(0, 0.3 + i * 0.1, 0);
      vertebra.userData = { system: 'Squelette', part: `Vertèbre ${i + 1}` };
      this.scene.add(vertebra);
      skeletonSystem.meshes.push(vertebra);
    }

    // Skull
    const skullGeometry = new THREE.SphereGeometry(0.32, 16, 16);
    const skull = new THREE.Mesh(skullGeometry, boneMaterial);
    skull.position.set(0, 2.8, 0);
    skull.scale.set(1, 1.1, 0.9);
    skull.userData = { system: 'Squelette', part: 'Crâne' };
    this.scene.add(skull);
    skeletonSystem.meshes.push(skull);

    // Rib cage
    for (let i = 0; i < 12; i++) {
      const ribRadius = 0.25 + i * 0.03;
      const ribGeometry = new THREE.TorusGeometry(ribRadius, 0.015, 8, 16, Math.PI * 1.4);
      const leftRib = new THREE.Mesh(ribGeometry, boneMaterial);
      leftRib.position.set(0, 2.2 - i * 0.08, 0);
      leftRib.rotation.z = Math.PI;
      leftRib.userData = { system: 'Squelette', part: `Côte gauche ${i + 1}` };
      this.scene.add(leftRib);
      skeletonSystem.meshes.push(leftRib);

      const rightRib = new THREE.Mesh(ribGeometry, boneMaterial);
      rightRib.position.set(0, 2.2 - i * 0.08, 0);
      rightRib.rotation.z = 0;
      rightRib.userData = { system: 'Squelette', part: `Côte droite ${i + 1}` };
      this.scene.add(rightRib);
      skeletonSystem.meshes.push(rightRib);
    }

    // Pelvis bones
    const pelvisGeometry = new THREE.TorusGeometry(0.35, 0.02, 8, 16, Math.PI);
    const pelvisBone = new THREE.Mesh(pelvisGeometry, boneMaterial);
    pelvisBone.position.set(0, 0.6, 0);
    pelvisBone.rotation.x = Math.PI / 2;
    pelvisBone.userData = { system: 'Squelette', part: 'Bassin' };
    this.scene.add(pelvisBone);
    skeletonSystem.meshes.push(pelvisBone);

    // Arm bones
    const armBoneGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.7, 8);
    
    // Left arm bones
    const leftHumerus = new THREE.Mesh(armBoneGeometry, boneMaterial);
    leftHumerus.position.set(-0.6, 1.8, 0);
    leftHumerus.rotation.z = Math.PI / 6;
    leftHumerus.userData = { system: 'Squelette', part: 'Humérus gauche' };
    this.scene.add(leftHumerus);
    skeletonSystem.meshes.push(leftHumerus);

    const leftRadius = new THREE.Mesh(armBoneGeometry, boneMaterial);
    leftRadius.position.set(-0.9, 1.0, 0.02);
    leftRadius.rotation.z = Math.PI / 8;
    leftRadius.userData = { system: 'Squelette', part: 'Radius gauche' };
    this.scene.add(leftRadius);
    skeletonSystem.meshes.push(leftRadius);

    const leftUlna = new THREE.Mesh(armBoneGeometry, boneMaterial);
    leftUlna.position.set(-0.9, 1.0, -0.02);
    leftUlna.rotation.z = Math.PI / 8;
    leftUlna.userData = { system: 'Squelette', part: 'Ulna gauche' };
    this.scene.add(leftUlna);
    skeletonSystem.meshes.push(leftUlna);

    // Right arm bones
    const rightHumerus = new THREE.Mesh(armBoneGeometry, boneMaterial);
    rightHumerus.position.set(0.6, 1.8, 0);
    rightHumerus.rotation.z = -Math.PI / 6;
    rightHumerus.userData = { system: 'Squelette', part: 'Humérus droit' };
    this.scene.add(rightHumerus);
    skeletonSystem.meshes.push(rightHumerus);

    const rightRadius = new THREE.Mesh(armBoneGeometry, boneMaterial);
    rightRadius.position.set(0.9, 1.0, 0.02);
    rightRadius.rotation.z = -Math.PI / 8;
    rightRadius.userData = { system: 'Squelette', part: 'Radius droit' };
    this.scene.add(rightRadius);
    skeletonSystem.meshes.push(rightRadius);

    const rightUlna = new THREE.Mesh(armBoneGeometry, boneMaterial);
    rightUlna.position.set(0.9, 1.0, -0.02);
    rightUlna.rotation.z = -Math.PI / 8;
    rightUlna.userData = { system: 'Squelette', part: 'Ulna droit' };
    this.scene.add(rightUlna);
    skeletonSystem.meshes.push(rightUlna);

    // Leg bones
    const legBoneGeometry = new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8);
    
    // Left leg bones
    const leftFemur = new THREE.Mesh(legBoneGeometry, boneMaterial);
    leftFemur.position.set(-0.2, -0.3, 0);
    leftFemur.userData = { system: 'Squelette', part: 'Fémur gauche' };
    this.scene.add(leftFemur);
    skeletonSystem.meshes.push(leftFemur);

    const leftTibia = new THREE.Mesh(legBoneGeometry, boneMaterial);
    leftTibia.position.set(-0.2, -1.3, 0.01);
    leftTibia.userData = { system: 'Squelette', part: 'Tibia gauche' };
    this.scene.add(leftTibia);
    skeletonSystem.meshes.push(leftTibia);

    const leftFibula = new THREE.Mesh(legBoneGeometry, boneMaterial);
    leftFibula.position.set(-0.2, -1.3, -0.01);
    leftFibula.scale.set(0.7, 1, 0.7);
    leftFibula.userData = { system: 'Squelette', part: 'Fibula gauche' };
    this.scene.add(leftFibula);
    skeletonSystem.meshes.push(leftFibula);

    // Right leg bones
    const rightFemur = new THREE.Mesh(legBoneGeometry, boneMaterial);
    rightFemur.position.set(0.2, -0.3, 0);
    rightFemur.userData = { system: 'Squelette', part: 'Fémur droit' };
    this.scene.add(rightFemur);
    skeletonSystem.meshes.push(rightFemur);

    const rightTibia = new THREE.Mesh(legBoneGeometry, boneMaterial);
    rightTibia.position.set(0.2, -1.3, 0.01);
    rightTibia.userData = { system: 'Squelette', part: 'Tibia droit' };
    this.scene.add(rightTibia);
    skeletonSystem.meshes.push(rightTibia);

    const rightFibula = new THREE.Mesh(legBoneGeometry, boneMaterial);
    rightFibula.position.set(0.2, -1.3, -0.01);
    rightFibula.scale.set(0.7, 1, 0.7);
    rightFibula.userData = { system: 'Squelette', part: 'Fibula droit' };
    this.scene.add(rightFibula);
    skeletonSystem.meshes.push(rightFibula);
  }

  private createDetailedOrgans(): void {
    const organSystem = this.bodySystems.find(s => s.name === 'Organes')!;
    
    // Heart - more realistic shape
    const heartGeometry = new THREE.SphereGeometry(0.12, 16, 16);
    const heartMaterial = new THREE.MeshPhongMaterial({ 
      color: '#e53935',
      transparent: true,
      opacity: 0.9
    });
    const heart = new THREE.Mesh(heartGeometry, heartMaterial);
    heart.position.set(-0.08, 1.6, 0.15);
    heart.scale.set(1.2, 1, 0.8);
    heart.userData = { system: 'Organes', part: 'Cœur' };
    this.scene.add(heart);
    organSystem.meshes.push(heart);

    // Lungs - more realistic
    const lungGeometry = new THREE.SphereGeometry(0.18, 16, 16);
    const lungMaterial = new THREE.MeshPhongMaterial({ 
      color: '#ffb3ba',
      transparent: true,
      opacity: 0.8
    });
    
    const leftLung = new THREE.Mesh(lungGeometry, lungMaterial);
    leftLung.position.set(-0.25, 1.7, 0.1);
    leftLung.scale.set(0.8, 1.3, 0.6);
    leftLung.userData = { system: 'Organes', part: 'Poumon gauche' };
    this.scene.add(leftLung);
    organSystem.meshes.push(leftLung);

    const rightLung = new THREE.Mesh(lungGeometry, lungMaterial);
    rightLung.position.set(0.25, 1.7, 0.1);
    rightLung.scale.set(0.8, 1.3, 0.6);
    rightLung.userData = { system: 'Organes', part: 'Poumon droit' };
    this.scene.add(rightLung);
    organSystem.meshes.push(rightLung);

    // Liver - larger and more realistic
    const liverGeometry = new THREE.SphereGeometry(0.2, 16, 16);
    const liverMaterial = new THREE.MeshPhongMaterial({ 
      color: '#8d4004',
      transparent: true,
      opacity: 0.9
    });
    const liver = new THREE.Mesh(liverGeometry, liverMaterial);
    liver.position.set(0.15, 1.2, 0.12);
    liver.scale.set(1.5, 0.8, 0.7);
    liver.userData = { system: 'Organes', part: 'Foie' };
    this.scene.add(liver);
    organSystem.meshes.push(liver);

    // Kidneys
    const kidneyGeometry = new THREE.SphereGeometry(0.08, 16, 16);
    const kidneyMaterial = new THREE.MeshPhongMaterial({ 
      color: '#6d4c41',
      transparent: true,
      opacity: 0.9
    });
    
    const leftKidney = new THREE.Mesh(kidneyGeometry, kidneyMaterial);
    leftKidney.position.set(-0.15, 0.8, -0.12);
    leftKidney.scale.set(1, 1.5, 0.8);
    leftKidney.userData = { system: 'Organes', part: 'Rein gauche' };
    this.scene.add(leftKidney);
    organSystem.meshes.push(leftKidney);

    const rightKidney = new THREE.Mesh(kidneyGeometry, kidneyMaterial);
    rightKidney.position.set(0.15, 0.8, -0.12);
    rightKidney.scale.set(1, 1.5, 0.8);
    rightKidney.userData = { system: 'Organes', part: 'Rein droit' };
    this.scene.add(rightKidney);
    organSystem.meshes.push(rightKidney);

    // Brain - more detailed
    const brainGeometry = new THREE.SphereGeometry(0.28, 32, 32);
    const brainMaterial = new THREE.MeshPhongMaterial({ 
      color: '#ffb3d9',
      transparent: true,
      opacity: 0.9
    });
    const brain = new THREE.Mesh(brainGeometry, brainMaterial);
    brain.position.set(0, 2.8, 0);
    brain.scale.set(1, 0.9, 0.8);
    brain.userData = { system: 'Organes', part: 'Cerveau' };
    this.scene.add(brain);
    organSystem.meshes.push(brain);

    // Stomach
    const stomachGeometry = new THREE.SphereGeometry(0.12, 16, 16);
    const stomachMaterial = new THREE.MeshPhongMaterial({ 
      color: '#ff7043',
      transparent: true,
      opacity: 0.8
    });
    const stomach = new THREE.Mesh(stomachGeometry, stomachMaterial);
    stomach.position.set(-0.1, 1.0, 0.15);
    stomach.scale.set(1.2, 1.5, 0.8);
    stomach.userData = { system: 'Organes', part: 'Estomac' };
    this.scene.add(stomach);
    organSystem.meshes.push(stomach);
  }

  private createDetailedMuscles(): void {
    const muscleSystem = this.bodySystems.find(s => s.name === 'Muscles')!;
    const muscleMaterial = new THREE.MeshPhongMaterial({ 
      color: muscleSystem.color,
      transparent: true,
      opacity: 0.6
    });

    // Chest muscles (pectorals)
    const pectoralGeometry = new THREE.SphereGeometry(0.2, 16, 16);
    
    const leftPectoral = new THREE.Mesh(pectoralGeometry, muscleMaterial);
    leftPectoral.position.set(-0.2, 1.8, 0.25);
    leftPectoral.scale.set(1.2, 0.8, 0.5);
    leftPectoral.userData = { system: 'Muscles', part: 'Pectoral gauche' };
    this.scene.add(leftPectoral);
    muscleSystem.meshes.push(leftPectoral);

    const rightPectoral = new THREE.Mesh(pectoralGeometry, muscleMaterial);
    rightPectoral.position.set(0.2, 1.8, 0.25);
    rightPectoral.scale.set(1.2, 0.8, 0.5);
    rightPectoral.userData = { system: 'Muscles', part: 'Pectoral droit' };
    this.scene.add(rightPectoral);
    muscleSystem.meshes.push(rightPectoral);

    // Biceps
    const bicepGeometry = new THREE.SphereGeometry(0.08, 16, 16);
    
    const leftBicep = new THREE.Mesh(bicepGeometry, muscleMaterial);
    leftBicep.position.set(-0.6, 1.9, 0.08);
    leftBicep.scale.set(1, 1.5, 1);
    leftBicep.userData = { system: 'Muscles', part: 'Biceps gauche' };
    this.scene.add(leftBicep);
    muscleSystem.meshes.push(leftBicep);

    const rightBicep = new THREE.Mesh(bicepGeometry, muscleMaterial);
    rightBicep.position.set(0.6, 1.9, 0.08);
    rightBicep.scale.set(1, 1.5, 1);
    rightBicep.userData = { system: 'Muscles', part: 'Biceps droit' };
    this.scene.add(rightBicep);
    muscleSystem.meshes.push(rightBicep);

    // Abdominals
    for (let i = 0; i < 6; i++) {
      const abGeometry = new THREE.BoxGeometry(0.08, 0.12, 0.06);
      const ab = new THREE.Mesh(abGeometry, muscleMaterial);
      const row = Math.floor(i / 2);
      const col = i % 2;
      ab.position.set((col - 0.5) * 0.15, 1.4 - row * 0.15, 0.2);
      ab.userData = { system: 'Muscles', part: `Abdominal ${i + 1}` };
      this.scene.add(ab);
      muscleSystem.meshes.push(ab);
    }

    // Quadriceps
    const quadGeometry = new THREE.SphereGeometry(0.1, 16, 16);
    
    const leftQuad = new THREE.Mesh(quadGeometry, muscleMaterial);
    leftQuad.position.set(-0.2, -0.2, 0.12);
    leftQuad.scale.set(1.2, 2, 0.8);
    leftQuad.userData = { system: 'Muscles', part: 'Quadriceps gauche' };
    this.scene.add(leftQuad);
    muscleSystem.meshes.push(leftQuad);

    const rightQuad = new THREE.Mesh(quadGeometry, muscleMaterial);
    rightQuad.position.set(0.2, -0.2, 0.12);
    rightQuad.scale.set(1.2, 2, 0.8);
    rightQuad.userData = { system: 'Muscles', part: 'Quadriceps droit' };
    this.scene.add(rightQuad);
    muscleSystem.meshes.push(rightQuad);

    // Calves
    const calfGeometry = new THREE.SphereGeometry(0.08, 16, 16);
    
    const leftCalf = new THREE.Mesh(calfGeometry, muscleMaterial);
    leftCalf.position.set(-0.2, -1.2, -0.08);
    leftCalf.scale.set(1, 1.8, 1.2);
    leftCalf.userData = { system: 'Muscles', part: 'Mollet gauche' };
    this.scene.add(leftCalf);
    muscleSystem.meshes.push(leftCalf);

    const rightCalf = new THREE.Mesh(calfGeometry, muscleMaterial);
    rightCalf.position.set(0.2, -1.2, -0.08);
    rightCalf.scale.set(1, 1.8, 1.2);
    rightCalf.userData = { system: 'Muscles', part: 'Mollet droit' };
    this.scene.add(rightCalf);
    muscleSystem.meshes.push(rightCalf);
  }

  private createDetailedNervousSystem(): void {
    const nervousSystem = this.bodySystems.find(s => s.name === 'Système nerveux')!;
    const nerveMaterial = new THREE.MeshPhongMaterial({ 
      color: nervousSystem.color,
      transparent: true,
      opacity: 0.8
    });

    // Spinal cord - more detailed
    const spinalCordGeometry = new THREE.CylinderGeometry(0.025, 0.025, 2.2, 12);
    const spinalCord = new THREE.Mesh(spinalCordGeometry, nerveMaterial);
    spinalCord.position.set(0, 1.4, 0);
    spinalCord.userData = { system: 'Système nerveux', part: 'Moelle épinière' };
    this.scene.add(spinalCord);
    nervousSystem.meshes.push(spinalCord);

    // Brain stem
    const brainStemGeometry = new THREE.CylinderGeometry(0.04, 0.025, 0.3, 12);
    const brainStem = new THREE.Mesh(brainStemGeometry, nerveMaterial);
    brainStem.position.set(0, 2.5, 0);
    brainStem.userData = { system: 'Système nerveux', part: 'Tronc cérébral' };
    this.scene.add(brainStem);
    nervousSystem.meshes.push(brainStem);

    // Major nerve branches
    const nervePositions = [
      { pos: [-0.3, 2.0, 0], rot: [0, 0, Math.PI/4], name: 'Nerf brachial gauche' },
      { pos: [0.3, 2.0, 0], rot: [0, 0, -Math.PI/4], name: 'Nerf brachial droit' },
      { pos: [-0.2, 0.5, 0], rot: [0, 0, Math.PI/6], name: 'Nerf sciatique gauche' },
      { pos: [0.2, 0.5, 0], rot: [0, 0, -Math.PI/6], name: 'Nerf sciatique droit' },
    ];

    nervePositions.forEach((nerve, index) => {
      const nerveGeometry = new THREE.CylinderGeometry(0.008, 0.008, 0.4, 8);
      const nerveMesh = new THREE.Mesh(nerveGeometry, nerveMaterial);
      nerveMesh.position.set(nerve.pos[0], nerve.pos[1], nerve.pos[2]);
      nerveMesh.rotation.set(nerve.rot[0], nerve.rot[1], nerve.rot[2]);
      nerveMesh.userData = { system: 'Système nerveux', part: nerve.name };
      this.scene.add(nerveMesh);
      nervousSystem.meshes.push(nerveMesh);
    });

    // Peripheral nerves
    for (let i = 0; i < 20; i++) {
      const smallNerveGeometry = new THREE.CylinderGeometry(0.003, 0.003, 0.2, 6);
      const smallNerve = new THREE.Mesh(smallNerveGeometry, nerveMaterial);
      smallNerve.position.set(
        (Math.random() - 0.5) * 1.2,
        Math.random() * 3 - 0.5,
        (Math.random() - 0.5) * 0.4
      );
      smallNerve.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );
      smallNerve.userData = { system: 'Système nerveux', part: `Nerf périphérique ${i + 1}` };
      this.scene.add(smallNerve);
      nervousSystem.meshes.push(smallNerve);
    }
  }

  private createDetailedBloodSystem(): void {
    const bloodSystem = this.bodySystems.find(s => s.name === 'Système sanguin')!;
    const bloodMaterial = new THREE.MeshPhongMaterial({ 
      color: bloodSystem.color,
      transparent: true,
      opacity: 0.7
    });

    // Aorta - main artery
    const aortaGeometry = new THREE.CylinderGeometry(0.02, 0.02, 1.8, 12);
    const aorta = new THREE.Mesh(aortaGeometry, bloodMaterial);
    aorta.position.set(-0.03, 1.5, 0.05);
    aorta.userData = { system: 'Système sanguin', part: 'Aorte' };
    this.scene.add(aorta);
    bloodSystem.meshes.push(aorta);

    // Pulmonary arteries
    const pulmonaryGeometry = new THREE.CylinderGeometry(0.015, 0.015, 0.3, 8);
    
    const leftPulmonary = new THREE.Mesh(pulmonaryGeometry, bloodMaterial);
    leftPulmonary.position.set(-0.15, 1.8, 0.08);
    leftPulmonary.rotation.z = Math.PI / 3;
    leftPulmonary.userData = { system: 'Système sanguin', part: 'Artère pulmonaire gauche' };
    this.scene.add(leftPulmonary);
    bloodSystem.meshes.push(leftPulmonary);

    const rightPulmonary = new THREE.Mesh(pulmonaryGeometry, bloodMaterial);
    rightPulmonary.position.set(0.15, 1.8, 0.08);
    rightPulmonary.rotation.z = -Math.PI / 3;
    rightPulmonary.userData = { system: 'Système sanguin', part: 'Artère pulmonaire droite' };
    this.scene.add(rightPulmonary);
    bloodSystem.meshes.push(rightPulmonary);

    // Carotid arteries
    const carotidGeometry = new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8);
    
    const leftCarotid = new THREE.Mesh(carotidGeometry, bloodMaterial);
    leftCarotid.position.set(-0.1, 2.4, 0.05);
    leftCarotid.userData = { system: 'Système sanguin', part: 'Carotide gauche' };
    this.scene.add(leftCarotid);
    bloodSystem.meshes.push(leftCarotid);

    const rightCarotid = new THREE.Mesh(carotidGeometry, bloodMaterial);
    rightCarotid.position.set(0.1, 2.4, 0.05);
    rightCarotid.userData = { system: 'Système sanguin', part: 'Carotide droite' };
    this.scene.add(rightCarotid);
    bloodSystem.meshes.push(rightCarotid);

    // Renal arteries
    const renalGeometry = new THREE.CylinderGeometry(0.01, 0.01, 0.2, 8);
    
    const leftRenal = new THREE.Mesh(renalGeometry, bloodMaterial);
    leftRenal.position.set(-0.08, 0.8, 0.02);
    leftRenal.rotation.z = Math.PI / 4;
    leftRenal.userData = { system: 'Système sanguin', part: 'Artère rénale gauche' };
    this.scene.add(leftRenal);
    bloodSystem.meshes.push(leftRenal);

    const rightRenal = new THREE.Mesh(renalGeometry, bloodMaterial);
    rightRenal.position.set(0.08, 0.8, 0.02);
    rightRenal.rotation.z = -Math.PI / 4;
    rightRenal.userData = { system: 'Système sanguin', part: 'Artère rénale droite' };
    this.scene.add(rightRenal);
    bloodSystem.meshes.push(rightRenal);

    // Femoral arteries
    const femoralGeometry = new THREE.CylinderGeometry(0.012, 0.012, 0.8, 8);
    
    const leftFemoral = new THREE.Mesh(femoralGeometry, bloodMaterial);
    leftFemoral.position.set(-0.2, -0.2, 0.08);
    leftFemoral.userData = { system: 'Système sanguin', part: 'Artère fémorale gauche' };
    this.scene.add(leftFemoral);
    bloodSystem.meshes.push(leftFemoral);

    const rightFemoral = new THREE.Mesh(femoralGeometry, bloodMaterial);
    rightFemoral.position.set(0.2, -0.2, 0.08);
    rightFemoral.userData = { system: 'Système sanguin', part: 'Artère fémorale droite' };
    this.scene.add(rightFemoral);
    bloodSystem.meshes.push(rightFemoral);

    // Capillary networks
    for (let i = 0; i < 30; i++) {
      const capillaryGeometry = new THREE.CylinderGeometry(0.002, 0.002, 0.1, 4);
      const capillary = new THREE.Mesh(capillaryGeometry, bloodMaterial);
      capillary.position.set(
        (Math.random() - 0.5) * 0.8,
        Math.random() * 3 - 0.5,
        (Math.random() - 0.5) * 0.3
      );
      capillary.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );
      capillary.userData = { system: 'Système sanguin', part: `Capillaire ${i + 1}` };
      this.scene.add(capillary);
      bloodSystem.meshes.push(capillary);
    }
  }

  private createAnnotations(): void {
    this.annotations = [
      {
        id: '1',
        position: new THREE.Vector3(0, 2.8, 0),
        title: 'Cerveau',
        description: 'Centre de contrôle du système nerveux, responsable de la pensée, de la mémoire et du contrôle des fonctions corporelles.',
        systemType: 'Organes'
      },
      {
        id: '2',
        position: new THREE.Vector3(-0.08, 1.6, 0.15),
        title: 'Cœur',
        description: 'Muscle cardiaque qui pompe le sang dans tout le corps via le système circulatoire.',
        systemType: 'Organes'
      },
      {
        id: '3',
        position: new THREE.Vector3(0, 1.7, 0.1),
        title: 'Poumons',
        description: 'Organes respiratoires qui permettent l\'échange gazeux entre l\'air et le sang.',
        systemType: 'Organes'
      },
      {
        id: '4',
        position: new THREE.Vector3(0.15, 1.2, 0.12),
        title: 'Foie',
        description: 'Plus gros organe interne, responsable de la détoxification et du métabolisme.',
        systemType: 'Organes'
      },
      {
        id: '5',
        position: new THREE.Vector3(0, 1.4, 0),
        title: 'Colonne vertébrale',
        description: 'Structure osseuse qui protège la moelle épinière et soutient le corps.',
        systemType: 'Squelette'
      },
      {
        id: '6',
        position: new THREE.Vector3(0, 1.8, 0.25),
        title: 'Muscles pectoraux',
        description: 'Muscles de la poitrine responsables des mouvements des bras et de la respiration.',
        systemType: 'Muscles'
      }
    ];

    // Create visual markers for annotations
    this.annotations.forEach(annotation => {
      const markerGeometry = new THREE.SphereGeometry(0.03, 8, 8);
      const markerMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xffff00,
        transparent: true,
        opacity: 0.9
      });
      const marker = new THREE.Mesh(markerGeometry, markerMaterial);
      marker.position.copy(annotation.position);
      marker.userData = { annotation: annotation };
      this.scene.add(marker);

      // Add pulsing animation
      const originalScale = marker.scale.clone();
      const animate = () => {
        const time = Date.now() * 0.005;
        const scale = 1 + Math.sin(time) * 0.2;
        marker.scale.copy(originalScale).multiplyScalar(scale);
        requestAnimationFrame(animate);
      };
      animate();
    });
  }

  toggleSystemVisibility(systemName: string): void {
    const system = this.bodySystems.find(s => s.name === systemName);
    if (system) {
      system.visible = !system.visible;
      system.meshes.forEach(mesh => {
        mesh.visible = system.visible;
      });
    }
  }

  setSystemOpacity(systemName: string, opacity: number): void {
    const system = this.bodySystems.find(s => s.name === systemName);
    if (system) {
      system.meshes.forEach(mesh => {
        if (mesh.material instanceof THREE.MeshPhongMaterial) {
          mesh.material.transparent = opacity < 1;
          mesh.material.opacity = opacity;
        }
      });
    }
  }

  resetView(): void {
    this.camera.position.set(0, 0, 8);
    this.scene.rotation.set(0, 0, 0);
  }

  onWindowResize(width: number, height: number): void {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private animate(): void {
    requestAnimationFrame(() => this.animate());
    this.renderer.render(this.scene, this.camera);
  }

  getScene(): THREE.Scene {
    return this.scene;
  }

  getCamera(): THREE.PerspectiveCamera {
    return this.camera;
  }

  getRenderer(): THREE.WebGLRenderer {
    return this.renderer;
  }
}

