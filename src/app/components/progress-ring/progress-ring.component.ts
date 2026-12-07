import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-progress-ring',
  templateUrl: './progress-ring.component.html',
  styleUrls: ['./progress-ring.component.scss'],
  standalone: false,
})
export class ProgressRingComponent {
  // 0 = empty, 1 = full (more than 1 is allowed, ring just stays full)
  value = input(0);
  size = input(200);
  stroke = input(16);

  radius = computed(() => (this.size() - this.stroke()) / 2);
  circumference = computed(() => 2 * Math.PI * this.radius());
  offset = computed(() => this.circumference() * (1 - Math.min(1, Math.max(0, this.value()))));
}
