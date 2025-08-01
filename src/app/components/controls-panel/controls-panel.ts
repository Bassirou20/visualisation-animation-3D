import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ThreeSceneService, BodySystem } from '../../services/three-scene';

@Component({
  selector: 'app-controls-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './controls-panel.html',
  styleUrl: './controls-panel.scss'
})
export class ControlsPanelComponent implements OnInit {
  bodySystems: BodySystem[] = [];
  isCollapsed = false;

  constructor(private threeSceneService: ThreeSceneService) {}

  ngOnInit(): void {
    this.bodySystems = this.threeSceneService.bodySystems;
  }

  toggleSystemVisibility(systemName: string): void {
    this.threeSceneService.toggleSystemVisibility(systemName);
  }

  onOpacityChange(systemName: string, event: any): void {
    const opacity = parseFloat(event.target.value);
    this.threeSceneService.setSystemOpacity(systemName, opacity);
  }

  resetView(): void {
    this.threeSceneService.resetView();
  }

  togglePanel(): void {
    this.isCollapsed = !this.isCollapsed;
  }

  showAllSystems(): void {
    this.bodySystems.forEach(system => {
      if (!system.visible) {
        this.toggleSystemVisibility(system.name);
        system.visible = true;
      }
      this.threeSceneService.setSystemOpacity(system.name, 1);
    });
  }

  hideAllSystems(): void {
    this.bodySystems.forEach(system => {
      if (system.visible) {
        this.toggleSystemVisibility(system.name);
        system.visible = false;
      }
    });
  }
}

