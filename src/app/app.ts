import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BodyViewerComponent } from './components/body-viewer/body-viewer';
import { ControlsPanelComponent } from './components/controls-panel/controls-panel';
import { AnnotationPanelComponent } from './components/annotation-panel/annotation-panel';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, BodyViewerComponent, ControlsPanelComponent, AnnotationPanelComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class AppComponent {
  title = 'Visualisation 3D du Corps Humain';
}

