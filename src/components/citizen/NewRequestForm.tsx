import React, { useState } from 'react';
import { User, Priority } from '../../types';
import { StorageService } from '../../services/storageService';
import { PlusCircle, MapPin, Image as ImageIcon, ArrowLeft, Send, AlertCircle, Building2 } from 'lucide-react';

interface NewRequestFormProps {
  currentUser: User;
  onBack: () => void;
  onSuccess: () => void;
}

export const NewRequestForm: React.FC<NewRequestFormProps> = ({ currentUser, onBack, onSuccess }) => {
  const categories = StorageService.getCategories();
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [neighborhood, setNeighborhood] = useState('Pituba');
  const [priority, setPriority] = useState<Priority>('MEDIA');
  const [selectedImage, setSelectedImage] = useState<string>(
    'https://images.unsplash.com/photo-1515260268569-9271009adfdb?auto=format&fit=crop&w=800&q=80'
  );

  const neighborhoods = [
    'Pituba',
    'Barra',
    'Rio Vermelho',
    'Cajazeiras',
    'Itapuã',
    'Centro Histórico / Pelourinho',
    'Imbuí',
    'Stiep',
    'Federação',
    'Ondina',
    'Boca do Rio',
    'Paripe',
    'Periperi',
    'Liberdade',
  ];

  const sampleImages = [
    { label: 'Buraco / Asfalto', url: 'https://images.unsplash.com/photo-1515260268569-9271009adfdb?auto=format&fit=crop&w=800&q=80' },
    { label: 'Alagamento', url: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80' },
    { label: 'Esgoto Vazando', url: 'https://images.unsplash.com/photo-1584467735813-f9a997972b24?auto=format&fit=crop&w=800&q=80' },
    { label: 'Poste / Fios', url: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80' },
    { label: 'Lixo / Entulho', url: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !address) return;

    StorageService.createRequest({
      title,
      description,
      categoryId,
      address,
      neighborhood,
      priority,
      images: [selectedImage],
      citizen: currentUser,
    });

    onSuccess();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 font-medium transition"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar aos meus protocolos
        </button>
        <span className="text-xs bg-blue-100 text-blue-800 font-bold px-3 py-1 rounded-full">
          Novo Protocolo • Salvador
        </span>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 px-6 py-5 text-white">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-amber-300" /> Registrar Ocorrência Urbana
          </h2>
          <p className="text-xs text-blue-100 mt-1">
            Preencha os dados abaixo. Um protocolo único será gerado e encaminhado automaticamente ao órgão responsável.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Título da Ocorrência *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Buraco profundo na via principal"
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Categoria do Problema *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Prioridade Estimada *
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              >
                <option value="BAIXA">Baixa</option>
                <option value="MEDIA">Média</option>
                <option value="ALTA">Alta</option>
                <option value="EMERGENCIA">Emergência / Risco Imediato</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Endereço / Logradouro *
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ex: Rua Almirante Marques de Leão, 200"
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Bairro de Salvador *
              </label>
              <select
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              >
                {neighborhoods.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Descrição Detalhada do Problema *
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva o que está ocorrendo, há quanto tempo existe o problema e referências de localização..."
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-blue-600" /> Evidência Fotográfica (Selecione uma imagem de exemplo)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {sampleImages.map((img, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedImage(img.url)}
                  className={`cursor-pointer rounded-xl overflow-hidden border-2 transition ${
                    selectedImage === img.url ? 'border-blue-600 ring-2 ring-blue-300' : 'border-slate-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt={img.label} className="w-full h-20 object-cover" />
                  <p className="text-[10px] text-center font-medium bg-slate-50 py-1 text-slate-700 truncate px-1">
                    {img.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <button
              type="button"
              onClick={onBack}
              className="px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-medium text-sm hover:bg-slate-50 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition flex items-center gap-2"
            >
              <Send className="w-4 h-4" /> Registrar e Gerar Protocolo
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
