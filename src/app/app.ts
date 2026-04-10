import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Match } from './models/match.model';
import { MatchService } from './services/match.service';

type TabView = 'grupos' | 'eliminatorias';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {

  activeTab = signal<TabView>('grupos');
  selectedGroup = signal<string>('Grupo A');
  isLoading = signal(true);
  error = signal<string | null>(null);

  allMatches = signal<Match[]>([]);
  groupedMatches = signal<Record<string, Match[]>>({});

  readonly GROUPS = [
    'Grupo A','Grupo B','Grupo C','Grupo D',
    'Grupo E','Grupo F','Grupo G','Grupo H',
    'Grupo I','Grupo J','Grupo K','Grupo L'
  ];

  currentGroupMatches = computed(() =>
    this.groupedMatches()[this.selectedGroup()] ?? []
  );

  eliminatoryMatches = computed(() =>
    this.allMatches().filter(m =>
      ['R32','R16','QF','SF','THIRD_PLACE','FINAL'].includes(m.stage)
    )
  );

  constructor(private matchService: MatchService) {}

  ngOnInit() {
    this.matchService.getGrouped().subscribe({
      next: (data) => {
        this.groupedMatches.set(data);
        this.isLoading.set(false);
      },
      error: () => this.error.set('Erro ao conectar ao servidor.')
    });

    this.matchService.getAll().subscribe({
      next: (data) => this.allMatches.set(data)
    });
  }

  setTab(tab: TabView) { this.activeTab.set(tab); }
  setGroup(g: string) { this.selectedGroup.set(g); }

  formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    });
  }

  formatTime(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleTimeString('pt-BR', {
      hour: '2-digit', minute: '2-digit'
    }) + 'h';
  }

  scoreDisplay(match: Match): string {
    if (match.status === 'SCHEDULED') {
      return 'x';
    }
    return `${match.homeScore ?? 0} - ${match.awayScore ?? 0}`;
  }

  statusLabel(status: string): string {
    const labels: Record<string, string> = {
      SCHEDULED: 'Agendado',
      LIVE: 'Ao vivo',
      FINISHED: 'Encerrado'
    };
    return labels[status] ?? '';
  }
}