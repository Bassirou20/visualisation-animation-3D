import { Component, ElementRef, OnInit, OnDestroy, ViewChild, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThreeSceneService, Annotation } from '../../services/three-scene';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-body-viewer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './body-viewer.html',
  styleUrl: './body-viewer.scss'
})
export class BodyViewerComponent implements OnInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private subscriptions: Subscription[] = [];
  selectedObject: any = null;
  selectedAnnotation: Annotation | null = null;

  constructor(private threeSceneService: ThreeSceneService) {}

  ngOnInit(): void {
    this.initializeScene();
    this.setupSubscriptions();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  private initializeScene(): void {
    const canvas = this.canvasRef.nativeElement;
    this.threeSceneService.initScene(canvas);
  }

  private setupSubscriptions(): void {
    // Subscribe to object selection
    const objectSub = this.threeSceneService.selectedObject$.subscribe(obj => {
      this.selectedObject = obj;
    });
    this.subscriptions.push(objectSub);

    // Subscribe to annotation clicks
    const annotationSub = this.threeSceneService.annotationClicked$.subscribe(annotation => {
      this.selectedAnnotation = annotation;
    });
    this.subscriptions.push(annotationSub);
  }

  @HostListener('window:resize', ['$event'])
  onWindowResize(event: any): void {
    const canvas = this.canvasRef.nativeElement;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    this.threeSceneService.onWindowResize(width, height);
  }

  closeAnnotation(): void {
    this.selectedAnnotation = null;
  }
}

