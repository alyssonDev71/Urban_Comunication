import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { UrbanService } from '../../services/urban.service';

@Component({
  selector: 'app-new-request-modal',
  imports: [CommonModule, FormsModule, MatIconModule],
  template: `
    <div class="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div class="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-100 my-8">
        
        <!-- Header -->
        <div class="bg-gradient-to-r from-orange-600 to-amber-600 text-white px-6 py-5 flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <mat-icon>add_location_alt</mat-icon>
            </div>
            <div>
              <h3 class="font-bold text-lg">Registrar Nova Solicitação</h3>
              <p class="text-xs text-orange-100">Preencha os dados da ocorrência em Salvador</p>
            </div>
          </div>
          <button type="button" (click)="closeModal.emit()" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition">
            <mat-icon>close</mat-icon>
          </button>
        </div>

        <!-- Form Body -->
        <form (submit)="onSubmit($event)" class="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          
          <!-- Category -->
          <div>
            <label for="category-select" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Categoria da Ocorrência *</label>
            <select 
              id="category-select"
              [(ngModel)]="categoryId" 
              name="categoryId" 
              required
              class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500 focus:outline-none bg-slate-50 text-slate-800 text-sm">
              <option value="" disabled>Selecione uma categoria...</option>
              @for (cat of urbanService.categories; track cat.id) {
                <option [value]="cat.id">{{ cat.name }} (Órgão Principal: {{ cat.mainAgencyCode }})</option>
              }
            </select>
          </div>

          <!-- Title -->
          <div>
            <label for="title-input" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Título Resumido *</label>
            <input 
              id="title-input"
              type="text" 
              [(ngModel)]="title" 
              name="title" 
              required
              placeholder="Ex: Buraco profundo na pista / Alagamento na via"
              class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500 focus:outline-none bg-slate-50 text-slate-800 text-sm"
            />
          </div>

          <!-- Description -->
          <div>
            <label for="desc-textarea" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Descrição Detalhada do Problema *</label>
            <textarea 
              id="desc-textarea"
              [(ngModel)]="description" 
              name="description" 
              rows="3"
              required
              placeholder="Descreva o que está acontecendo, referência de local e riscos associados..."
              class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500 focus:outline-none bg-slate-50 text-slate-800 text-sm"
            ></textarea>
          </div>

          <!-- Address & Neighborhood -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="address-input" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Endereço / Logradouro *</label>
              <input 
                id="address-input"
                type="text" 
                [(ngModel)]="address" 
                name="address" 
                required
                placeholder="Ex: Rua Almirante Barroso, 45"
                class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500 focus:outline-none bg-slate-50 text-slate-800 text-sm"
              />
            </div>
            <div>
              <label for="neighborhood-select" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Bairro de Salvador *</label>
              <select 
                id="neighborhood-select"
                [(ngModel)]="neighborhood" 
                name="neighborhood" 
                required
                class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500 focus:outline-none bg-slate-50 text-slate-800 text-sm">
                <option value="" disabled>Selecione o bairro...</option>
                <option value="Rio Vermelho">Rio Vermelho</option>
                <option value="Pituba">Pituba</option>
                <option value="Barra">Barra</option>
                <option value="Pelourinho / Centro Histórico">Pelourinho / Centro Histórico</option>
                <option value="Cajazeiras">Cajazeiras</option>
                <option value="Itapuã">Itapuã</option>
                <option value="Imbuí">Imbuí</option>
                <option value="Graça">Graça</option>
                <option value="Federação">Federação</option>
                <option value="Ondina">Ondina</option>
                <option value="Brotas">Brotas</option>
                <option value="Paripe">Paripe</option>
              </select>
            </div>
          </div>

          <!-- Photo simulation -->
          <div>
            <label for="photo-input" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Fotografia da Ocorrência (URL ou Exemplo)</label>
            <div class="flex gap-2">
              <input 
                id="photo-input"
                type="text" 
                [(ngModel)]="photoUrl" 
                name="photoUrl" 
                placeholder="https://picsum.photos/seed/occurrence/600/400"
                class="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500 focus:outline-none bg-slate-50 text-slate-800 text-sm"
              />
              <button 
                type="button" 
                (click)="setPresetPhoto()"
                class="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium text-xs rounded-xl transition">
                Usar Exemplo
              </button>
            </div>
            @if (photoUrl) {
              <div class="mt-3 relative w-full h-32 rounded-xl overflow-hidden border border-slate-200">
                <img [src]="photoUrl" class="w-full h-full object-cover" alt="Prévia da ocorrência" />
              </div>
            }
          </div>

          <!-- Footer Actions -->
          <div class="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
            <button 
              type="button" 
              (click)="closeModal.emit()"
              class="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium text-sm transition">
              Cancelar
            </button>
            <button 
              type="submit"
              class="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm shadow-lg shadow-orange-600/30 transition flex items-center gap-2">
              <mat-icon>send</mat-icon>
              Registrar Solicitação
            </button>
          </div>

        </form>

      </div>
    </div>
  `,
})
export class NewRequestModalComponent {
  @Output() closeModal = new EventEmitter<void>();
  @Output() created = new EventEmitter<string>();

  public urbanService = inject(UrbanService);

  public categoryId = '';
  public title = '';
  public description = '';
  public address = '';
  public neighborhood = '';
  public photoUrl = 'https://picsum.photos/seed/salvadorurbe/600/400';

  public setPresetPhoto(): void {
    const seeds = ['buraco', 'alagamento', 'lixo', 'poste', 'esgoto', 'praca'];
    const randomSeed = seeds[Math.floor(Math.random() * seeds.length)];
    this.photoUrl = `https://picsum.photos/seed/${randomSeed}/600/400`;
  }

  public onSubmit(e: Event): void {
    e.preventDefault();
    if (!this.categoryId || !this.title || !this.address || !this.neighborhood) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const newReq = this.urbanService.createRequest({
      categoryId: this.categoryId,
      title: this.title,
      description: this.description,
      address: this.address,
      neighborhood: this.neighborhood,
      coordinates: { lat: -12.9714 + (Math.random() - 0.5) * 0.05, lng: -38.5014 + (Math.random() - 0.5) * 0.05 },
      photos: [this.photoUrl],
    });

    this.created.emit(newReq.id);
    this.closeModal.emit();
  }
}
