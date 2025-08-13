'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AudioUploader } from '@/components/audio/AudioUploader';
import { UploadProgress, defaultUploadSteps } from '@/components/audio/UploadProgress';
import { useUpload } from '@/hooks/useUpload';
import { useApi } from '@/hooks/useApi';
import { api } from '@/lib/api';
import { uploadSchema, type UploadFormData } from '@/lib/validations';
import { formatDateForInput } from '@/utils/dateUtils';
import toast from 'react-hot-toast';
import { Upload, FileAudio, CheckCircle } from 'lucide-react';

export default function UploadPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<UploadFormData>({
    titulo: '',
    dataReuniao: formatDateForInput(new Date()),
    duracao: undefined,
    descricao: '',
    participantesEsperados: [],
    idioma: 'pt-BR',
  });
  const [participanteInput, setParticipanteInput] = useState('');
  const [currentStep, setCurrentStep] = useState<'form' | 'upload' | 'processing' | 'success'>('form');
  const [uploadedReuniaoId, setUploadedReuniaoId] = useState<number | null>(null);

  const { files, uploadFile, stats, clearFiles } = useUpload();

  const formatosApi = useApi(
    async () => api.audio.formatosSuportados(),
    { immediate: true }
  );

  const handleFormChange = (field: keyof UploadFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const adicionarParticipante = () => {
    if (participanteInput.trim() && !formData.participantesEsperados?.includes(participanteInput.trim())) {
      const novosParticipantes = [...(formData.participantesEsperados || []), participanteInput.trim()];
      handleFormChange('participantesEsperados', novosParticipantes);
      setParticipanteInput('');
    }
  };

  const removerParticipante = (participante: string) => {
    const novosParticipantes = formData.participantesEsperados?.filter(p => p !== participante);
    handleFormChange('participantesEsperados', novosParticipantes);
  };

  const validarFormulario = (): boolean => {
    try {
      uploadSchema.parse(formData);
      return true;
    } catch (error) {
      toast.error('Por favor, preencha todos os campos obrigatórios');
      return false;
    }
  };

  const handleContinuarUpload = () => {
    if (!validarFormulario()) return;
    if (files.length === 0) {
      toast.error('Selecione pelo menos um arquivo');
      return;
    }
    setCurrentStep('upload');
  };

  const handleIniciarUpload = async () => {
    if (files.length === 0) return;

    setCurrentStep('processing');
    
    try {
      // Upload do primeiro arquivo (assumindo um arquivo por vez)
      const resultado = await uploadFile(0, formData);
      
      if (resultado) {
        setUploadedReuniaoId(resultado.reuniaoId);
        setCurrentStep('success');
        toast.success('Upload realizado com sucesso!');
      }
    } catch (error) {
      setCurrentStep('upload');
      toast.error('Erro durante o upload. Tente novamente.');
    }
  };

  const handleNovoUpload = () => {
    setCurrentStep('form');
    setUploadedReuniaoId(null);
    setFormData({
      titulo: '',
      dataReuniao: formatDateForInput(new Date()),
      duracao: undefined,
      descricao: '',
      participantesEsperados: [],
      idioma: 'pt-BR',
    });
    clearFiles();
  };

  const handleVerTranscricao = () => {
    if (uploadedReuniaoId) {
      router.push(`/transcricao/${uploadedReuniaoId}`);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Upload de Áudio para Transcrição
          </h1>
          <p className="text-gray-600">
            Faça upload de arquivos de áudio ou vídeo para transcrição automática e análise inteligente
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center space-x-4">
          {['form', 'upload', 'processing', 'success'].map((step, index) => (
            <div key={step} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep === step
                    ? 'bg-primary-600 text-white'
                    : index < ['form', 'upload', 'processing', 'success'].indexOf(currentStep)
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {index < ['form', 'upload', 'processing', 'success'].indexOf(currentStep) ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  index + 1
                )}
              </div>
              {index < 3 && (
                <div
                  className={`w-12 h-0.5 ${
                    index < ['form', 'upload', 'processing', 'success'].indexOf(currentStep)
                      ? 'bg-green-500'
                      : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        {currentStep === 'form' && (
          <Card>
            <CardHeader>
              <CardTitle>Informações da Reunião</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Título da Reunião"
                  value={formData.titulo}
                  onChange={(e) => handleFormChange('titulo', e.target.value)}
                  placeholder="Ex: Reunião de Planning Sprint 10"
                  required
                />

                <Input
                  label="Data da Reunião"
                  type="date"
                  value={formData.dataReuniao}
                  onChange={(e) => handleFormChange('dataReuniao', e.target.value)}
                  required
                />

                <Input
                  label="Duração (minutos)"
                  type="number"
                  value={formData.duracao || ''}
                  onChange={(e) => handleFormChange('duracao', parseInt(e.target.value) || undefined)}
                  placeholder="Ex: 60"
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Idioma
                  </label>
                  <select
                    value={formData.idioma || 'pt-BR'}
                    onChange={(e) => handleFormChange('idioma', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="pt-BR">Português (Brasil)</option>
                    <option value="en-US">English (US)</option>
                    <option value="es-ES">Español</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                <div>
                  <Input
                    label="Descrição (opcional)"
                    value={formData.descricao || ''}
                    onChange={(e) => handleFormChange('descricao', e.target.value)}
                    placeholder="Breve descrição sobre o conteúdo da reunião"
                    helpText="Máximo 1000 caracteres"
                  />
                </div>

                {/* Participantes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Participantes Esperados (opcional)
                  </label>
                  <div className="flex gap-2 mb-3">
                    <Input
                      placeholder="Nome do participante"
                      value={participanteInput}
                      onChange={(e) => setParticipanteInput(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          adicionarParticipante();
                        }
                      }}
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      onClick={adicionarParticipante}
                      disabled={!participanteInput.trim()}
                    >
                      Adicionar
                    </Button>
                  </div>
                  
                  {formData.participantesEsperados && formData.participantesEsperados.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {formData.participantesEsperados.map((participante) => (
                        <span
                          key={participante}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                        >
                          {participante}
                          <button
                            onClick={() => removerParticipante(participante)}
                            className="ml-2 text-blue-600 hover:text-blue-800"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleContinuarUpload}>
                  Continuar para Upload
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {currentStep === 'upload' && (
          <div className="space-y-6">
            {/* Resumo da reunião */}
            <Card>
              <CardHeader>
                <CardTitle>Resumo da Reunião</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Título:</p>
                    <p className="font-medium">{formData.titulo}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Data:</p>
                    <p className="font-medium">{formData.dataReuniao}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Duração:</p>
                    <p className="font-medium">
                      {formData.duracao ? `${formData.duracao} min` : 'Não informado'}
                    </p>
                  </div>
                </div>
                
                <div className="mt-4 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentStep('form')}
                  >
                    Editar Informações
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Upload de arquivos */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Seleção de Arquivos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <AudioUploader onUploadComplete={setUploadedReuniaoId} />
                
                {/* Formatos suportados */}
                {formatosApi.data && (
                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h5 className="font-medium text-blue-900 mb-2">
                      Formatos Suportados
                    </h5>
                    <div className="text-sm text-blue-800">
                      <p><strong>Formatos:</strong> {formatosApi.data.formatosSuportados.join(', ')}</p>
                      <p><strong>Tamanho máximo:</strong> {formatosApi.data.tamanhoMaximo}</p>
                      <p><strong>Observação:</strong> {formatosApi.data.observacoes}</p>
                    </div>
                  </div>
                )}

                {files.length > 0 && stats.pendentes > 0 && (
                  <div className="mt-6 flex justify-end">
                    <Button onClick={handleIniciarUpload}>
                      Iniciar Upload ({stats.pendentes} arquivo{stats.pendentes > 1 ? 's' : ''})
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {currentStep === 'processing' && files.length > 0 && (
          <div className="space-y-6">
            {files.map((file, index) => (
              <UploadProgress
                key={index}
                fileName={file.nome}
                fileSize={file.tamanho}
                overallProgress={file.progresso}
                steps={defaultUploadSteps}
              />
            ))}
          </div>
        )}

        {currentStep === 'success' && uploadedReuniaoId && (
          <Card>
            <CardContent className="p-8 text-center">
              <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Upload Concluído!
              </h3>
              <p className="text-gray-600 mb-6">
                Seu arquivo foi enviado com sucesso e a transcrição será iniciada automaticamente.
              </p>
              
              <div className="space-y-4">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-800">
                    <strong>Reunião ID:</strong> #{uploadedReuniaoId}
                  </p>
                  <p className="text-sm text-green-800">
                    <strong>Título:</strong> {formData.titulo}
                  </p>
                </div>

                <div className="flex gap-4 justify-center">
                  <Button onClick={handleVerTranscricao}>
                    Ver Transcrição
                  </Button>
                  <Button variant="outline" onClick={handleNovoUpload}>
                    Novo Upload
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
