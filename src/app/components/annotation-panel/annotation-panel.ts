import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThreeSceneService, Annotation } from '../../services/three-scene';

@Component({
  selector: 'app-annotation-panel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './annotation-panel.html',
  styleUrl: './annotation-panel.scss'
})
export class AnnotationPanelComponent implements OnInit {
  annotations: Annotation[] = [];
  isCollapsed = true;

  constructor(private threeSceneService: ThreeSceneService) {}

  ngOnInit(): void {
    this.annotations = this.threeSceneService.annotations;
  }

  togglePanel(): void {
    this.isCollapsed = !this.isCollapsed;
  }

  selectAnnotation(annotation: Annotation): void {
    this.threeSceneService.annotationClicked$.next(annotation);
  }

  getSystemColor(systemType: string): string {
    const system = this.threeSceneService.bodySystems.find(s => s.name === systemType);
    return system ? system.color : '#ffffff';
  }
}

